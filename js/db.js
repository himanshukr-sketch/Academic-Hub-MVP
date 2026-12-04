/**
 * Academic Hub - Firestore Database Helpers & One-Time Seed Utility
 *
 * Provides beginner-friendly CRUD and query helpers for:
 * - colleges/{collegeId}
 * - users/{uid}
 * - resources/{resourceId}
 *
 * Uses single-field Firestore queries so no composite indexes are required.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { db, isFirebaseConfigured } from "./firebase-config.js";

/**
 * Ensures Firebase config is present before making Firestore calls.
 */
function ensureConfigured() {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase is not configured in js/firebase-config.js.");
  }
}

/**
 * Converts a Firestore QuerySnapshot into a plain array of objects with `id`.
 */
function mapSnapshotToList(snapshot) {
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data()
  }));
}

/**
 * Sorts records safely by createdAt (newest first), falling back to title/name.
 */
function sortByNewest(items) {
  return [...items].sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    if (timeB !== timeA) return timeB - timeA;
    return (a.title || a.name || "").localeCompare(b.title || b.name || "");
  });
}

// ============================================================================
// COLLEGES HELPERS
// ============================================================================

/**
 * Fetches all colleges from the `colleges` collection.
 */
export async function getColleges() {
  ensureConfigured();
  const snapshot = await getDocs(collection(db, "colleges"));
  return mapSnapshotToList(snapshot).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Fetches a single college document by ID (`colleges/{collegeId}`).
 */
export async function getCollegeById(collegeId) {
  ensureConfigured();
  if (!collegeId) return null;

  const snap = await getDoc(doc(db, "colleges", collegeId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// ============================================================================
// USERS / PROFILES HELPERS
// ============================================================================

/**
 * Fetches a single user profile by UID (`users/{uid}`).
 */
export async function getUserById(uid) {
  ensureConfigured();
  if (!uid) return null;

  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/**
 * Fetches all contributor profiles associated with a specific college.
 * Uses a single-field query on `collegeId`.
 */
export async function getUsersByCollege(collegeId) {
  ensureConfigured();
  if (!collegeId) return [];

  const q = query(collection(db, "users"), where("collegeId", "==", collegeId));
  const snapshot = await getDocs(q);
  return mapSnapshotToList(snapshot).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

// ============================================================================
// RESOURCES HELPERS
// ============================================================================

/**
 * Fetches all publicly visible resources (`isPublic == true`) using a single-field
 * query compatible with Firestore public-read security rules (no composite index needed).
 */
export async function getResources() {
  ensureConfigured();
  const q = query(collection(db, "resources"), where("isPublic", "==", true));
  const snapshot = await getDocs(q);
  return sortByNewest(mapSnapshotToList(snapshot));
}

/**
 * Fetches a single resource document by ID (`resources/{resourceId}`).
 */
export async function getResourceById(resourceId) {
  ensureConfigured();
  if (!resourceId) return null;

  const snap = await getDoc(doc(db, "resources", resourceId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/**
 * Fetches all public resources linked to a specific college (`collegeId`).
 */
export async function getResourcesByCollege(collegeId) {
  if (!collegeId) return [];
  const publicResources = await getResources();
  return publicResources.filter((res) => res.collegeId === collegeId);
}

/**
 * Fetches all public resources uploaded/shared by a specific user (`uploadedByUid`).
 */
export async function getResourcesByUser(uid) {
  if (!uid) return [];
  const publicResources = await getResources();
  return publicResources.filter((res) => res.uploadedByUid === uid);
}

/**
 * Creates a new resource document in Firestore under `resources/{resourceId}`.
 */
export async function createResource(resourceData) {
  ensureConfigured();

  const newDocRef = doc(collection(db, "resources"));
  const payload = {
    id: newDocRef.id,
    title: resourceData.title || "",
    type: resourceData.type || "Other",
    subject: resourceData.subject || "",
    description: resourceData.description || "",
    uploadedByUid: resourceData.uploadedByUid || "",
    uploadedByName: resourceData.uploadedByName || "",
    uploadedByRole: resourceData.uploadedByRole || "student",
    collegeId: resourceData.collegeId || "",
    collegeName: resourceData.collegeName || "",
    fileUrl: resourceData.fileUrl || "",
    fileName: resourceData.fileName || "",
    fileType: resourceData.fileType || "",
    storagePath: resourceData.storagePath || "",
    isPublic: resourceData.isPublic !== undefined ? Boolean(resourceData.isPublic) : true,
    createdAt: serverTimestamp()
  };

  if (typeof resourceData.fileSize === "number" && resourceData.fileSize > 0) {
    payload.fileSize = resourceData.fileSize;
  }
  if (resourceData.cloudinaryPublicId) {
    payload.cloudinaryPublicId = String(resourceData.cloudinaryPublicId);
  }
  if (resourceData.cloudinaryResourceType) {
    payload.cloudinaryResourceType = String(resourceData.cloudinaryResourceType);
  }
  if (Array.isArray(resourceData.syllabusUnits)) {
    payload.syllabusUnits = resourceData.syllabusUnits;
  }

  await setDoc(newDocRef, payload);
  return payload;
}

// ============================================================================
// ONE-TIME IDEMPOTENT SEED DATA & MIGRATION
// ============================================================================

const COLLEGE_LOCATIONS = {
  "eng-main": "Main Campus",
  "eng-city": "City Campus"
};

const SAMPLE_PROFILES = [
  {
    uid: "sample-faculty-chem",
    name: "Dr. Meera Kulkarni",
    email: "meera.kulkarni@academichub.test",
    collegeId: "eng-main",
    collegeName: "School of Engineering & Technology (Main Campus)",
    role: "teacher",
    roleLabel: "Teacher/Faculty",
    academicId: "FAC-MAIN-101"
  },
  {
    uid: "sample-faculty-cse",
    name: "Prof. Rajesh Verma",
    email: "rajesh.verma@academichub.test",
    collegeId: "eng-main",
    collegeName: "School of Engineering & Technology (Main Campus)",
    role: "teacher",
    roleLabel: "Teacher/Faculty",
    academicId: "FAC-MAIN-102"
  },
  {
    uid: "sample-faculty-city",
    name: "Dr. Ananya Nair",
    email: "ananya.nair@academichub.test",
    collegeId: "eng-city",
    collegeName: "City Engineering Campus",
    role: "teacher",
    roleLabel: "Teacher/Faculty",
    academicId: "FAC-CITY-201"
  },
  {
    uid: "sample-senior-main",
    name: "Rohan Deshmukh",
    email: "rohan.deshmukh@academichub.test",
    collegeId: "eng-main",
    collegeName: "School of Engineering & Technology (Main Campus)",
    role: "student",
    roleLabel: "Student/Senior",
    academicId: "STU-MAIN-2024-014"
  },
  {
    uid: "sample-senior-city",
    name: "Priya Sharma",
    email: "priya.sharma@academichub.test",
    collegeId: "eng-city",
    collegeName: "City Engineering Campus",
    role: "student",
    roleLabel: "Student/Senior",
    academicId: "STU-CITY-2024-008"
  }
];

// Assigns each of the 9 existing subjects in js/data.js to a sample Faculty profile
const SUBJECT_CONTRIBUTOR_MAP = {
  chemistry: "sample-faculty-chem",
  maths: "sample-faculty-chem",
  dsa: "sample-faculty-cse",
  webdev: "sample-faculty-cse",
  proddev: "sample-faculty-cse",
  python: "sample-faculty-cse",
  english: "sample-faculty-city",
  constitution: "sample-faculty-city",
  physics: "sample-faculty-city"
};

/**
 * Writes a document only if its deterministic ID does not already exist.
 * Returns "created" or "skipped" so re-running the seed never duplicates data.
 */
async function createDocIfMissing(collectionName, docId, data) {
  const docRef = doc(db, collectionName, docId);
  const existing = await getDoc(docRef);
  if (existing.exists()) {
    return "skipped";
  }

  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp()
  });
  return "created";
}

/**
 * Builds a concise description for a migrated syllabus subject from js/data.js.
 */
function buildSyllabusDescription(subject) {
  const unitTitles = (subject.syllabus?.units || [])
    .map((u) => `Unit ${u.unitNumber}: ${u.title}`)
    .join("; ");
  const dept = subject.verification?.facultyDepartment || "Academic Department";
  return `${subject.documentName} (Semester ${subject.semesterId}, ${dept}). ${unitTitles}`;
}

/**
 * One-time safe seed helper:
 * 1. Seeds colleges from ACADEMIC_DATA.colleges
 * 2. Seeds sample Teacher/Faculty and Student/Senior profiles in users/{uid}
 * 3. Migrates all 9 existing subjects from ACADEMIC_DATA.subjects into resources/{id}
 */
export async function seedDatabase(sourceData = typeof ACADEMIC_DATA !== "undefined" ? ACADEMIC_DATA : null) {
  ensureConfigured();

  if (!sourceData) {
    throw new Error("ACADEMIC_DATA from js/data.js is not loaded.");
  }

  const summary = {
    collegesCreated: 0,
    collegesSkipped: 0,
    usersCreated: 0,
    usersSkipped: 0,
    resourcesCreated: 0,
    resourcesSkipped: 0
  };

  // 1. Seed colleges
  for (const college of sourceData.colleges) {
    const status = await createDocIfMissing("colleges", college.id, {
      id: college.id,
      name: college.name,
      location: COLLEGE_LOCATIONS[college.id] || "Campus"
    });
    if (status === "created") summary.collegesCreated += 1;
    else summary.collegesSkipped += 1;
  }

  // 2. Seed sample Teacher/Faculty and Student/Senior profiles
  const profileLookup = {};
  for (const profile of SAMPLE_PROFILES) {
    profileLookup[profile.uid] = profile;
    const status = await createDocIfMissing("users", profile.uid, profile);
    if (status === "created") summary.usersCreated += 1;
    else summary.usersSkipped += 1;
  }

  // 3. Migrate the 9 existing subjects as `Syllabus` resources
  for (const subject of sourceData.subjects) {
    const contributorUid = SUBJECT_CONTRIBUTOR_MAP[subject.id] || "sample-faculty-cse";
    const contributor = profileLookup[contributorUid] || SAMPLE_PROFILES[0];
    const resourceId = `seed-syllabus-${subject.id}`;
    const hasStaticPdf = subject.id === "chemistry";

    const status = await createDocIfMissing("resources", resourceId, {
      id: resourceId,
      title: subject.syllabus?.title || subject.documentName || `${subject.name} Syllabus`,
      type: "Syllabus",
      subject: `${subject.name} (${subject.code})`,
      description: buildSyllabusDescription(subject),
      uploadedByUid: contributor.uid,
      uploadedByName: contributor.name,
      uploadedByRole: contributor.role,
      collegeId: contributor.collegeId,
      collegeName: contributor.collegeName,
      fileUrl: hasStaticPdf ? "assets/docs/Chemistry_Syllabus.pdf" : "",
      fileName: hasStaticPdf ? "Chemistry_Syllabus.pdf" : "",
      fileType: hasStaticPdf ? "application/pdf" : "",
      storagePath: "",
      syllabusUnits: subject.syllabus?.units || [],
      courseCode: subject.code,
      semester: subject.semesterId,
      legacySubjectId: subject.id,
      isPublic: true
    });

    if (status === "created") summary.resourcesCreated += 1;
    else summary.resourcesSkipped += 1;
  }

  return summary;
}
