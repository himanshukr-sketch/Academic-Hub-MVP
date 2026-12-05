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
          <button type="button" class="btn-secondary btn-inline-action" id="btn-retry-colleges">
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
          <button type="button" class="btn-secondary btn-inline-action" id="btn-empty-clear-search">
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
              <span class="college-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 21h18" />
                  <path d="M5 21V9l7-4 7 4v12" />
                  <path d="M9 21v-6h6v6" />
                  <path d="M9 11h.01" />
                  <path d="M15 11h.01" />
                </svg>
              </span>
              <div class="college-card-text">
                <span class="subject-name">${esc(college.name)}</span>
                ${college.location ? `<span class="college-location-tag">${esc(college.location)}</span>` : ""}
              </div>
            </div>
            <span class="subject-chevron" aria-hidden="true">›</span>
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
          <div class="brand-hero-mark">
            <img src="assets/icons/acadly-logo.svg" alt="" class="hero-logo-icon" width="40" height="40">
            <span class="brand-tagline-pill">Your Campus. Your Academics.</span>
          </div>
          <h1>Acadly</h1>
          <p class="subtitle">Search and select your college to explore shared syllabi, PYQs, notes, and academic resources.</p>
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
                aria-label="Clear college search"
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
   * Renders a consistent role badge distinguishing Teacher/Faculty from Student/Senior.
   */
  renderRoleBadge(role, roleLabel) {
    const isTeacher = role === "teacher";
    const label = roleLabel || (isTeacher ? "Teacher / Faculty" : "Student / Senior");
    const badgeClass = isTeacher ? "role-badge role-badge-teacher" : "role-badge role-badge-student";
    return `<span class="${badgeClass}">${this.escapeHtml(label)}</span>`;
  },

  /**
   * Renders an honest account verification status badge.
   * Defaults to "Unverified" unless set by an authorized verification process.
   */
  renderVerificationStatusBadge(verificationStatus) {
    if (verificationStatus === "verified") {
      return `<span class="verification-status-pill verification-status-verified">✓ Verified</span>`;
    }
    if (verificationStatus === "pending_verification") {
      return `<span class="verification-status-pill verification-status-pending">⏳ Pending Verification</span>`;
    }
    return `<span class="verification-status-pill verification-status-unverified">Unverified</span>`;
  },

  /**
   * Renders the disabled College ID Proof upload section with a transparent privacy notice.
   * Kept disabled in the frontend-only MVP until a secure private backend is available.
   */
  renderDisabledIdProofField(inputId = "signup-id-proof") {
    return `
      <div class="form-field id-proof-disabled-box">
        <label for="${this.escapeHtml(inputId)}">Upload College ID Proof (Optional · Currently Disabled)</label>
        <input
          type="file"
          id="${this.escapeHtml(inputId)}"
          accept=".jpg,.jpeg,.png,.pdf"
          disabled
        />
        <p class="id-proof-note">
          Supported formats: JPG, JPEG, PNG, PDF. Submitted ID proof documents are intended for identity verification only.
          To protect sensitive personal data, private ID proof upload is disabled in this frontend-only MVP until a secure backend verification workflow is added. Account status remains <strong>Unverified</strong>.
        </p>
      </div>
    `;
  },

  /**
   * Filters and renders contributor cards for the College Page (#/college/:collegeId).
   */
  renderCollegeContributorsList({
    contributors = [],
    resourceCountsByUid = {},
    activeRole = "all",
    collegeName = ""
  } = {}) {
    const esc = (v) => this.escapeHtml(v);

    const filtered = contributors
      .filter((person) => activeRole === "all" || person.role === activeRole)
      .sort((a, b) => {
        if (activeRole === "all" && a.role !== b.role) {
          return a.role === "teacher" ? -1 : 1;
        }
        return (a.name || "").localeCompare(b.name || "");
      });

    if (contributors.length === 0) {
      return `
        <div class="college-status-box">
          No contributors are registered for this college yet.
        </div>
      `;
    }

    if (filtered.length === 0) {
      const roleText = activeRole === "teacher" ? "Teacher / Faculty" : "Student / Senior";
      return `
        <div class="college-status-box">
          No <strong>${esc(roleText)}</strong> profiles found for this college yet.
        </div>
      `;
    }

    return filtered
      .map((person) => {
        const uid = person.uid || person.id;
        const personCollege = person.collegeName || collegeName || "College";
        const isTeacher = person.role === "teacher";
        const roleDisplay = isTeacher ? "Teacher / Faculty" : "Student / Senior";
        const shortDetail = String(person.department || person.course || person.branch || "").trim();

        return `
          <article class="contributor-card contributor-profile-card">
            <div class="contributor-main">
              <div class="contributor-card-header">
                <h3 class="contributor-name">${esc(person.name || "Unnamed Contributor")}</h3>
                ${this.renderRoleBadge(person.role, roleDisplay)}
              </div>
              <p class="contributor-college">${esc(personCollege)}</p>
              ${shortDetail ? `<p class="contributor-detail">${esc(shortDetail)}</p>` : ""}
            </div>
            <div class="contributor-card-footer">
              <a href="#/profile/${esc(uid)}" class="btn-view-profile">
                View Profile <span aria-hidden="true">›</span>
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  },

  /**
   * SCREEN 2 (Phase 4): College Page (#/college/:collegeId)
   * Displays the selected college, role filter tabs (All, Teacher / Faculty, Student / Senior),
   * and contributor directory cards loaded from Firestore.
   */
  renderCollegePageScreen({
    college = null,
    collegeId = "",
    contributors = [],
    collegeResources = [],
    resourceCountsByUid = {},
    activeRole = "all",
    isLoading = false,
    error = ""
  } = {}) {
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
          <div class="college-status-box">Loading college directory from Firestore...</div>
        </div>
      `;
    }

    if (error) {
      return `
        <div>
          ${headerNav("College")}
          <div class="college-status-box college-status-error">
            <p>${esc(error)}</p>
            <a href="#/" class="btn-secondary btn-inline-action">Back to Colleges</a>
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
            <a href="#/" class="btn-secondary btn-inline-action">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    const totalCount = contributors.length;
    const teacherCount = contributors.filter((c) => c.role === "teacher").length;
    const studentCount = contributors.filter((c) => c.role === "student").length;

    const tabs = [
      { id: "all", label: `All (${totalCount})` },
      { id: "teacher", label: `Teacher / Faculty (${teacherCount})` },
      { id: "student", label: `Student / Senior (${studentCount})` }
    ];

    const tabsHtml = tabs
      .map(
        (tab) => `
          <button
            type="button"
            class="filter-pill ${activeRole === tab.id ? "active" : ""}"
            data-role-filter="${esc(tab.id)}"
            aria-pressed="${activeRole === tab.id}"
          >
            ${esc(tab.label)}
          </button>
        `
      )
      .join("");

    return `
      <div>
        ${headerNav(college.name)}

        <h1 class="screen-title">${esc(college.name)}</h1>
        <p class="screen-subtitle">${esc(college.location || "Campus")} · Contributors Directory</p>

        <div class="directory-toolbar">
          <h2 class="section-heading">Contributors (${totalCount})</h2>
          <div class="filter-pills" role="group" aria-label="Filter contributors by role">
            ${tabsHtml}
          </div>
        </div>

        <div id="college-contributors-list" class="contributor-grid">
          ${this.renderCollegeContributorsList({
            contributors,
            resourceCountsByUid,
            activeRole,
            collegeName: college.name
          })}
        </div>

        <div class="college-resources-section">
          <h2 class="section-heading">Shared Resources at ${esc(college.name)} (${collegeResources.length})</h2>
          <div id="college-resources-list" class="contributor-list">
            ${this.renderProfileResourcesList({
              resources: collegeResources,
              activeType: "All",
              showContributor: true,
              emptyMessage: "No academic resources have been shared at this college yet."
            })}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Validates that a resource URL uses http:// or https://.
   */
  isValidHttpUrl(value) {
    try {
      const parsed = new URL(String(value || "").trim());
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  },

  /**
   * Formats Firestore Timestamps, serialized timestamps, or Date strings cleanly.
   * Returns "" when unavailable so cards omit missing date metadata gracefully.
   */
  formatResourceDate(value) {
    if (!value) return "";
    let dateObj = null;

    if (typeof value?.toDate === "function") {
      dateObj = value.toDate();
    } else if (typeof value?.seconds === "number") {
      dateObj = new Date(value.seconds * 1000);
    } else if (value instanceof Date || typeof value === "string" || typeof value === "number") {
      dateObj = new Date(value);
    }

    if (!dateObj || Number.isNaN(dateObj.getTime())) return "";
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  },

  /**
   * Filters and renders academic resources (shared by Profile Page and College Page).
   */
  renderProfileResourcesList({
    resources = [],
    activeType = "All",
    showContributor = false,
    emptyMessage = "No academic resources have been shared by this contributor yet."
  } = {}) {
    const esc = (v) => this.escapeHtml(v);

    const filtered = resources.filter(
      (res) => activeType === "All" || (res.type || "Other") === activeType
    );

    const emptyIcon = `
      <span class="empty-state-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="9" y1="13" x2="15" y2="13" />
          <line x1="9" y1="17" x2="13" y2="17" />
        </svg>
      </span>
    `;

    if (resources.length === 0) {
      return `
        <div class="college-status-box resource-empty-state">
          ${emptyIcon}
          <p class="empty-state-title">${esc(emptyMessage)}</p>
          <p class="empty-state-hint">Published study materials such as syllabi, PYQs, and notes will appear here.</p>
        </div>
      `;
    }

    if (filtered.length === 0) {
      return `
        <div class="college-status-box resource-empty-state">
          ${emptyIcon}
          <p class="empty-state-title">No <strong>${esc(activeType)}</strong> resources found.</p>
          <p class="empty-state-hint">Select another category filter above to view available resources.</p>
        </div>
      `;
    }

    return filtered
      .map((res) => {
        const typeLabel = res.type || "Other";
        const resourceId = res.id || "";
        const titleText = res.title || "Untitled Resource";
        const actionLabel = res.legacySubjectId ? "View Syllabus" : "View Resource";
        const hasExternalFile = Boolean(res.fileUrl && this.isValidHttpUrl(res.fileUrl));
        const downloadUrl = hasExternalFile ? this.getResourceDownloadUrl(res.fileUrl) : "";
        const formattedDate = this.formatResourceDate(res.createdAt);

        const metaItems = [];
        if (res.subject) {
          metaItems.push(`<span class="resource-meta-item">${esc(res.subject)}</span>`);
        }
        if (res.semester) {
          metaItems.push(`<span class="resource-meta-item">Sem ${esc(res.semester)}</span>`);
        }
        if (showContributor && res.uploadedByName) {
          const uploaderHtml = res.uploadedByUid
            ? `<a href="#/profile/${esc(res.uploadedByUid)}" class="inline-profile-link">${esc(res.uploadedByName)}</a>`
            : esc(res.uploadedByName);
          metaItems.push(`<span class="resource-meta-item">By ${uploaderHtml}</span>`);
        }
        if (formattedDate) {
          metaItems.push(`<span class="resource-meta-item resource-meta-date">${esc(formattedDate)}</span>`);
        }

        const metaRowHtml = metaItems.length
          ? `<div class="resource-meta-row">${metaItems.join('<span class="resource-meta-dot" aria-hidden="true">·</span>')}</div>`
          : "";

        const viewActionHtml = resourceId
          ? `<a href="#/resource/${esc(resourceId)}" class="btn-view-profile">${actionLabel} <span aria-hidden="true">›</span></a>`
          : "";

        const downloadActionHtml =
          hasExternalFile && downloadUrl
            ? `<a
                href="${esc(downloadUrl)}"
                download="${esc(res.fileName || "academic-resource")}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-resource-download"
                aria-label="Download ${esc(titleText)}"
              ><span aria-hidden="true">↓</span> Download</a>`
            : "";

        const actionsHtml =
          viewActionHtml || downloadActionHtml
            ? `<div class="resource-card-actions">${downloadActionHtml}${viewActionHtml}</div>`
            : "";

        return `
          <article class="contributor-card resource-card">
            <div class="resource-card-body">
              <div class="resource-card-top">
                <h3 class="resource-title">
                  ${
                    resourceId
                      ? `<a href="#/resource/${esc(resourceId)}" class="resource-title-link">${esc(titleText)}</a>`
                      : esc(titleText)
                  }
                </h3>
                <span class="resource-type-tag">${esc(typeLabel)}</span>
              </div>
              ${metaRowHtml}
              ${res.description ? `<p class="resource-desc">${esc(res.description)}</p>` : ""}
            </div>
            ${actionsHtml}
          </article>
        `;
      })
      .join("");
  },

  /**
   * SCREEN 3 (Phase 4): Contributor Profile Page (#/profile/:userId)
   * Displays Name, Role, College, Academic ID, and resources shared by that user.
   */
  renderProfileScreen({
    profile = null,
    userId = "",
    resources = [],
    activeType = "All",
    isOwnProfile = false,
    authUser = null,
    colleges = ACADEMIC_DATA.colleges,
    isLoading = false,
    error = ""
  } = {}) {
    const esc = (v) => this.escapeHtml(v);

    const backHref = profile?.collegeId ? `#/college/${esc(profile.collegeId)}` : "#/";
    const backLabel = profile?.collegeId ? "Back to College" : "Back to Colleges";

    const headerNav = (crumbLabel) => `
      <div class="nav-header">
        <a href="${backHref}" class="btn-back">
          <span>←</span> ${backLabel}
        </a>
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          ${profile?.collegeId ? `<span class="separator">›</span><a href="#/college/${esc(profile.collegeId)}">${esc(profile.collegeName || "College")}</a>` : ""}
          <span class="separator">›</span>
          <span class="current">${esc(crumbLabel)}</span>
        </nav>
      </div>
    `;

    if (isLoading) {
      return `
        <div>
          ${headerNav("Loading...")}
          <div class="college-status-box">Loading contributor profile from Firestore...</div>
        </div>
      `;
    }

    if (error) {
      return `
        <div>
          ${headerNav("Profile")}
          <div class="college-status-box college-status-error">
            <p>${esc(error)}</p>
            <a href="#/" class="btn-secondary btn-inline-action">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    if (!profile) {
      if (isOwnProfile && authUser) {
        const collegesOptions = (colleges && colleges.length ? colleges : ACADEMIC_DATA.colleges)
          .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
          .join("");

        return `
          <div>
            ${headerNav("Complete Your Profile")}
            <section class="auth-container">
              <div class="auth-card">
                <div class="auth-signed-in-badge">Account Signed In · Profile Setup Needed</div>
                <h1>Complete Your Profile</h1>
                <p class="subtitle">
                  Your login account is active, but your Firestore profile record has not been saved yet.
                  Fill in your academic details below to activate your public profile and resource publishing.
                </p>

                <div id="repair-profile-alert" class="auth-alert" hidden aria-live="polite"></div>

                <form id="repair-profile-form" class="auth-form">
                  <div class="form-field">
                    <label for="repair-name">Full Name *</label>
                    <input
                      type="text"
                      id="repair-name"
                      name="name"
                      value="${esc(authUser.displayName || "")}"
                      placeholder="e.g. Aarav Sharma"
                      required
                    />
                  </div>

                  <div class="form-field">
                    <label for="repair-email">Account Email</label>
                    <input
                      type="email"
                      id="repair-email"
                      value="${esc(authUser.email || "")}"
                      disabled
                    />
                  </div>

                  <div class="form-field">
                    <label for="repair-college">College *</label>
                    <select id="repair-college" name="college" required>
                      ${collegesOptions}
                    </select>
                  </div>

                  <div class="form-field">
                    <label for="repair-role">Role *</label>
                    <select id="repair-role" name="role" required>
                      <option value="student">Student/Senior</option>
                      <option value="teacher">Teacher/Faculty</option>
                    </select>
                  </div>

                  <div class="form-field">
                    <label for="repair-academic-id" id="repair-academic-id-label">Student ID / Roll Number *</label>
                    <input
                      type="text"
                      id="repair-academic-id"
                      name="academicId"
                      placeholder="e.g. 2602031, 2026CSE031, BTECH/26/104"
                      required
                    />
                  </div>

                  ${this.renderDisabledIdProofField("repair-id-proof")}

                  <button type="submit" class="btn-primary" id="btn-repair-profile-submit">
                    Save & Complete Profile
                  </button>
                </form>
              </div>
            </section>
          </div>
        `;
      }

      return `
        <div>
          ${headerNav("Not Found")}
          <div class="college-status-box">
            <p>Profile "<strong>${esc(userId)}</strong>" was not found.</p>
            <a href="#/" class="btn-secondary btn-inline-action">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    const isTeacher = profile.role === "teacher";
    const roleDisplay = isTeacher ? "Teacher / Faculty" : "Student / Senior";
    const idLabel = isTeacher ? "Faculty ID / Employee ID" : "Student ID / Roll Number";

    const resourceTypes = ["All", "Syllabus", "PYQ", "Notes", "Assignment", "Other"];
    const typePillsHtml = resourceTypes
      .map((typeName) => {
        const count =
          typeName === "All"
            ? resources.length
            : resources.filter((r) => (r.type || "Other") === typeName).length;
        return `
          <button
            type="button"
            class="filter-pill ${activeType === typeName ? "active" : ""}"
            data-resource-type="${esc(typeName)}"
            aria-pressed="${activeType === typeName}"
          >
            ${esc(typeName)} (${count})
          </button>
        `;
      })
      .join("");

    return `
      <div>
        ${headerNav(profile.name || "Profile")}

        <div class="info-card profile-header-card">
          <div class="profile-header-top">
            <div>
              <div class="contributor-name-row">
                <h1 class="screen-title" style="margin-bottom: 0;">${esc(profile.name || "Contributor")}</h1>
                ${this.renderRoleBadge(profile.role, roleDisplay)}
              </div>
              <p class="profile-college-line">
                ${profile.collegeId
                  ? `<a href="#/college/${esc(profile.collegeId)}">${esc(profile.collegeName || profile.collegeId)}</a>`
                  : esc(profile.collegeName || "College")}
              </p>
            </div>
            <div class="profile-actions-col">
              <div class="profile-stat-pill">
                <strong>${resources.length}</strong> ${resources.length === 1 ? "Resource" : "Resources"} Shared
              </div>
              ${isOwnProfile ? `<a href="#/add-resource" class="btn-add-resource" id="btn-add-resource">+ Add Resource</a>` : ""}
            </div>
          </div>

          <table class="info-table">
            <tbody>
              <tr>
                <th scope="row" class="label-col">Role</th>
                <td class="value-col">${esc(roleDisplay)}</td>
              </tr>
              <tr>
                <th scope="row" class="label-col">College</th>
                <td class="value-col">${esc(profile.collegeName || "—")}</td>
              </tr>
              ${
                profile.department || profile.course || profile.branch
                  ? `<tr>
                      <th scope="row" class="label-col">${isTeacher ? "Department" : "Course / Branch"}</th>
                      <td class="value-col">${esc(profile.department || profile.course || profile.branch)}</td>
                    </tr>`
                  : ""
              }
              <tr>
                <th scope="row" class="label-col">${esc(idLabel)}</th>
                <td class="value-col">${esc(profile.academicId || "—")}</td>
              </tr>
              <tr>
                <th scope="row" class="label-col">Verification Status</th>
                <td class="value-col">${this.renderVerificationStatusBadge(profile.verificationStatus)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="profile-resources-section">
          <div class="section-heading-row">
            <h2 class="section-heading" style="margin-bottom: 0;">Shared Academic Resources</h2>
          </div>
          <div class="directory-toolbar">
            <div class="filter-pills" role="group" aria-label="Filter resources by type">
              ${typePillsHtml}
            </div>
          </div>

          <div id="profile-resources-list" class="contributor-list">
            ${this.renderProfileResourcesList({ resources, activeType })}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * SCREEN 4 (Stage 2A): Add / Publish Resource Screen (#/add-resource)
   * Protected for signed-in users. Uploads PDF/JPG/PNG to Cloudinary (unsigned preset)
   * and saves resource metadata to Firestore.
   */
  renderAddResourceScreen({
    authState = {},
    isAuthLoading = false,
    isCloudinaryConfigured = true
  } = {}) {
    const esc = (v) => this.escapeHtml(v);
    const user = authState?.user || null;
    const profile = authState?.profile || null;
    const backHref = user ? `#/profile/${esc(user.uid)}` : "#/";
    const backLabel = user ? "Back to My Profile" : "Back to Colleges";

    const headerNav = `
      <div class="nav-header">
        <a href="${backHref}" class="btn-back">
          <span>←</span> ${backLabel}
        </a>
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          ${user ? `<span class="separator">›</span><a href="#/profile/${esc(user.uid)}">My Profile</a>` : ""}
          <span class="separator">›</span>
          <span class="current">Add Resource</span>
        </nav>
      </div>
    `;

    if (isAuthLoading) {
      return `
        <div>
          ${headerNav}
          <div class="college-status-box">Checking your account session...</div>
        </div>
      `;
    }

    if (!user) {
      return `
        <div>
          ${headerNav}
          <section class="auth-container">
            <div class="auth-card">
              <h1>Sign In Required</h1>
              <p class="subtitle">
                Only signed-in Teacher / Faculty and Student / Senior accounts can publish academic resources.
                Public visitors can continue browsing colleges and resources without signing in.
              </p>
              <div class="auth-logged-in-actions">
                <a href="#/auth" class="btn-primary">Login / Sign Up</a>
                <a href="#/" class="btn-secondary">Back to Colleges</a>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    const contributorName = profile?.name || user.displayName || user.email || "Contributor";
    const roleDisplay = profile?.role === "teacher" ? "Teacher / Faculty" : "Student / Senior";
    const collegeName = profile?.collegeName || "College not set";

    const cloudinaryNoticeHtml = !isCloudinaryConfigured
      ? `
        <div class="auth-notice-box" role="status">
          <strong>Cloudinary Setup Needed:</strong> Add your public <code>cloudName</code> and
          unsigned <code>uploadPreset</code> in <code>js/cloudinary.js</code> before uploading files.
        </div>
      `
      : "";

    return `
      <div>
        ${headerNav}

        <section class="auth-container">
          <div class="auth-card add-resource-card">
            <h1>Add Academic Resource</h1>
            <p class="subtitle">Upload a public Syllabus, PYQ, Notes, Assignment, or study document (PDF or image).</p>

            <div class="add-resource-meta">
              <div><strong>Publishing as:</strong> ${esc(contributorName)} (${esc(roleDisplay)})</div>
              <div><strong>College:</strong> ${esc(collegeName)}</div>
            </div>

            ${cloudinaryNoticeHtml}

            <div id="add-resource-alert" class="auth-alert" hidden aria-live="polite"></div>

            <form id="add-resource-form" class="auth-form" novalidate>
              <div class="form-field">
                <label for="resource-type">Resource Type *</label>
                <select id="resource-type" name="type" required>
                  <option value="">Select resource type...</option>
                  <option value="Syllabus">Syllabus</option>
                  <option value="PYQ">PYQ (Previous Year Question)</option>
                  <option value="Notes">Notes</option>
                  <option value="Assignment">Assignment</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div class="form-field">
                <label for="resource-title">Title *</label>
                <input
                  type="text"
                  id="resource-title"
                  name="title"
                  placeholder="e.g. Data Structures Unit 1–3 Lecture Notes"
                  required
                />
              </div>

              <div class="form-field">
                <label for="resource-subject">Subject *</label>
                <input
                  type="text"
                  id="resource-subject"
                  name="subject"
                  placeholder="e.g. Data Structures (CS101)"
                  required
                />
              </div>

              <div class="form-field">
                <label for="resource-description">Description *</label>
                <textarea
                  id="resource-description"
                  name="description"
                  rows="3"
                  placeholder="Briefly describe what this resource covers..."
                  required
                ></textarea>
              </div>

              <div class="form-field">
                <label for="resource-file">Upload Resource File *</label>
                <div class="file-picker-box">
                  <input
                    type="file"
                    id="resource-file"
                    name="resourceFile"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    required
                  />
                  <p class="file-picker-hint">
                    Supported formats: <strong>PDF, JPG, JPEG, PNG</strong> · Max file size: <strong>10 MB</strong>.
                    Uploaded files are publicly readable academic resources.
                  </p>
                </div>

                <div id="selected-file-info" class="selected-file-card" hidden>
                  <div class="selected-file-meta">
                    <span class="selected-file-name" id="selected-file-name"></span>
                    <span class="selected-file-size" id="selected-file-size"></span>
                  </div>
                  <button type="button" class="btn-clear-file" id="btn-clear-selected-file" aria-label="Remove selected file">Remove</button>
                </div>
              </div>

              <div id="upload-progress-container" class="upload-progress-wrap" hidden>
                <div class="upload-progress-header">
                  <span id="upload-progress-label">Uploading file to Cloudinary...</span>
                  <span id="upload-progress-percent">0%</span>
                </div>
                <div class="upload-progress-track">
                  <div class="upload-progress-fill" id="upload-progress-bar" style="width: 0%;"></div>
                </div>
              </div>

              <div class="add-resource-actions">
                <button type="submit" class="btn-primary" id="btn-publish-resource">Upload & Publish Resource</button>
                <a href="#/profile/${esc(user.uid)}" class="btn-secondary" id="btn-cancel-resource">Cancel</a>
              </div>
            </form>
          </div>
        </section>
      </div>
    `;
  },

  /**
   * Renders unit-wise syllabus blocks cleanly (shared by Resource Viewer and Legacy Syllabus Viewer).
   */
  renderSyllabusUnitsHtml(units = []) {
    const esc = (v) => this.escapeHtml(v);
    return units
      .map(
        (unit) => `
          <div class="unit-block">
            <h3 class="unit-title">Unit ${esc(unit.unitNumber)} – ${esc(unit.title)}</h3>
            ${unit.description ? `<p class="unit-desc">${esc(unit.description)}</p>` : ""}
            <ul class="unit-topics">
              ${(unit.topics || []).map((topic) => `<li>${esc(topic)}</li>`).join("")}
            </ul>
          </div>
        `
      )
      .join("");
  },

  /**
   * Detects whether a validated http(s) resource URL is a PDF, an image, or a general external link.
   */
  getResourceMediaType(resource) {
    const fileType = String(resource?.fileType || "").toLowerCase();
    if (fileType === "application/pdf") return "pdf";
    if (fileType === "image/jpeg" || fileType === "image/jpg" || fileType === "image/png") {
      return "image";
    }

    try {
      const parsed = new URL(String(resource?.fileUrl || "").trim());
      const pathname = parsed.pathname.toLowerCase();
      if (pathname.endsWith(".pdf")) return "pdf";
      if (pathname.endsWith(".jpg") || pathname.endsWith(".jpeg") || pathname.endsWith(".png")) {
        return "image";
      }
    } catch {
      return "external";
    }

    return "external";
  },

  /**
   * Builds a safe download URL (adding Cloudinary fl_attachment when applicable).
   */
  getResourceDownloadUrl(fileUrl) {
    try {
      const parsed = new URL(String(fileUrl || "").trim());
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      if (
        parsed.hostname === "res.cloudinary.com" &&
        parsed.pathname.includes("/upload/") &&
        !parsed.pathname.includes("/upload/fl_attachment")
      ) {
        parsed.pathname = parsed.pathname.replace("/upload/", "/upload/fl_attachment/");
        return parsed.toString();
      }
      return parsed.toString();
    } catch {
      return "";
    }
  },

  /**
   * Formats byte counts into a readable size string for Resource Details.
   */
  formatResourceFileSize(bytes) {
    const num = Number(bytes || 0);
    if (!num || num <= 0) return "";
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  },

  /**
   * SCREEN 5 (Stage 2B): Resource Detail & Viewer Screen (#/resource/:resourceId)
   * Supports inline PDF previews (with mobile fallback), JPG/PNG image previews,
   * Open/Download actions, legacy external URLs, and all 9 seeded syllabi.
   */
  renderResourceDetailScreen({
    resource = null,
    resourceId = "",
    legacySubject = null,
    isLoading = false,
    error = ""
  } = {}) {
    const esc = (v) => this.escapeHtml(v);

    const backHref = resource?.uploadedByUid
      ? `#/profile/${esc(resource.uploadedByUid)}`
      : resource?.collegeId
        ? `#/college/${esc(resource.collegeId)}`
        : "#/";
    const backLabel = resource?.uploadedByUid
      ? "Back to Profile"
      : resource?.collegeId
        ? "Back to College"
        : "Back to Colleges";

    const headerNav = (crumbLabel) => `
      <div class="nav-header">
        <a href="${backHref}" class="btn-back">
          <span>←</span> ${backLabel}
        </a>
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          ${
            resource?.collegeId
              ? `<span class="separator">›</span><a href="#/college/${esc(resource.collegeId)}">${esc(resource.collegeName || "College")}</a>`
              : ""
          }
          ${
            resource?.uploadedByUid
              ? `<span class="separator">›</span><a href="#/profile/${esc(resource.uploadedByUid)}">${esc(resource.uploadedByName || "Contributor")}</a>`
              : ""
          }
          <span class="separator">›</span>
          <span class="current">${esc(crumbLabel)}</span>
        </nav>
      </div>
    `;

    if (isLoading) {
      return `
        <div>
          ${headerNav("Loading...")}
          <div class="college-status-box">Loading resource details from Firestore...</div>
        </div>
      `;
    }

    if (error) {
      return `
        <div>
          ${headerNav("Resource")}
          <div class="college-status-box college-status-error">
            <p>${esc(error)}</p>
            <a href="#/" class="btn-secondary btn-inline-action">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    if (!resource) {
      return `
        <div>
          ${headerNav("Unavailable")}
          <div class="college-status-box">
            <p>Resource "<strong>${esc(resourceId)}</strong>" was not found or is not publicly available.</p>
            <a href="#/" class="btn-secondary btn-inline-action">Back to Colleges</a>
          </div>
        </div>
      `;
    }

    const isTeacher = resource.uploadedByRole === "teacher";
    const roleDisplay = isTeacher ? "Teacher / Faculty" : "Student / Senior";
    const bannerClass = isTeacher ? "verification-banner" : "verification-banner student-contributor-banner";
    const bannerIcon = isTeacher ? "✓" : "★";
    const bannerText = isTeacher
      ? `Shared by Teacher / Faculty · ${resource.uploadedByName || "Faculty"}`
      : `Shared by Student / Senior · ${resource.uploadedByName || "Student/Senior"}`;

    const hasSafeExternalUrl = Boolean(resource.fileUrl && this.isValidHttpUrl(resource.fileUrl));
    const mediaType = hasSafeExternalUrl ? this.getResourceMediaType(resource) : null;
    const downloadUrl = hasSafeExternalUrl ? this.getResourceDownloadUrl(resource.fileUrl) : "";
    const units =
      Array.isArray(resource.syllabusUnits) && resource.syllabusUnits.length > 0
        ? resource.syllabusUnits
        : legacySubject?.syllabus?.units || [];
    const hasSeededSyllabus = units.length > 0 || Boolean(legacySubject);

    let urlDisplayHtml = `<span class="resource-unavailable-inline">Unavailable / Not provided</span>`;
    if (hasSafeExternalUrl) {
      urlDisplayHtml = `<code class="resource-url-text">${esc(resource.fileUrl)}</code>`;
    } else if (hasSeededSyllabus && resource.fileUrl) {
      urlDisplayHtml = `<code class="resource-url-text">${esc(resource.fileName || resource.fileUrl)}</code>`;
    } else if (hasSeededSyllabus) {
      urlDisplayHtml = `<span>Included inline below (Unit-wise Syllabus)</span>`;
    }

    let actionCardContent = "";
    if (hasSafeExternalUrl && mediaType === "pdf") {
      actionCardContent = `
        <p class="card-text">View the PDF preview below, open it in a new browser tab, or download a copy.</p>
        <div class="action-buttons-group">
          <a
            href="${esc(resource.fileUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary"
            id="btn-open-pdf"
          >
            Open PDF <span>↗</span>
          </a>
          <a
            href="${esc(downloadUrl || resource.fileUrl)}"
            download="${esc(resource.fileName || "academic-resource.pdf")}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
            id="btn-download-pdf"
          >
            <span>↓</span> Download PDF
          </a>
        </div>
      `;
    } else if (hasSafeExternalUrl && mediaType === "image") {
      actionCardContent = `
        <p class="card-text">View the uploaded image preview below, open full size, or download a copy.</p>
        <div class="action-buttons-group">
          <a
            href="${esc(resource.fileUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary"
            id="btn-open-image"
          >
            Open Image <span>↗</span>
          </a>
          <a
            href="${esc(downloadUrl || resource.fileUrl)}"
            download="${esc(resource.fileName || "academic-resource-image")}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
            id="btn-download-image"
          >
            <span>↓</span> Download Image
          </a>
        </div>
      `;
    } else if (hasSafeExternalUrl) {
      actionCardContent = `
        <p class="card-text">Open the published document or resource link safely in a new browser tab.</p>
        <div class="action-buttons-group">
          <a
            href="${esc(resource.fileUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-primary"
            id="btn-open-external-resource"
          >
            Open Resource <span>↗</span>
          </a>
        </div>
      `;
    } else if (hasSeededSyllabus) {
      actionCardContent = `
        <p class="card-text">Read the unit-wise syllabus below or open the dedicated syllabus viewer.</p>
        <div class="action-buttons-group">
          ${
            legacySubject
              ? `<a href="#/subject/${esc(legacySubject.id)}/viewer" class="btn-primary" id="btn-open-legacy-viewer">Open Document</a>`
              : ""
          }
          ${
            legacySubject
              ? `<button type="button" class="btn-secondary" id="btn-resource-download-syllabus"><span>↓</span> Download Syllabus</button>`
              : ""
          }
          <button type="button" class="btn-secondary" id="btn-resource-print-syllabus"><span>🖨</span> Print / Save PDF</button>
        </div>
      `;
    } else {
      actionCardContent = `
        <div class="resource-unavailable-box">
          <strong>Resource link unavailable:</strong> This resource does not have a valid
          <code>http://</code> or <code>https://</code> document URL attached.
        </div>
      `;
    }

    let mediaPreviewHtml = "";
    if (hasSafeExternalUrl && mediaType === "pdf") {
      mediaPreviewHtml = `
        <div class="resource-preview-section" id="resource-pdf-preview-section">
          <div class="resource-preview-card">
            <div class="resource-preview-header">
              <h2 class="section-heading" style="margin-bottom: 0;">PDF Document Preview</h2>
              <a
                href="${esc(resource.fileUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-profile-link preview-open-link"
              >
                Open in New Tab ↗
              </a>
            </div>
            <iframe
              src="${esc(resource.fileUrl)}"
              title="${esc(resource.title || "PDF Document Preview")}"
              class="resource-pdf-frame"
              id="resource-pdf-frame"
              loading="lazy"
            ></iframe>
            <div class="pdf-fallback-note" id="pdf-mobile-fallback">
              <strong>Mobile or blank preview?</strong> Some mobile browsers or third-party PDF settings block embedded PDFs.
              Use <a href="${esc(resource.fileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-profile-link">Open PDF ↗</a>
              or <a href="${esc(downloadUrl || resource.fileUrl)}" download="${esc(resource.fileName || "academic-resource.pdf")}" target="_blank" rel="noopener noreferrer" class="inline-profile-link">Download PDF</a> directly.
            </div>
          </div>
        </div>
      `;
    } else if (hasSafeExternalUrl && mediaType === "image") {
      mediaPreviewHtml = `
        <div class="resource-preview-section" id="resource-image-preview-section">
          <div class="resource-preview-card">
            <div class="resource-preview-header">
              <h2 class="section-heading" style="margin-bottom: 0;">Image Preview</h2>
              <a
                href="${esc(resource.fileUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-profile-link preview-open-link"
              >
                Open Full Size ↗
              </a>
            </div>
            <div class="resource-image-frame">
              <img
                src="${esc(resource.fileUrl)}"
                alt="${esc(resource.title || "Academic resource image preview")}"
                class="resource-image-preview"
                id="resource-image-preview"
                loading="lazy"
              />
            </div>
            <div class="resource-unavailable-box" id="resource-media-error" hidden>
              <strong>Preview unavailable:</strong> The image could not be loaded inline.
              Try <a href="${esc(resource.fileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-profile-link">Open Image ↗</a> instead.
            </div>
          </div>
        </div>
      `;
    }

    const formattedFileSize = this.formatResourceFileSize(resource.fileSize);

    const inlineSyllabusHtml =
      units.length > 0
        ? `
          <div class="resource-inline-sheet-section">
            <div class="viewer-top-bar">
              <div class="viewer-title-row">
                <h2 class="section-heading" style="margin-bottom: 0;">Syllabus Document Preview</h2>
                <span class="viewer-badge">✓ Faculty Verified · Current Version</span>
              </div>
            </div>
            <div class="document-sheet-wrapper">
              <article class="document-sheet" id="printable-syllabus">
                <div class="doc-header">
                  <h2>${esc(resource.title)}</h2>
                  <div class="doc-meta">
                    ${resource.subject ? `<span><strong>Subject:</strong> ${esc(resource.subject)}</span>` : ""}
                    ${legacySubject?.syllabus?.credits ? `<span><strong>Credits:</strong> ${esc(legacySubject.syllabus.credits)}</span>` : ""}
                    ${legacySubject?.syllabus?.effectiveYear ? `<span><strong>Effective:</strong> ${esc(legacySubject.syllabus.effectiveYear)}</span>` : ""}
                  </div>
                  <hr class="doc-divider" />
                </div>
                <div class="doc-units">
                  ${this.renderSyllabusUnitsHtml(units)}
                </div>
              </article>
            </div>
          </div>
        `
        : "";

    return `
      <div>
        ${headerNav(resource.title || "Resource")}

        <div class="resource-detail-header">
          <div class="contributor-name-row">
            <span class="resource-type-tag">${esc(resource.type || "Other")}</span>
            <h1 class="screen-title" style="margin-bottom: 0;">${esc(resource.title || "Untitled Resource")}</h1>
          </div>
          <p class="screen-subtitle" style="margin-top: 6px;">
            ${esc(resource.subject || "Academic Resource")} · ${esc(resource.collegeName || "Acadly")}
          </p>
        </div>

        <div class="${bannerClass}">
          <span class="icon-check">${bannerIcon}</span>
          <span>${esc(bannerText)}</span>
        </div>

        <div class="details-grid">
          <div class="info-card">
            <div class="info-card-header">Resource Details</div>
            <table class="info-table">
              <tbody>
                <tr>
                  <th scope="row" class="label-col">Title</th>
                  <td class="value-col">${esc(resource.title || "—")}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Resource Type</th>
                  <td class="value-col">${esc(resource.type || "Other")}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Subject</th>
                  <td class="value-col">${esc(resource.subject || "—")}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Description</th>
                  <td class="value-col">${esc(resource.description || "No description provided.")}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Contributor Name</th>
                  <td class="value-col">
                    ${
                      resource.uploadedByUid
                        ? `<a href="#/profile/${esc(resource.uploadedByUid)}" class="inline-profile-link">${esc(resource.uploadedByName || resource.uploadedByUid)}</a>`
                        : esc(resource.uploadedByName || "—")
                    }
                  </td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Contributor Role</th>
                  <td class="value-col">${this.renderRoleBadge(resource.uploadedByRole, roleDisplay)}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">College</th>
                  <td class="value-col">
                    ${
                      resource.collegeId
                        ? `<a href="#/college/${esc(resource.collegeId)}" class="inline-profile-link">${esc(resource.collegeName || resource.collegeId)}</a>`
                        : esc(resource.collegeName || "—")
                    }
                  </td>
                </tr>
                ${
                  resource.fileName
                    ? `<tr><th scope="row" class="label-col">File Name</th><td class="value-col">${esc(resource.fileName)}</td></tr>`
                    : ""
                }
                ${
                  formattedFileSize
                    ? `<tr><th scope="row" class="label-col">File Size</th><td class="value-col">${esc(formattedFileSize)}</td></tr>`
                    : ""
                }
                <tr>
                  <th scope="row" class="label-col">Resource URL</th>
                  <td class="value-col">${urlDisplayHtml}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="right-cards-col">
            <div class="next-step-card">
              <div class="card-label">Access Resource</div>
              ${actionCardContent}
            </div>
          </div>
        </div>

        ${mediaPreviewHtml}
        ${inlineSyllabusHtml}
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
          <div class="brand-hero-mark">
            <img src="assets/icons/acadly-logo.svg" alt="" class="hero-logo-icon" width="40" height="40">
            <span class="brand-tagline-pill">Your Campus. Your Academics.</span>
          </div>
          <h1>Acadly</h1>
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
          ${subjectRows.length > 0 ? subjectRows : '<div class="college-status-box">No subjects found for this semester.</div>'}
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
          <div class="college-status-box">
            <p>Subject not found.</p>
            <a href="#/subjects" class="btn-secondary btn-inline-action">Back to Subjects</a>
          </div>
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
                  <th scope="row" class="label-col">Document</th>
                  <td class="value-col">${subject.documentName}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Verified by</th>
                  <td class="value-col">${subject.verification.verifiedBy} (${subject.verification.facultyDepartment})</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Academic Year</th>
                  <td class="value-col">${subject.verification.academicYear}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Last Updated</th>
                  <td class="value-col">${subject.verification.lastUpdated}</td>
                </tr>
                <tr>
                  <th scope="row" class="label-col">Version</th>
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
              <h2>What does this status mean?</h2>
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
          <div class="college-status-box">
            <p>Syllabus not found.</p>
            <a href="#/subjects" class="btn-secondary btn-inline-action">Back to Subjects</a>
          </div>
        </div>
      `;
    }

    const semesterInfo = getSemesterById(subject.semesterId);
    const unitsHtml = this.renderSyllabusUnitsHtml(subject.syllabus.units);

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
            <button type="button" class="btn-secondary btn-viewer-action" id="btn-print-doc">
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
      const profile = authState.profile || null;
      const displayName = profile?.name || authState.user.displayName || authState.user.email || "User";
      const roleLabel =
        profile?.roleLabel || (profile?.role === "teacher" ? "Teacher/Faculty" : "Student/Senior");
      const idLabel = profile?.role === "teacher" ? "Faculty ID / Employee ID" : "Student ID / Roll Number";
      const uid = esc(authState.user.uid);

      const missingProfileNotice = !profile
        ? `
          <div class="auth-notice-box" role="status">
            <strong>Profile Setup Incomplete:</strong> Your Firestore profile document was not found yet.
            Click <strong>Complete My Profile</strong> to finish setting up your college, role, and ID.
          </div>
        `
        : "";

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

              ${missingProfileNotice}

              <div class="info-card auth-profile-summary">
                <div class="info-card-header">Saved Firestore Profile (users/${uid})</div>
                <table class="info-table">
                  <tbody>
                    <tr>
                      <th scope="row" class="label-col">Name</th>
                      <td class="value-col">${esc(profile?.name || "Not saved yet")}</td>
                    </tr>
                    <tr>
                      <th scope="row" class="label-col">Email</th>
                      <td class="value-col">${esc(profile?.email || authState.user.email || "—")}</td>
                    </tr>
                    <tr>
                      <th scope="row" class="label-col">College</th>
                      <td class="value-col">${esc(profile?.collegeName || "—")}</td>
                    </tr>
                    <tr>
                      <th scope="row" class="label-col">Role</th>
                      <td class="value-col">${profile ? esc(roleLabel) : "—"}</td>
                    </tr>
                    <tr>
                      <th scope="row" class="label-col">${esc(idLabel)}</th>
                      <td class="value-col">${esc(profile?.academicId || "—")}</td>
                    </tr>
                    <tr>
                      <th scope="row" class="label-col">Verification Status</th>
                      <td class="value-col">${this.renderVerificationStatusBadge(profile?.verificationStatus)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="auth-logged-in-actions">
                <a href="#/profile/${uid}" class="btn-primary">${profile ? "My Profile" : "Complete My Profile"}</a>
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
            <h1>Acadly Account</h1>
            <p class="subtitle">Sign in or create a test account. Public resource browsing works without login.</p>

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
                <label for="signup-academic-id" id="signup-academic-id-label">Student ID / Roll Number</label>
                <input
                  type="text"
                  id="signup-academic-id"
                  name="academicId"
                  placeholder="e.g. 2602031, 2026CSE031, BTECH/26/104"
                  required
                />
              </div>

              ${this.renderDisabledIdProofField("signup-id-proof")}

              <button type="submit" class="btn-primary" id="btn-signup-submit">Create Test Account</button>
            </form>
          </div>
        </section>
      </div>
    `;
  }
};
