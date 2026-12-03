/**
 * Academic Hub - UI View Components
 * 
 * Generates clean semantic HTML templates corresponding exactly to the
 * 4 low-fidelity wireframe screens from wireframe.pdf and Assignment 3.
 */

const Components = {

  /**
   * Filters colleges by name or campus location (case-insensitive) and renders
   * the list container markup for the Home screen (#/).
   */
  renderCollegeCardsList({ colleges = [], searchQuery = "", isLoading = false, error = "" } = {}) {
    const esc = (v) => this.escapeHtml(v);

    if (isLoading) {
      return `<div class="college-status-box">Loading colleges from Firestore...</div>`;
    }

    if (error) {
      return `
        <div class="college-status-box college-status-error">
          <p>${esc(error)}</p>
          <button type="button" class="btn-secondary" id="btn-retry-colleges" style="width: auto; margin-top: 12px;">
            Try Again
          </button>
        </div>
      `;
    }

    const queryText = searchQuery.trim().toLowerCase();
    const filtered = colleges.filter((college) => {
      if (!queryText) return true;
      const nameMatch = (college.name || "").toLowerCase().includes(queryText);
      const locationMatch = (college.location || "").toLowerCase().includes(queryText);
      return nameMatch || locationMatch;
    });

    if (colleges.length === 0) {
      return `
        <div class="college-status-box">
          No colleges found in Firestore yet. Run the Phase 2 seed if needed.
        </div>
      `;
    }

    if (filtered.length === 0) {
      return `
        <div class="college-status-box">
          <p>No colleges match "<strong>${esc(searchQuery.trim())}</strong>".</p>
          <button type="button" class="btn-secondary" id="btn-empty-clear-search" style="width: auto; margin-top: 12px;">
            Clear Search
          </button>
        </div>
      `;
    }

    return filtered
      .map(
        (college) => `
          <a href="#/college/${esc(college.id)}" class="subject-card college-card" data-college-id="${esc(college.id)}">
            <div class="subject-card-left">
              <span class="college-icon" aria-hidden="true">🏫</span>
              <div class="college-card-text">
                <span class="subject-name">${esc(college.name)}</span>
                ${college.location ? `<span class="college-location-tag">${esc(college.location)}</span>` : ""}
              </div>
            </div>
            <span class="subject-chevron">›</span>
          </a>
        `
      )
      .join("");
  },

  /**
   * SCREEN 1 (Phase 3): Home — Search & Select College (#/)
   */
  renderCollegeSearchScreen({ colleges = [], searchQuery = "", isLoading = false, error = "" } = {}) {
    const esc = (v) => this.escapeHtml(v);
    const hasQuery = searchQuery.trim().length > 0;

    return `
      <section class="selection-container">
        <div class="selection-card college-search-card">
          <h1>Academic Hub</h1>
          <p class="subtitle">Search and select your college to explore academic resources.</p>
          <hr />

          <div class="college-search-field">
            <label for="college-search-input">Find your college</label>
            <div class="college-search-bar">
              <input
                type="search"
                id="college-search-input"
                class="college-search-input"
                placeholder="Search by college name or campus..."
                value="${esc(searchQuery)}"
                autocomplete="off"
              />
              <button
                type="button"
                id="btn-clear-college-search"
                class="btn-clear-search"
                ${hasQuery ? "" : "hidden"}
              >
                Clear
              </button>
            </div>
          </div>

          <div id="college-results-list" class="subject-list college-results-list">
            ${this.renderCollegeCardsList({ colleges, searchQuery, isLoading, error })}
          </div>
        </div>
      </section>
    `;
  },

  /**
   * SCREEN 2 (Phase 3): College Page (#/college/:collegeId)
   * Displays the selected college details clearly while keeping directory/profiles for Phase 4.
   */
  renderCollegePageScreen({ college = null, collegeId = "", isLoading = false, error = "" } = {}) {
    const esc = (v) => this.escapeHtml(v);

    const headerNav = (crumbLabel) => `
      <div class="nav-header">
        <a href="#/" class="btn-back">
          <span>←</span> Back to Colleges
        </a>
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span class="separator">›</span>
          <span class="current">${esc(crumbLabel)}</span>
        </nav>
      </div>
    `;

    if (isLoading) {
      return `
        <div>
          ${headerNav("Loading...")}
          <div class="college-status-box">Loading college details...</div>
        </div>
      `;
    }

    if (error) {
      return `
        <div>
          ${headerNav("College")}
          <div class="college-status-box college-status-error">
            <p>${esc(error)}</p>
            <a href="#/" class="btn-secondary" style="width: auto; margin-top: 12px;">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    if (!college) {
      return `
        <div>
          ${headerNav("Not Found")}
          <div class="college-status-box">
            <p>College "<strong>${esc(collegeId)}</strong>" was not found.</p>
            <a href="#/" class="btn-secondary" style="width: auto; margin-top: 12px;">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    return `
      <div>
        ${headerNav(college.name)}

        <h1 class="screen-title">${esc(college.name)}</h1>
        <p class="screen-subtitle">${esc(college.location || "Campus")} · Public College Page</p>

        <div class="info-card">
          <div class="info-card-header">Selected College</div>
          <table class="info-table">
            <tbody>
              <tr>
                <td class="label-col">College Name</td>
                <td class="value-col">${esc(college.name)}</td>
              </tr>
              <tr>
                <td class="label-col">Campus / Location</td>
                <td class="value-col">${esc(college.location || "—")}</td>
              </tr>
              <tr>
                <td class="label-col">College ID</td>
                <td class="value-col"><code>${esc(college.id)}</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="meaning-card college-phase-note">
          <h3>Next in Phase 4</h3>
          <p>
            Teachers/Faculty and Students/Seniors associated with <strong>${esc(college.name)}</strong>
            will be listed here so you can browse their profiles and shared academic resources.
          </p>
        </div>
      </div>
    `;
  },

  /**
   * SCREEN 1: Selection Screen (wireframe.pdf Page 4)
   * Centered card with College, Course, Branch, Semester, and Continue button.
   */
  renderSelectionScreen(state) {
    const collegesOptions = ACADEMIC_DATA.colleges.map(c => 
      `<option value="${c.id}" ${c.id === state.collegeId ? 'selected' : ''}>${c.name}</option>`
    ).join('');

    const coursesOptions = ACADEMIC_DATA.courses.map(c => 
      `<option value="${c.id}" ${c.id === state.courseId ? 'selected' : ''}>${c.name}</option>`
    ).join('');

    const branchesOptions = ACADEMIC_DATA.branches.map(b => 
      `<option value="${b.id}" ${b.id === state.branchId ? 'selected' : ''}>${b.name}</option>`
    ).join('');

    const semestersOptions = ACADEMIC_DATA.semesters.map(s => 
      `<option value="${s.id}" ${s.id === Number(state.semesterId) ? 'selected' : ''}>${s.name}</option>`
    ).join('');

    return `
      <section class="selection-container">
        <div class="selection-card">
          <h1>Academic Hub</h1>
          <p class="subtitle">Find your verified academic syllabus in one place.</p>
          <hr />

          <form id="selection-form">
            <div class="form-grid">
              <div class="form-field form-grid-college">
                <label for="select-college">College</label>
                <select id="select-college" name="college">
                  ${collegesOptions}
                </select>
              </div>

              <div class="form-field">
                <label for="select-course">Course</label>
                <select id="select-course" name="course">
                  ${coursesOptions}
                </select>
              </div>

              <div class="form-field">
                <label for="select-branch">Branch</label>
                <select id="select-branch" name="branch">
                  ${branchesOptions}
                </select>
              </div>

              <div class="form-field">
                <label for="select-semester">Semester</label>
                <select id="select-semester" name="semester">
                  ${semestersOptions}
                </select>
              </div>
            </div>

            <button type="submit" class="btn-primary" id="btn-continue">Continue</button>
          </form>
        </div>
      </section>
    `;
  },

  /**
   * SCREEN 2: Subject List Screen (wireframe.pdf Page 1)
   * Displays the list of numbered subjects for the selected semester.
   * Includes Interviewee 1 usability enhancement: Semester quick-switcher.
   */
  renderSubjectListScreen(state) {
    const subjects = getSubjects(state.courseId, state.branchId, state.semesterId);
    const semesterInfo = getSemesterById(state.semesterId);
    const branchInfo = getBranchById(state.branchId);
    const courseInfo = ACADEMIC_DATA.courses.find(c => c.id === state.courseId) || { name: "B.Tech" };

    const subjectRows = subjects.map((sub, idx) => `
      <a href="#/subject/${sub.id}" class="subject-card" data-subject-id="${sub.id}">
        <div class="subject-card-left">
          <span class="subject-number">${idx + 1}</span>
          <span class="subject-name">${sub.name} <span class="subject-code-tag">${sub.code}</span></span>
        </div>
        <span class="subject-chevron">›</span>
      </a>
    `).join('');

    // Quick semester switcher options (Interviewee 1 usability improvement)
    const semesterSwitchOptions = ACADEMIC_DATA.semesters.map(s => 
      `<option value="${s.id}" ${s.id === Number(state.semesterId) ? 'selected' : ''}>${s.name}</option>`
    ).join('');

    return `
      <div>
        <!-- Top Nav Header -->
        <div class="nav-header">
          <a href="#/" class="btn-back">
            <span>←</span> Back
          </a>
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="separator">›</span>
            <span class="current">${semesterInfo.name} Subjects</span>
          </nav>
        </div>

        <!-- Title & Subtitle + Semester Switcher -->
        <div class="subjects-header-row">
          <div>
            <h1 class="screen-title">${semesterInfo.name} Subjects</h1>
            <p class="screen-subtitle">${courseInfo.name} – ${branchInfo.name}</p>
          </div>

          <!-- Usability Improvement: Switch semester without going back to Home -->
          <div class="semester-quick-switch" title="Interviewee 1 feedback: Quick semester switch">
            <label for="quick-sem-select">Semester:</label>
            <select id="quick-sem-select">
              ${semesterSwitchOptions}
            </select>
          </div>
        </div>

        <!-- Subject List Rows -->
        <div class="subject-list">
          ${subjectRows.length > 0 ? subjectRows : '<p style="padding: 24px; text-align: center; color: #666;">No subjects found for this semester.</p>'}
        </div>
      </div>
    `;
  },

  /**
   * SCREEN 3: Subject Details & Verification Screen (wireframe.pdf Page 2)
   * Displays the Faculty-Verified banner, Document Info table, Next step card,
   * Download option (Interviewee 2 feedback), and "What does this status mean?" box.
   */
  renderSubjectDetailsScreen(subject, state) {
    if (!subject) {
      return `
        <div>
          <div class="nav-header">
            <a href="#/subjects" class="btn-back"><span>←</span> Back to Subjects</a>
          </div>
          <p>Subject not found.</p>
        </div>
      `;
    }

    const semesterInfo = getSemesterById(subject.semesterId);
    const branchInfo = getBranchById(subject.branchId);
    const courseInfo = ACADEMIC_DATA.courses.find(c => c.id === subject.courseId) || { name: "B.Tech" };

    return `
      <div>
        <!-- Top Nav Header -->
        <div class="nav-header">
          <a href="#/subjects" class="btn-back">
            <span>←</span> Back to Subjects
          </a>
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="separator">›</span>
            <a href="#/subjects">${semesterInfo.name} Subjects</a>
            <span class="separator">›</span>
            <span class="current">${subject.name}</span>
          </nav>
        </div>

        <!-- Title Area -->
        <h1 class="screen-title">${subject.name}</h1>
        <p class="screen-subtitle">${courseInfo.name} – ${branchInfo.name} · ${semesterInfo.name}</p>

        <!-- Status Banner -->
        <div class="verification-banner">
          <span class="icon-check">✓</span>
          <span>${subject.verification.statusText}</span>
        </div>

        <!-- 2-Column Grid -->
        <div class="details-grid">
          <!-- Left Column: Document Information -->
          <div class="info-card">
            <div class="info-card-header">Document Information</div>
            <table class="info-table">
              <tbody>
                <tr>
                  <td class="label-col">Document</td>
                  <td class="value-col">${subject.documentName}</td>
                </tr>
                <tr>
                  <td class="label-col">Verified by</td>
                  <td class="value-col">${subject.verification.verifiedBy} (${subject.verification.facultyDepartment})</td>
                </tr>
                <tr>
                  <td class="label-col">Academic Year</td>
                  <td class="value-col">${subject.verification.academicYear}</td>
                </tr>
                <tr>
                  <td class="label-col">Last Updated</td>
                  <td class="value-col">${subject.verification.lastUpdated}</td>
                </tr>
                <tr>
                  <td class="label-col">Version</td>
                  <td class="value-col">${subject.verification.version}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Right Column: Next Step & Meaning Cards -->
          <div class="right-cards-col">
            <!-- Next Step Card -->
            <div class="next-step-card">
              <div class="card-label">Next step</div>
              <p class="card-text">Open the faculty-verified syllabus to read all units.</p>
              
              <div class="action-buttons-group">
                <a href="#/subject/${subject.id}/viewer" class="btn-primary" id="btn-view-syllabus">
                  View Syllabus
                </a>
                
                <!-- Usability Improvement: Download button for offline access -->
                <button type="button" class="btn-secondary" id="btn-download-syllabus" data-subject-id="${subject.id}">
                  <span>↓</span> Download Syllabus (PDF)
                </button>
              </div>
            </div>

            <!-- What does this status mean? Card -->
            <div class="meaning-card">
              <h3>What does this status mean?</h3>
              <p><strong>Faculty Verified:</strong> ${subject.statusExplanation.facultyVerified}</p>
              <p><strong>Current Version:</strong> ${subject.statusExplanation.currentVersion}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * SCREEN 4: Syllabus Document Viewer Screen (wireframe.pdf Page 3)
   * Displays the clean "paper sheet" document container with complete unit-wise syllabus breakdown.
   */
  renderSyllabusViewerScreen(subject, state) {
    if (!subject) {
      return `
        <div>
          <div class="nav-header">
            <a href="#/subjects" class="btn-back"><span>←</span> Back to Subject Details</a>
          </div>
          <p>Syllabus not found.</p>
        </div>
      `;
    }

    const semesterInfo = getSemesterById(subject.semesterId);

    const unitsHtml = subject.syllabus.units.map(unit => `
      <div class="unit-block">
        <h3 class="unit-title">Unit ${unit.unitNumber} – ${unit.title}</h3>
        ${unit.description ? `<p class="unit-desc">${unit.description}</p>` : ''}
        <ul class="unit-topics">
          ${unit.topics.map(topic => `<li>${topic}</li>`).join('')}
        </ul>
      </div>
    `).join('');

    return `
      <div>
        <!-- Top Nav Header -->
        <div class="nav-header">
          <a href="#/subject/${subject.id}" class="btn-back">
            <span>←</span> Back to Subject Details
          </a>
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="separator">›</span>
            <a href="#/subjects">${semesterInfo.name} Subjects</a>
            <span class="separator">›</span>
            <a href="#/subject/${subject.id}">${subject.name}</a>
            <span class="separator">›</span>
            <span class="current">Syllabus</span>
          </nav>
        </div>

        <!-- Top Title Bar with Verification Badge and Actions -->
        <div class="viewer-top-bar">
          <div class="viewer-title-row">
            <h1 class="screen-title" style="margin-bottom: 0; font-size: 26px;">${subject.syllabus.title}</h1>
            <span class="viewer-badge">✓ Faculty Verified · Current Version</span>
          </div>

          <div class="viewer-actions">
            <button type="button" class="btn-secondary" id="btn-print-doc" style="width: auto; padding: 6px 14px; font-size: 13px;">
              <span>🖨</span> Print / Save PDF
            </button>
          </div>
        </div>

        <!-- Simulated Paper Document Sheet -->
        <div class="document-sheet-wrapper">
          <article class="document-sheet" id="printable-syllabus">
            <div class="doc-header">
              <h2>${subject.syllabus.title}</h2>
              <div class="doc-meta">
                <span><strong>Course Code:</strong> ${subject.syllabus.courseCode || subject.code}</span>
                <span><strong>Credits:</strong> ${subject.syllabus.credits || '4 Credits'}</span>
                <span><strong>Effective:</strong> ${subject.syllabus.effectiveYear || '2024–2025'}</span>
                <span><strong>Status:</strong> Faculty Verified</span>
              </div>
              <hr class="doc-divider" />
            </div>

            <!-- Units Content -->
            <div class="doc-units">
              ${unitsHtml}
            </div>
          </article>
        </div>
      </div>
    `;
  },

  /**
   * Escapes user-provided strings before rendering into HTML templates.
   */
  escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  /**
   * SCREEN 5 (Phase 1): Login / Sign Up Screen (#/auth)
   * Provides Email/Password Login and Sign Up with Name, College, Role,
   * and dynamic Student ID / Faculty ID collection for test MVP accounts.
   */
  renderAuthScreen(authState, options = {}) {
    const { activeTab = "login", isConfigured = true, colleges = ACADEMIC_DATA.colleges } = options;
    const esc = (v) => this.escapeHtml(v);

    const configNoticeHtml = !isConfigured
      ? `
        <div class="auth-notice-box" role="status">
          <strong>Firebase Setup Needed:</strong> Add your <code>academic-hub-mvp</code> Web App
          credentials (<code>apiKey</code>, <code>messagingSenderId</code>, <code>appId</code>) in
          <code>js/firebase-config.js</code> before testing Sign Up or Login.
        </div>
      `
      : "";

    if (authState?.user) {
      const profile = authState.profile || {};
      const displayName = profile.name || authState.user.displayName || authState.user.email || "User";
      const roleLabel = profile.roleLabel || (profile.role === "teacher" ? "Teacher/Faculty" : "Student/Senior");
      const idLabel = profile.role === "teacher" ? "Faculty ID" : "Student ID";

      return `
        <div>
          <div class="nav-header">
            <a href="#/" class="btn-back">
              <span>←</span> Back to Home
            </a>
            <nav class="breadcrumbs" aria-label="Breadcrumb">
              <a href="#/">Home</a>
              <span class="separator">›</span>
              <span class="current">Account</span>
            </nav>
          </div>

          <section class="auth-container">
            <div class="auth-card">
              <div class="auth-signed-in-badge">✓ Signed In</div>
              <h1>${esc(displayName)}</h1>
              <p class="subtitle">Your test/MVP account session is active across page reloads.</p>

              <div class="info-card auth-profile-summary">
                <div class="info-card-header">Saved Firestore Profile (users/${esc(authState.user.uid)})</div>
                <table class="info-table">
                  <tbody>
                    <tr>
                      <td class="label-col">Name</td>
                      <td class="value-col">${esc(profile.name || "Not saved yet")}</td>
                    </tr>
                    <tr>
                      <td class="label-col">Email</td>
                      <td class="value-col">${esc(profile.email || authState.user.email || "—")}</td>
                    </tr>
                    <tr>
                      <td class="label-col">College</td>
                      <td class="value-col">${esc(profile.collegeName || "—")}</td>
                    </tr>
                    <tr>
                      <td class="label-col">Role</td>
                      <td class="value-col">${esc(roleLabel)}</td>
                    </tr>
                    <tr>
                      <td class="label-col">${esc(idLabel)}</td>
                      <td class="value-col">${esc(profile.academicId || "—")}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="auth-logged-in-actions">
                <a href="#/" class="btn-primary">Continue Browsing</a>
                <button type="button" class="btn-secondary" id="btn-auth-logout">Logout</button>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    const collegesOptions = (colleges && colleges.length ? colleges : ACADEMIC_DATA.colleges)
      .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
      .join("");

    const isLogin = activeTab !== "signup";

    return `
      <div>
        <div class="nav-header">
          <a href="#/" class="btn-back">
            <span>←</span> Back to Home
          </a>
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="separator">›</span>
            <span class="current">Login / Sign Up</span>
          </nav>
        </div>

        <section class="auth-container">
          <div class="auth-card">
            <h1>Academic Hub Account</h1>
            <p class="subtitle">Sign in or create a test account. Public syllabus browsing works without login.</p>

            <div class="auth-mvp-notice">
              <strong>Test / Sample MVP Accounts Only:</strong> Do not enter real passwords or sensitive personal information.
            </div>

            ${configNoticeHtml}

            <div class="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                class="auth-tab ${isLogin ? "active" : ""}"
                data-auth-tab="login"
                role="tab"
                aria-selected="${isLogin}"
              >
                Login
              </button>
              <button
                type="button"
                class="auth-tab ${!isLogin ? "active" : ""}"
                data-auth-tab="signup"
                role="tab"
                aria-selected="${!isLogin}"
              >
                Sign Up
              </button>
            </div>

            <div id="auth-alert" class="auth-alert" hidden aria-live="polite"></div>

            <!-- Login Form -->
            <form id="login-form" class="auth-form" ${isLogin ? "" : "hidden"}>
              <div class="form-field">
                <label for="login-email">Email</label>
                <input
                  type="email"
                  id="login-email"
                  name="email"
                  placeholder="student@example.edu"
                  autocomplete="email"
                  required
                />
              </div>

              <div class="form-field">
                <label for="login-password">Password</label>
                <input
                  type="password"
                  id="login-password"
                  name="password"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  required
                />
              </div>

              <button type="submit" class="btn-primary" id="btn-login-submit">Login</button>
            </form>

            <!-- Sign Up Form -->
            <form id="signup-form" class="auth-form" ${!isLogin ? "" : "hidden"}>
              <div class="form-field">
                <label for="signup-name">Full Name</label>
                <input
                  type="text"
                  id="signup-name"
                  name="name"
                  placeholder="e.g. Aarav Sharma"
                  autocomplete="name"
                  required
                />
              </div>

              <div class="form-field">
                <label for="signup-email">Email (Test/MVP)</label>
                <input
                  type="email"
                  id="signup-email"
                  name="email"
                  placeholder="e.g. aarav.test@example.edu"
                  autocomplete="email"
                  required
                />
              </div>

              <div class="form-field">
                <label for="signup-password">Password</label>
                <input
                  type="password"
                  id="signup-password"
                  name="password"
                  placeholder="At least 6 characters"
                  autocomplete="new-password"
                  minlength="6"
                  required
                />
              </div>

              <div class="form-field">
                <label for="signup-college">College</label>
                <select id="signup-college" name="college" required>
                  ${collegesOptions}
                </select>
              </div>

              <div class="form-field">
                <label for="signup-role">Role</label>
                <select id="signup-role" name="role" required>
                  <option value="student">Student/Senior</option>
                  <option value="teacher">Teacher/Faculty</option>
                </select>
              </div>

              <div class="form-field">
                <label for="signup-academic-id" id="signup-academic-id-label">Student ID (Test/MVP)</label>
                <input
                  type="text"
                  id="signup-academic-id"
                  name="academicId"
                  placeholder="e.g. STU-2026-001"
                  required
                />
              </div>

              <button type="submit" class="btn-primary" id="btn-signup-submit">Create Test Account</button>
            </form>
          </div>
        </section>
      </div>
    `;
  }
};
