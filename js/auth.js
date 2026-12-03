/**
 * Academic Hub - Authentication & User Profile Helpers
 *
 * Handles:
 * - Email/Password Sign Up (creates Firebase Auth user + Firestore users/{uid} profile)
 * - Email/Password Login
 * - Logout
 * - Auth state listener via onAuthStateChanged
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { auth, db, isFirebaseConfigured } from "./firebase-config.js";

const ROLE_LABELS = {
  student: "Student/Senior",
  teacher: "Teacher/Faculty"
};

/**
 * Ensures Firebase Web App credentials are configured before running Auth actions.
 */
function ensureFirebaseConfigured() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase Web App config is not set yet. Paste your academic-hub-mvp config into js/firebase-config.js."
    );
  }
}

/**
 * Reads a user profile document from Firestore: users/{uid}.
 */
export async function getUserProfile(uid) {
  if (!uid || !isFirebaseConfigured()) return null;

  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);
  return snapshot.exists() ? snapshot.data() : null;
}

/**
 * Registers a new test/MVP user with Email & Password and stores their
 * profile document in Firestore under users/{uid}.
 */
export async function signUpWithEmail({
  name,
  email,
  password,
  collegeId,
  collegeName,
  role,
  academicId
}) {
  ensureFirebaseConfigured();

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanAcademicId = academicId.trim();
  const normalizedRole = role === "teacher" ? "teacher" : "student";
  const roleLabel = ROLE_LABELS[normalizedRole];

  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  const user = credential.user;

  await updateProfile(user, { displayName: cleanName });

  const profileData = {
    uid: user.uid,
    name: cleanName,
    email: cleanEmail,
    collegeId,
    collegeName,
    role: normalizedRole,
    roleLabel,
    academicId: cleanAcademicId,
    createdAt: serverTimestamp()
  };

  await setDoc(doc(db, "users", user.uid), profileData);

  return {
    user,
    profile: profileData
  };
}

/**
 * Signs in an existing user with Email & Password and loads their Firestore profile.
 */
export async function loginWithEmail(email, password) {
  ensureFirebaseConfigured();

  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const user = credential.user;
  const profile = await getUserProfile(user.uid);

  return {
    user,
    profile
  };
}

/**
 * Signs out the currently logged-in user.
 */
export async function logoutUser() {
  if (!isFirebaseConfigured()) return;
  await signOut(auth);
}

/**
 * Subscribes to Firebase Auth state changes (onAuthStateChanged) and loads
 * the matching users/{uid} Firestore profile whenever a user is signed in.
 */
export function subscribeToAuthChanges(callback) {
  if (!isFirebaseConfigured()) {
    callback({ user: null, profile: null });
    return () => {};
  }

  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({ user: null, profile: null });
      return;
    }

    let profile = null;
    try {
      profile = await getUserProfile(user.uid);
    } catch (err) {
      console.warn("Could not load user profile from Firestore:", err);
    }

    callback({ user, profile });
  });
}

/**
 * Converts Firebase Auth error codes into clear, beginner-friendly messages.
 */
export function getReadableAuthError(error) {
  const code = error?.code || "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your credentials and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return error?.message || "Authentication failed. Please try again.";
  }
}
