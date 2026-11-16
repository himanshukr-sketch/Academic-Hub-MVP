/**
 * Academic Hub - Main Application Controller & Router
 * 
 * Manages:
 * - Application State (selected college, course, branch, semester)
 * - Hash-based client routing (#/, #/subjects, #/subject/:id, #/subject/:id/viewer)
 * - Event handling for forms, quick semester switches, and offline syllabus downloads
 */

// Application State
const state = {
  collegeId: "eng-main",
  courseId: "btech",
  branchId: "aiml",
  semesterId: 1,
  currentSubjectId: "chemistry"
};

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
 * Main Router function
 * Parses window.location.hash and renders the corresponding view
 */
function router() {
  const appContainer = document.getElementById("app");
  if (!appContainer) return;

  const rawHash = window.location.hash || "#/";
  const hash = rawHash.replace(/^#/, "") || "/";
  const pathParts = hash.split("?")[0].split("/").filter(Boolean);

  window.scrollTo(0, 0);

  // ROUTE 1: Home / Selection Screen (`#/` or empty)
  if (pathParts.length === 0 || pathParts[0] === "") {
    appContainer.innerHTML = Components.renderSelectionScreen(state);
    bindSelectionScreenEvents();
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

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  loadStateFromStorage();
  window.addEventListener("hashchange", router);
  router(); // Initial route trigger
});
