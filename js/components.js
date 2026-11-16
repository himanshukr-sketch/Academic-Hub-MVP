/**
 * Academic Hub - UI View Components
 * 
 * Generates clean semantic HTML templates corresponding exactly to the
 * 4 low-fidelity wireframe screens from wireframe.pdf and Assignment 3.
 */

const Components = {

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
  }
};
