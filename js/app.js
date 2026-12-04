/**
 * Academic Hub - Main Application Controller & Router
 * 
 * Manages:
 * - Application State (selected college, course, branch, semester)
 * - Firebase Auth Session State (user, profile)
 * - Hash-based client routing (#/, #/auth, #/subjects, #/subject/:id, #/subject/:id/viewer)
 * - Event handling for forms, quick semester switches, auth actions, and offline syllabus downloads
 */

import {
  signUpWithEmail,
  loginWithEmail,
  logoutUser,
  completeMissingUserProfile,
  getCurrentAuthUser,
  subscribeToAuthChanges,
  getReadableAuthError
} from "./auth.js";
import { isFirebaseConfigured } from "./firebase-config.js";
import * as AcademicHubDB from "./db.js";
import {
  isCloudinaryConfigured,
  validateAcademicFile,
  uploadAcademicFile,
  formatFileSize
} from "./cloudinary.js";

// Application State
const state = {
  collegeId: "eng-main",
  courseId: "btech",
  branchId: "aiml",
  semesterId: 1,
  currentSubjectId: "chemistry"
};

// Authentication State (updated via Firebase onAuthStateChanged)
const authState = {
  initialized: false,
  user: null,
  profile: null
};

let activeAuthTab = "login";

// College Directory State (loaded from Firestore via js/db.js)
const collegeDirectoryState = {
  colleges: [],
  loaded: false,
  searchQuery: "",
  error: ""
};

let routeRenderToken = 0;

// Load saved preferences from localStorage if available
function loadStateFromStorage() {
  try {
    const saved = localStorage.getItem("academic_hub_state");
    if (saved) {
      const parsed = JSON.parse(saved);
      Object.assign(state, parsed);
    }
  } catch (err) {
    console.warn("Could not load state from localStorage:", err);
  }
}

// Save state to localStorage
function saveStateToStorage() {
  try {
    localStorage.setItem("academic_hub_state", JSON.stringify({
      collegeId: state.collegeId,
      courseId: state.courseId,
      branchId: state.branchId,
      semesterId: state.semesterId
    }));
  } catch (err) {
    console.warn("Could not save state to localStorage:", err);
  }
}

/**
 * Loads colleges from Firestore once and caches them in memory for fast search.
 */
async function ensureCollegesLoaded(forceRefresh = false) {
  if (collegeDirectoryState.loaded && !forceRefresh) {
    return collegeDirectoryState.colleges;
  }

  try {
    const colleges = await AcademicHubDB.getColleges();
    collegeDirectoryState.colleges = colleges;
    collegeDirectoryState.loaded = true;
    collegeDirectoryState.error = "";
    return colleges;
  } catch (err) {
    console.error("Failed to load colleges from Firestore:", err);
    collegeDirectoryState.error = "Could not load colleges from Firestore. Please check your connection and try again.";
    return [];
  }
}

/**
 * Main Router function
 * Parses window.location.hash and renders the corresponding view
 */
async function router() {
  const appContainer = document.getElementById("app");
  if (!appContainer) return;

  const currentToken = ++routeRenderToken;
  const rawHash = window.location.hash || "#/";
  const hash = rawHash.replace(/^#/, "") || "/";
  const pathParts = hash.split("?")[0].split("/").filter(Boolean);

  window.scrollTo(0, 0);

  // ROUTE 1: Home — Search & Select College (`#/` or empty)
  if (pathParts.length === 0 || pathParts[0] === "") {
    if (!collegeDirectoryState.loaded) {
      appContainer.innerHTML = Components.renderCollegeSearchScreen({
        searchQuery: collegeDirectoryState.searchQuery,
        isLoading: true
      });
      await ensureCollegesLoaded();
      if (currentToken !== routeRenderToken) return;
    }

    appContainer.innerHTML = Components.renderCollegeSearchScreen({
      colleges: collegeDirectoryState.colleges,
      searchQuery: collegeDirectoryState.searchQuery,
      error: collegeDirectoryState.error
    });
    bindCollegeSearchEvents();
    return;
  }

  // ROUTE: College Page (`#/college/:collegeId`)
  if (pathParts[0] === "college" && pathParts[1]) {
    const collegeId = decodeURIComponent(pathParts[1]);
    state.collegeId = collegeId;
    saveStateToStorage();

    appContainer.innerHTML = Components.renderCollegePageScreen({
      collegeId,
      isLoading: true
    });

    let college = collegeDirectoryState.colleges.find((c) => c.id === collegeId) || null;
    let contributors = [];
    let collegeResources = [];
    let error = "";

    try {
      const [fetchedCollege, fetchedUsers, fetchedResources] = await Promise.all([
        college ? Promise.resolve(college) : AcademicHubDB.getCollegeById(collegeId),
        AcademicHubDB.getUsersByCollege(collegeId),
        AcademicHubDB.getResourcesByCollege(collegeId)
      ]);
      college = fetchedCollege;
      contributors = fetchedUsers;
      collegeResources = fetchedResources;
    } catch (err) {
      console.error("Failed to load college directory:", err);
      error = "Could not load college directory from Firestore. Please try again.";
    }

    if (currentToken !== routeRenderToken) return;

    const publicCollegeResources = collegeResources.filter((res) => res.isPublic !== false);
    const resourceCountsByUid = {};
    publicCollegeResources.forEach((res) => {
      const uid = res.uploadedByUid;
      if (uid) {
        resourceCountsByUid[uid] = (resourceCountsByUid[uid] || 0) + 1;
      }
    });

    appContainer.innerHTML = Components.renderCollegePageScreen({
      college,
      collegeId,
      contributors,
      collegeResources: publicCollegeResources,
      resourceCountsByUid,
      activeRole: "all",
      error
    });
    if (college && !error) {
      bindCollegePageEvents({
        contributors,
        resourceCountsByUid,
        collegeName: college.name
      });
    }
    return;
  }

  // ROUTE: Contributor Profile Page (`#/profile/:userId`)
  if (pathParts[0] === "profile" && pathParts[1]) {
    const userId = decodeURIComponent(pathParts[1]);

    appContainer.innerHTML = Components.renderProfileScreen({
      userId,
      isLoading: true
    });

    let profile = null;
    let resources = [];
    let error = "";

    try {
      const [fetchedProfile, fetchedResources] = await Promise.all([
        AcademicHubDB.getUserById(userId),
        AcademicHubDB.getResourcesByUser(userId)
      ]);
      profile = fetchedProfile;
      resources = fetchedResources.filter((r) => r.isPublic !== false);
    } catch (err) {
      console.error("Failed to load contributor profile:", err);
      error = "Could not load profile from Firestore. Please try again.";
    }

    if (currentToken !== routeRenderToken) return;

    const isOwnProfile = Boolean(authState.user && authState.user.uid === userId);
    if (!profile && isOwnProfile && !collegeDirectoryState.loaded) {
      await ensureCollegesLoaded();
      if (currentToken !== routeRenderToken) return;
    }

    const availableColleges = collegeDirectoryState.colleges.length
      ? collegeDirectoryState.colleges
      : ACADEMIC_DATA.colleges;

    appContainer.innerHTML = Components.renderProfileScreen({
      profile,
      userId,
      resources,
      activeType: "All",
      isOwnProfile,
      authUser: authState.user,
      colleges: availableColleges,
      error
    });
    if (profile && !error) {
      bindProfileScreenEvents({ resources });
    } else if (!profile && isOwnProfile && !error) {
      bindProfileRepairEvents(userId);
    }
    return;
  }

  // ROUTE: Resource Detail & Viewer (`#/resource/:resourceId`)
  if (pathParts[0] === "resource" && pathParts[1]) {
    const resourceId = decodeURIComponent(pathParts[1]);

    appContainer.innerHTML = Components.renderResourceDetailScreen({
      resourceId,
      isLoading: true
    });

    let resource = null;
    let error = "";

    try {
      const fetched = await AcademicHubDB.getResourceById(resourceId);
      if (fetched && fetched.isPublic !== false) {
        resource = fetched;
      }
    } catch (err) {
      console.error("Failed to load resource details:", err);
      error = "Could not load resource details from Firestore. Please try again.";
    }

    if (currentToken !== routeRenderToken) return;

    const legacySubject = resource?.legacySubjectId
      ? getSubjectById(resource.legacySubjectId)
      : null;

    appContainer.innerHTML = Components.renderResourceDetailScreen({
      resource,
      resourceId,
      legacySubject,
      error
    });
    if (resource && !error) {
      bindResourceDetailEvents(legacySubject);
    }
    return;
  }

  // ROUTE: Add / Publish Resource (`#/add-resource`)
  if (pathParts[0] === "add-resource") {
    if (authState.user && !authState.profile) {
      try {
        authState.profile = await AcademicHubDB.getUserById(authState.user.uid);
      } catch (err) {
        console.warn("Could not load profile for resource form:", err);
      }
      if (currentToken !== routeRenderToken) return;
    }

    appContainer.innerHTML = Components.renderAddResourceScreen({
      authState,
      isAuthLoading: !authState.initialized,
      isCloudinaryConfigured: isCloudinaryConfigured()
    });
    bindAddResourceEvents();
    return;
  }

  // ROUTE: Login / Sign Up Screen (`#/auth`)
  if (pathParts[0] === "auth") {
    appContainer.innerHTML = Components.renderAuthScreen(authState, {
      activeTab: activeAuthTab,
      isConfigured: isFirebaseConfigured(),
      colleges: collegeDirectoryState.colleges.length
        ? collegeDirectoryState.colleges
        : ACADEMIC_DATA.colleges
    });
    bindAuthScreenEvents();
    return;
  }

  // ROUTE 2: Subject List Screen (`#/subjects`)
  if (pathParts[0] === "subjects") {
    appContainer.innerHTML = Components.renderSubjectListScreen(state);
    bindSubjectListEvents();
    return;
  }

  // ROUTE 3 & 4: Subject Details and Syllabus Viewer (`#/subject/:id` & `#/subject/:id/viewer`)
  if (pathParts[0] === "subject" && pathParts[1]) {
    const subjectId = pathParts[1];
    state.currentSubjectId = subjectId;
    const subject = getSubjectById(subjectId);

    // If subject does not exist, redirect to subject list
    if (!subject) {
      window.location.hash = "#/subjects";
      return;
    }

    // ROUTE 4: Syllabus Document Viewer (`#/subject/:id/viewer`)
    if (pathParts[2] === "viewer") {
      appContainer.innerHTML = Components.renderSyllabusViewerScreen(subject, state);
      bindSyllabusViewerEvents(subject);
      return;
    }

    // ROUTE 3: Subject Details & Verification (`#/subject/:id`)
    appContainer.innerHTML = Components.renderSubjectDetailsScreen(subject, state);
    bindSubjectDetailsEvents(subject);
    return;
  }

  // Fallback: Redirect to Selection Screen
  window.location.hash = "#/";
}

/**
 * Event Bindings for Home Screen: College Search & Selection (#/)
 */
function bindCollegeSearchEvents() {
  const searchInput = document.getElementById("college-search-input");
  const clearBtn = document.getElementById("btn-clear-college-search");
  const resultsList = document.getElementById("college-results-list");

  const updateFilteredResults = () => {
    if (!resultsList) return;
    resultsList.innerHTML = Components.renderCollegeCardsList({
      colleges: collegeDirectoryState.colleges,
      searchQuery: collegeDirectoryState.searchQuery,
      error: collegeDirectoryState.error
    });

    if (clearBtn) {
      clearBtn.hidden = collegeDirectoryState.searchQuery.trim().length === 0;
    }

    const emptyClearBtn = document.getElementById("btn-empty-clear-search");
    if (emptyClearBtn) {
      emptyClearBtn.addEventListener("click", () => {
        collegeDirectoryState.searchQuery = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        updateFilteredResults();
      });
    }

    const retryBtn = document.getElementById("btn-retry-colleges");
    if (retryBtn) {
      retryBtn.addEventListener("click", async () => {
        resultsList.innerHTML = Components.renderCollegeCardsList({ isLoading: true });
        await ensureCollegesLoaded(true);
        updateFilteredResults();
      });
    }
  };

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      collegeDirectoryState.searchQuery = e.target.value;
      updateFilteredResults();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      collegeDirectoryState.searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      updateFilteredResults();
    });
  }

  updateFilteredResults();
}

/**
 * Event Bindings for College Page: Role Filter Tabs (#/college/:collegeId)
 */
function bindCollegePageEvents({ contributors, resourceCountsByUid, collegeName }) {
  const roleButtons = document.querySelectorAll("[data-role-filter]");
  const listContainer = document.getElementById("college-contributors-list");
  if (!roleButtons.length || !listContainer) return;

  roleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedRole = btn.getAttribute("data-role-filter") || "all";

      roleButtons.forEach((tab) => {
        const isActive = tab.getAttribute("data-role-filter") === selectedRole;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
      });

      listContainer.innerHTML = Components.renderCollegeContributorsList({
        contributors,
        resourceCountsByUid,
        activeRole: selectedRole,
        collegeName
      });
    });
  });
}

/**
 * Event Bindings for Profile Page: Resource Type Filter Pills (#/profile/:userId)
 */
function bindProfileScreenEvents({ resources }) {
  const typeButtons = document.querySelectorAll("[data-resource-type]");
  const listContainer = document.getElementById("profile-resources-list");
  if (!typeButtons.length || !listContainer) return;

  typeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedType = btn.getAttribute("data-resource-type") || "All";

      typeButtons.forEach((pill) => {
        const isActive = pill.getAttribute("data-resource-type") === selectedType;
        pill.classList.toggle("active", isActive);
        pill.setAttribute("aria-pressed", String(isActive));
      });

      listContainer.innerHTML = Components.renderProfileResourcesList({
        resources,
        activeType: selectedType
      });
    });
  });
}

/**
 * Shared helper for flexible Student ID / Roll Number and Faculty ID / Employee ID labels.
 */
function bindFlexibleAcademicIdField(roleSelectId, labelId, inputId, appendRequiredStar = false) {
  const roleSelect = document.getElementById(roleSelectId);
  const academicIdLabel = document.getElementById(labelId);
  const academicIdInput = document.getElementById(inputId);

  if (!roleSelect || !academicIdLabel || !academicIdInput) return;

  const syncAcademicIdField = () => {
    const starSuffix = appendRequiredStar ? " *" : "";
    if (roleSelect.value === "teacher") {
      academicIdLabel.textContent = `Faculty ID / Employee ID${starSuffix}`;
      academicIdInput.placeholder = "e.g. FAC-2026-001, EMP/CSE/42, 10428";
    } else {
      academicIdLabel.textContent = `Student ID / Roll Number${starSuffix}`;
      academicIdInput.placeholder = "e.g. 2602031, 2026CSE031, BTECH/26/104";
    }
  };

  roleSelect.addEventListener("change", syncAcademicIdField);
  syncAcademicIdField();
}

/**
 * Event Bindings for Profile Repair Form (#/profile/:uid when Firestore doc is missing)
 */
function bindProfileRepairEvents(uid) {
  const form = document.getElementById("repair-profile-form");
  if (!form) return;

  bindFlexibleAcademicIdField("repair-role", "repair-academic-id-label", "repair-academic-id", true);

  const alertBox = document.getElementById("repair-profile-alert");
  const showRepairAlert = (message) => {
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = "auth-alert auth-alert-error";
    alertBox.hidden = false;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (alertBox) {
      alertBox.textContent = "";
      alertBox.hidden = true;
    }

    const name = document.getElementById("repair-name")?.value || "";
    const collegeId = document.getElementById("repair-college")?.value || "eng-main";
    const collegeList = collegeDirectoryState.colleges.length
      ? collegeDirectoryState.colleges
      : ACADEMIC_DATA.colleges;
    const collegeName = collegeList.find((c) => c.id === collegeId)?.name || collegeId;
    const role = document.getElementById("repair-role")?.value || "student";
    const academicId = document.getElementById("repair-academic-id")?.value || "";
    const submitBtn = document.getElementById("btn-repair-profile-submit");

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving Profile...";
    }

    try {
      const result = await completeMissingUserProfile({
        uid,
        name,
        email: authState.user?.email || "",
        collegeId,
        collegeName,
        role,
        academicId
      });

      authState.initialized = true;
      authState.user = result.user;
      authState.profile = result.profile;
      renderHeaderAuth();
      router();
    } catch (err) {
      showRepairAlert(getReadableAuthError(err));
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Save & Complete Profile";
      }
    }
  });
}

/**
 * Displays a validation or publish message inside #/add-resource.
 */
function showAddResourceAlert(message, type = "error") {
  const alertBox = document.getElementById("add-resource-alert");
  if (!alertBox) return;

  alertBox.textContent = message;
  alertBox.className = `auth-alert auth-alert-${type}`;
  alertBox.hidden = false;
}

/**
 * Event Bindings for Add / Publish Resource Screen (#/add-resource)
 */
function bindAddResourceEvents() {
  const form = document.getElementById("add-resource-form");
  if (!form) return;

  const ALLOWED_TYPES = new Set(["Syllabus", "PYQ", "Notes", "Assignment", "Other"]);
  const fileInput = document.getElementById("resource-file");
  const selectedFileCard = document.getElementById("selected-file-info");
  const selectedFileNameEl = document.getElementById("selected-file-name");
  const selectedFileSizeEl = document.getElementById("selected-file-size");
  const clearFileBtn = document.getElementById("btn-clear-selected-file");
  const progressContainer = document.getElementById("upload-progress-container");
  const progressLabel = document.getElementById("upload-progress-label");
  const progressPercent = document.getElementById("upload-progress-percent");
  const progressBar = document.getElementById("upload-progress-bar");
  const submitBtn = document.getElementById("btn-publish-resource");

  let selectedFile = null;
  let isUploading = false;

  const clearAlert = () => {
    const alertBox = document.getElementById("add-resource-alert");
    if (alertBox) {
      alertBox.textContent = "";
      alertBox.hidden = true;
    }
  };

  const resetSelectedFile = () => {
    selectedFile = null;
    if (fileInput) fileInput.value = "";
    if (selectedFileCard) selectedFileCard.hidden = true;
    if (selectedFileNameEl) selectedFileNameEl.textContent = "";
    if (selectedFileSizeEl) selectedFileSizeEl.textContent = "";
  };

  const setProgress = (percent, labelText) => {
    if (!progressContainer) return;
    progressContainer.hidden = false;
    if (progressLabel && labelText) progressLabel.textContent = labelText;
    if (progressPercent) progressPercent.textContent = `${percent}%`;
    if (progressBar) progressBar.style.width = `${percent}%`;
  };

  const hideProgress = () => {
    if (progressContainer) progressContainer.hidden = true;
    if (progressBar) progressBar.style.width = "0%";
    if (progressPercent) progressPercent.textContent = "0%";
  };

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      clearAlert();
      const file = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      if (!file) {
        resetSelectedFile();
        return;
      }

      const validation = validateAcademicFile(file);
      if (!validation.valid) {
        resetSelectedFile();
        showAddResourceAlert(validation.error, "error");
        return;
      }

      selectedFile = file;
      if (selectedFileNameEl) selectedFileNameEl.textContent = file.name;
      if (selectedFileSizeEl) selectedFileSizeEl.textContent = formatFileSize(file.size);
      if (selectedFileCard) selectedFileCard.hidden = false;
    });
  }

  if (clearFileBtn) {
    clearFileBtn.addEventListener("click", () => {
      if (isUploading) return;
      clearAlert();
      resetSelectedFile();
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isUploading) return;

    clearAlert();

    if (!authState.user) {
      showAddResourceAlert("Please log in before publishing a resource.", "error");
      return;
    }

    const type = (document.getElementById("resource-type")?.value || "").trim();
    const title = (document.getElementById("resource-title")?.value || "").trim();
    const subject = (document.getElementById("resource-subject")?.value || "").trim();
    const description = (document.getElementById("resource-description")?.value || "").trim();

    if (!ALLOWED_TYPES.has(type)) {
      showAddResourceAlert("Please select a valid resource type.", "error");
      return;
    }
    if (!title) {
      showAddResourceAlert("Please enter a resource title.", "error");
      return;
    }
    if (!subject) {
      showAddResourceAlert("Please enter the subject name or code.", "error");
      return;
    }
    if (!description) {
      showAddResourceAlert("Please enter a short description.", "error");
      return;
    }

    const fileValidation = validateAcademicFile(selectedFile);
    if (!fileValidation.valid) {
      showAddResourceAlert(fileValidation.error, "error");
      return;
    }

    if (!isCloudinaryConfigured()) {
      showAddResourceAlert(
        "Cloudinary is not configured yet. Add your Cloud Name and unsigned upload preset in js/cloudinary.js.",
        "error"
      );
      return;
    }

    const profile = authState.profile || {};
    const contributorName = profile.name || authState.user.displayName || authState.user.email || "Contributor";
    const contributorRole = profile.role === "teacher" ? "teacher" : "student";
    const collegeId = profile.collegeId || state.collegeId || "eng-main";
    const collegeName =
      profile.collegeName ||
      ACADEMIC_DATA.colleges.find((c) => c.id === collegeId)?.name ||
      collegeId;

    isUploading = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Uploading...";
    }
    if (fileInput) fileInput.disabled = true;
    if (clearFileBtn) clearFileBtn.disabled = true;

    let uploadResult = null;
    try {
      setProgress(0, "Uploading file to Cloudinary...");
      uploadResult = await uploadAcademicFile(selectedFile, (percent) => {
        setProgress(percent, "Uploading file to Cloudinary...");
      });
    } catch (uploadErr) {
      console.error("Cloudinary upload failed:", uploadErr);
      hideProgress();
      showAddResourceAlert(
        uploadErr?.message || "File upload failed. No resource was saved.",
        "error"
      );
      isUploading = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Upload & Publish Resource";
      }
      if (fileInput) fileInput.disabled = false;
      if (clearFileBtn) clearFileBtn.disabled = false;
      return;
    }

    try {
      setProgress(100, "Saving resource metadata to Firestore...");
      if (submitBtn) submitBtn.textContent = "Publishing...";

      await AcademicHubDB.createResource({
        title,
        type,
        subject,
        description,
        uploadedByUid: authState.user.uid,
        uploadedByName: contributorName,
        uploadedByRole: contributorRole,
        collegeId,
        collegeName,
        fileUrl: uploadResult.fileUrl,
        fileName: uploadResult.fileName,
        fileType: uploadResult.fileType,
        fileSize: uploadResult.fileSize,
        cloudinaryPublicId: uploadResult.cloudinaryPublicId,
        cloudinaryResourceType: uploadResult.cloudinaryResourceType,
        isPublic: true
      });

      showAddResourceAlert("Resource uploaded and published successfully!", "success");
      window.location.hash = `#/profile/${encodeURIComponent(authState.user.uid)}`;
    } catch (firestoreErr) {
      console.error("Failed to save resource to Firestore after upload:", firestoreErr);
      hideProgress();
      showAddResourceAlert(
        `The file "${uploadResult.fileName}" uploaded to Cloudinary, but saving the resource in Firestore failed (${firestoreErr?.message || "unknown error"}). Please note that the uploaded file may need manual cleanup in Cloudinary.`,
        "error"
      );
    } finally {
      isUploading = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Upload & Publish Resource";
      }
      if (fileInput) fileInput.disabled = false;
      if (clearFileBtn) clearFileBtn.disabled = false;
    }
  });
}

/**
 * Event Bindings for Resource Detail & Viewer Screen (#/resource/:resourceId)
 */
function bindResourceDetailEvents(legacySubject) {
  const btnDownload = document.getElementById("btn-resource-download-syllabus");
  if (btnDownload && legacySubject) {
    btnDownload.addEventListener("click", () => {
      downloadSyllabusDocument(legacySubject);
    });
  }

  const btnPrint = document.getElementById("btn-resource-print-syllabus");
  if (btnPrint) {
    btnPrint.addEventListener("click", () => {
      window.print();
    });
  }

  const previewImg = document.getElementById("resource-image-preview");
  const mediaErrorBox = document.getElementById("resource-media-error");
  if (previewImg && mediaErrorBox) {
    previewImg.addEventListener("error", () => {
      previewImg.hidden = true;
      mediaErrorBox.hidden = false;
    });
  }
}

/**
 * Event Bindings for Screen 1: Selection Screen
 */
function bindSelectionScreenEvents() {
  const form = document.getElementById("selection-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const collegeSelect = document.getElementById("select-college");
    const courseSelect = document.getElementById("select-course");
    const branchSelect = document.getElementById("select-branch");
    const semesterSelect = document.getElementById("select-semester");

    if (collegeSelect) state.collegeId = collegeSelect.value;
    if (courseSelect) state.courseId = courseSelect.value;
    if (branchSelect) state.branchId = branchSelect.value;
    if (semesterSelect) state.semesterId = Number(semesterSelect.value);

    saveStateToStorage();
    window.location.hash = "#/subjects";
  });
}

/**
 * Event Bindings for Screen 2: Subject List Screen
 */
function bindSubjectListEvents() {
  // Usability Enhancement: Quick Semester Switcher
  const quickSemSelect = document.getElementById("quick-sem-select");
  if (quickSemSelect) {
    quickSemSelect.addEventListener("change", (e) => {
      state.semesterId = Number(e.target.value);
      saveStateToStorage();
      // Re-render subject list for newly selected semester
      const appContainer = document.getElementById("app");
      appContainer.innerHTML = Components.renderSubjectListScreen(state);
      bindSubjectListEvents();
    });
  }
}

/**
 * Event Bindings for Screen 3: Subject Details Screen
 */
function bindSubjectDetailsEvents(subject) {
  // Usability Enhancement: Offline Download Button
  const btnDownload = document.getElementById("btn-download-syllabus");
  if (btnDownload) {
    btnDownload.addEventListener("click", () => {
      downloadSyllabusDocument(subject);
    });
  }
}

/**
 * Event Bindings for Screen 4: Syllabus Viewer Screen
 */
function bindSyllabusViewerEvents(subject) {
  const btnPrint = document.getElementById("btn-print-doc");
  if (btnPrint) {
    btnPrint.addEventListener("click", () => {
      window.print();
    });
  }
}

/**
 * Handles syllabus document download for offline access
 * (Interviewee 2 Feedback Implementation)
 */
function downloadSyllabusDocument(subject) {
  // If dedicated PDF exists (e.g. Chemistry), download the PDF directly
  if (subject.id === "chemistry") {
    const downloadLink = document.createElement("a");
    downloadLink.href = "assets/docs/Chemistry_Syllabus.pdf";
    downloadLink.download = "Chemistry_Syllabus_CH101_Verified.pdf";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    return;
  }

  // Otherwise generate formatted offline syllabus document
  const content = generateSyllabusTextFile(subject);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(blob);

  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = `${subject.code}_${subject.name.replace(/\s+/g, '_')}_Syllabus.txt`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(downloadUrl);
}

/**
 * Formats syllabus into a clean text document for offline reading
 */
function generateSyllabusTextFile(subject) {
  let text = `===================================================================\n`;
  text += `                     ACADEMIC HUB — VERIFIED SYLLABUS              \n`;
  text += `===================================================================\n\n`;
  text += `Subject:      ${subject.name} (${subject.code})\n`;
  text += `Course:       ${subject.courseId.toUpperCase()} — Branch: ${subject.branchId.toUpperCase()}\n`;
  text += `Semester:     Semester ${subject.semesterId}\n`;
  text += `Status:       ${subject.verification.statusText}\n`;
  text += `Verified By:  ${subject.verification.verifiedBy} (${subject.verification.facultyDepartment})\n`;
  text += `Academic Yr:  ${subject.verification.academicYear}\n`;
  text += `Last Updated: ${subject.verification.lastUpdated}\n\n`;
  text += `-------------------------------------------------------------------\n`;
  text += `COURSE CONTENT / UNITS:\n`;
  text += `-------------------------------------------------------------------\n\n`;

  subject.syllabus.units.forEach(unit => {
    text += `UNIT ${unit.unitNumber}: ${unit.title.toUpperCase()}\n`;
    if (unit.description) text += `Description: ${unit.description}\n`;
    text += `Topics:\n`;
    unit.topics.forEach((t, i) => {
      text += `  ${i + 1}. ${t}\n`;
    });
    text += `\n`;
  });

  text += `===================================================================\n`;
  text += `Verified document retrieved from Academic Hub for offline study.\n`;
  text += `===================================================================\n`;
  return text;
}

/**
 * Updates the top utility bar with Login/Sign Up or User Name + Logout controls.
 */
function renderHeaderAuth() {
  const container = document.getElementById("header-auth-controls");
  if (!container) return;

  if (!authState.user) {
    container.innerHTML = `<a href="#/auth" class="btn-header-auth">Login / Sign Up</a>`;
    return;
  }

  const uid = Components.escapeHtml(authState.user.uid);
  const displayName = Components.escapeHtml(
    authState.profile?.name || authState.user.displayName || authState.user.email || "Account"
  );
  const roleLabel = authState.profile?.roleLabel
    ? `<span class="header-role-tag">${Components.escapeHtml(authState.profile.roleLabel)}</span>`
    : "";

  container.innerHTML = `
    <a href="#/auth" class="header-user-pill" title="View account status">
      <span>${displayName}</span>
      ${roleLabel}
    </a>
    <a href="#/profile/${uid}" class="btn-header-profile">My Profile</a>
    <button type="button" class="btn-header-logout" id="btn-header-logout">Logout</button>
  `;

  const logoutBtn = document.getElementById("btn-header-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      logoutBtn.disabled = true;
      try {
        await logoutUser();
      } catch (err) {
        console.error("Logout error:", err);
      } finally {
        logoutBtn.disabled = false;
      }
    });
  }
}

/**
 * Displays a feedback banner inside the #/auth card.
 */
function showAuthAlert(message, type = "error") {
  const alertBox = document.getElementById("auth-alert");
  if (!alertBox) return;

  alertBox.textContent = message;
  alertBox.className = `auth-alert auth-alert-${type}`;
  alertBox.hidden = false;
}

function clearAuthAlert() {
  const alertBox = document.getElementById("auth-alert");
  if (!alertBox) return;

  alertBox.textContent = "";
  alertBox.hidden = true;
}

/**
 * Event Bindings for #/auth (Login / Sign Up Screen)
 */
function bindAuthScreenEvents() {
  const signedInLogoutBtn = document.getElementById("btn-auth-logout");
  if (signedInLogoutBtn) {
    signedInLogoutBtn.addEventListener("click", async () => {
      signedInLogoutBtn.disabled = true;
      try {
        await logoutUser();
      } catch (err) {
        console.error("Logout failed:", err);
      } finally {
        signedInLogoutBtn.disabled = false;
      }
    });
    return;
  }

  const tabButtons = document.querySelectorAll("[data-auth-tab]");
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-auth-tab");
      activeAuthTab = targetTab === "signup" ? "signup" : "login";

      tabButtons.forEach((tabBtn) => {
        const isActive = tabBtn.getAttribute("data-auth-tab") === activeAuthTab;
        tabBtn.classList.toggle("active", isActive);
        tabBtn.setAttribute("aria-selected", String(isActive));
      });

      if (loginForm) loginForm.hidden = activeAuthTab !== "login";
      if (signupForm) signupForm.hidden = activeAuthTab !== "signup";
      clearAuthAlert();
    });
  });

  // Dynamic Student ID / Roll Number or Faculty ID / Employee ID label & placeholder
  bindFlexibleAcademicIdField("signup-role", "signup-academic-id-label", "signup-academic-id");

  // Login Form Submit
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAuthAlert();

      const email = document.getElementById("login-email")?.value || "";
      const password = document.getElementById("login-password")?.value || "";
      const submitBtn = document.getElementById("btn-login-submit");

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Logging in...";
      }

      try {
        const result = await loginWithEmail(email, password);
        authState.user = result.user;
        authState.profile = result.profile;
        renderHeaderAuth();
        window.location.hash = "#/";
      } catch (err) {
        showAuthAlert(getReadableAuthError(err), "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Login";
        }
      }
    });
  }

  // Sign Up Form Submit
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAuthAlert();

      const name = document.getElementById("signup-name")?.value || "";
      const email = document.getElementById("signup-email")?.value || "";
      const password = document.getElementById("signup-password")?.value || "";
      const collegeSelect = document.getElementById("signup-college");
      const collegeId = collegeSelect?.value || "eng-main";
      const collegeList = collegeDirectoryState.colleges.length
        ? collegeDirectoryState.colleges
        : ACADEMIC_DATA.colleges;
      const collegeName =
        collegeList.find((c) => c.id === collegeId)?.name || collegeId;
      const role = document.getElementById("signup-role")?.value || "student";
      const academicId = document.getElementById("signup-academic-id")?.value || "";
      const submitBtn = document.getElementById("btn-signup-submit");

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Creating Account...";
      }

      try {
        const result = await signUpWithEmail({
          name,
          email,
          password,
          collegeId,
          collegeName,
          role,
          academicId
        });

        authState.initialized = true;
        authState.user = result.user;
        authState.profile = result.profile;
        renderHeaderAuth();
        router();
      } catch (err) {
        const currentUser = getCurrentAuthUser();
        if (currentUser) {
          authState.initialized = true;
          authState.user = currentUser;
          authState.profile = null;
          renderHeaderAuth();
        }
        showAuthAlert(getReadableAuthError(err), "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Create Test Account";
        }
      }
    });
  }
}

// Expose Firestore helpers & one-time seed helper for Phase 2 testing
window.AcademicHubDB = AcademicHubDB;
window.runAcademicHubSeed = () => AcademicHubDB.seedDatabase();

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  loadStateFromStorage();
  renderHeaderAuth();
  window.addEventListener("hashchange", router);
  router(); // Initial route trigger

  // Keep UI synced with Firebase Auth session across reloads
  subscribeToAuthChanges(({ user, profile }) => {
    authState.initialized = true;
    authState.user = user;
    if (profile || !user) {
      authState.profile = profile;
    }
    renderHeaderAuth();

    const currentHash = window.location.hash || "#/";
    if (
      currentHash.startsWith("#/auth") ||
      currentHash.startsWith("#/add-resource") ||
      currentHash.startsWith("#/profile/")
    ) {
      router();
    }
  });
});
