# Acadly — Implemented Features & Technical Capabilities (`Features.md`)

> **Platform:** Acadly (*Your Campus. Your Academics.*)
> **Stack:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules), Firebase Authentication, Cloud Firestore, Firebase Hosting, Cloudinary Unsigned Uploads

This document describes **only the features, routes, integrations, and limitations verified in the current repository codebase**. Planned or unbuilt features are explicitly listed under Section 10 (*Current Limitations & Features Not Implemented*).

---

## 1. User Roles & Authentication

Implemented in [js/auth.js](js/auth.js), [js/components.js](js/components.js), and [js/app.js](js/app.js):

- **Email/Password Authentication (`#/auth`):**
  - Users can toggle between **Login** (`loginWithEmail()`) and **Sign Up** (`signUpWithEmail()`) tabs.
  - Registration requires Full Name, Email, Password (`minlength="6"`), College, Role, and Academic ID.
  - Creates a Firebase Authentication user, updates `displayName`, and writes a public profile document to Firestore at `users/{uid}`.
  - Maps Firebase Auth error codes (`auth/email-already-in-use`, `auth/invalid-email`, `auth/weak-password`, `auth/invalid-credential`, `auth/wrong-password`, `auth/user-not-found`, `auth/too-many-requests`, `auth/network-request-failed`) to clear messages via `getReadableAuthError()`.
- **Two Contributor Roles:**
  - `student` (**Student / Senior**)
  - `teacher` (**Teacher / Faculty**)
  - Once created in `users/{uid}`, a user's `role` cannot be changed from the client (`firestore.rules` enforces `request.resource.data.role == resource.data.role`).
- **Flexible Academic ID Input:**
  - Selecting **Student/Senior** sets the label to **Student ID / Roll Number** (e.g., `2602031, 2026CSE031, BTECH/26/104`).
  - Selecting **Teacher/Faculty** switches the label to **Faculty ID / Employee ID** (e.g., `FAC-2026-001, EMP/CSE/42, 10428`).
  - Accepts any non-empty trimmed string (`academicId.size() > 0`) without forcing a rigid regex.
- **Persistent Sessions & Auth Guarding:**
  - `subscribeToAuthChanges()` listens to `onAuthStateChanged` and loads the matching `users/{uid}` Firestore profile across reloads.
  - `isSigningUp` flag prevents `onAuthStateChanged` from racing ahead of `setDoc(doc(db, "users", user.uid), ...)` during account registration.
  - Top header updates dynamically via `renderHeaderAuth()` to show `Login / Sign Up` when logged out, or user pill (`Name · Role`), `My Profile` link, and `Logout` button when signed in.
- **Missing Firestore Profile Repair (`#/profile/:uid`):**
  - If a signed-in Firebase Auth user navigates to their own `#/profile/:uid` and no `users/{uid}` document exists, `renderProfileScreen()` renders `#repair-profile-form`.
  - Submitting calls `completeMissingUserProfile()`, which re-checks `!existingSnap.exists()` so existing profiles are never overwritten.
- **Honest Verification Status & Disabled ID Proof Upload:**
  - New accounts are created with `verificationStatus: "unverified"`.
  - `renderVerificationStatusBadge()` displays `Unverified`, `Pending Verification`, or `✓ Verified` based on stored Firestore state (`Unverified` by default).
  - College ID Proof upload fields (`#signup-id-proof`, `#repair-id-proof`) are rendered with `disabled` and a transparent privacy notice.

---

## 2. College Discovery & Selection

Implemented in [js/components.js](js/components.js), [js/db.js](js/db.js), and [js/app.js](js/app.js):

- **Home College Search (`#/`):**
  - Publicly accessible without login (`allow read: if true` on `colleges/{collegeId}`).
  - Fetches colleges from Firestore (`AcademicHubDB.getColleges()`, cached in `collegeDirectoryState`) sorted alphabetically by name.
  - Supports real-time client-side search filtering by college `name` or `location` (`renderCollegeCardsList()`).
  - Provides a **Clear** button (`#btn-clear-college-search`), empty-search state with **Clear Search** reset button (`#btn-empty-clear-search`), and connection error state with **Try Again** retry (`#btn-retry-colleges`).
  - Selecting any college navigates to `#/college/:collegeId`.

---

## 3. Contributor Directory & Profile Pages

Implemented in `renderCollegePageScreen()`, `renderCollegeContributorsList()`, and `renderProfileScreen()` in [js/components.js](js/components.js):

- **College Page (`#/college/:collegeId`):**
  - Displays the selected college's name, campus location, breadcrumbs, and a **Contributors** directory count.
  - Loads contributors matching `collegeId` (`getUsersByCollege(collegeId)`) and public resources matching `collegeId` (`getResourcesByCollege(collegeId)`).
  - Provides interactive role filter tabs: `All`, `Teacher / Faculty`, and `Student / Senior`. Under `All`, Teacher/Faculty contributors sort before Student/Senior contributors, then alphabetically by name.
  - Renders compact contributor cards (`.contributor-profile-card` in a 2-column `.contributor-grid` on desktop/tablet, 1 column on mobile) showing Name, Role badge, College name, one optional short detail (`department`, `course`, or `branch` if stored on the user document — manually verified on live website on 8 December 2026), and a **View Profile ›** link (`#/profile/:uid`).
- **Contributor Profile Page (`#/profile/:userId`):**
  - Publicly readable for any registered or seeded contributor.
  - Displays contributor Name, Role badge, clickable College link, `Resources Shared` counter pill, and a semantic metadata table (`Role`, `College`, optional `Department` or `Course / Branch` row when present, `Student ID / Roll Number` or `Faculty ID / Employee ID`, and `Verification Status`).
  - Displays a **`+ Add Resource`** button (`#/add-resource`) only when viewing your own signed-in profile (`isOwnProfile === true`).

---

## 4. Shared Academic Resources

Implemented via `renderProfileResourcesList()` and `formatResourceDate()` in [js/components.js](js/components.js):

- **Supported Categories:** `Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`.
- **Where Displayed:**
  - College Page (`#/college/:collegeId`) under **Shared Resources at <College>**, showing the contributor's name with a clickable profile link (`By <Name>`).
  - Profile Page (`#/profile/:userId`) under **Shared Academic Resources**, paired with category filter pills (`All`, `Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`).
- **Card Content & Gracefully Handled Optional Metadata:**
  - Resource title rendered prominently (`h3.resource-title`) linking to `#/resource/:resourceId`.
  - Category pill (`.resource-type-tag`).
  - Scannable `.resource-meta-row` displaying `subject`, `Sem <semester>`, contributor link (when `showContributor` is enabled), and formatted `createdAt` date (`"MMM D, YYYY"`, supporting Firestore `Timestamp`, `{ seconds }`, numeric timestamps, `Date`, or date strings). Omitted fields never leave blank gaps.
  - 2-line clamped description preview (`-webkit-line-clamp: 2`) for compact browsing.
  - Compact action buttons: **View Syllabus ›** / **View Resource ›** (`#/resource/:resourceId`) plus **↓ Download** (`.btn-resource-download`) whenever a valid `http(s)://` `fileUrl` is present (manually verified on live website on 8 December 2026 with a downloaded PDF resource card, plus code and Node component verification; non-Cloudinary external URLs open in a new tab via `target="_blank"` rather than forcing an attachment download).
  - Intentional empty-state boxes (`.resource-empty-state`) for empty contributor lists and empty filtered categories.

---

## 5. Resource Upload & Supported Formats

Implemented in [js/cloudinary.js](js/cloudinary.js), `renderAddResourceScreen()` in [js/components.js](js/components.js), and `bindAddResourceEvents()` in [js/app.js](js/app.js):

- **Access Control:** Route `#/add-resource` checks `authState.user`; unauthenticated visitors see a **Sign In Required** prompt instead of the upload form.
- **Metadata Fields:**
  - Resource Type (`Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`)
  - Title
  - Subject
  - Description
  - File upload picker (`#resource-file`)
  - Displays read-only **Publishing as** (`Name (Role)`) and **College** context automatically from the user's profile.
- **Strict File Validation (`validateAcademicFile()`):**
  - **Allowed formats:** `.pdf` (`application/pdf`), `.jpg` / `.jpeg` (`image/jpeg`), `.png` (`image/png`).
  - Verifies **both** filename extension and browser `file.type` MIME match to block disguised files (e.g., `.txt`, `.docx`, or mismatched extensions).
  - Rejects empty (`0`-byte) files and files exceeding **10 MB** (`10 * 1024 * 1024` bytes).
  - Displays selected file card (`#selected-file-info`) with filename, formatted size (`formatFileSize()`), and a **Remove** button (`#btn-clear-selected-file`) to clear the selection.
- **Upload Execution & Progress (`uploadAcademicFile()`):** *(PASS — Manually verified on live website on 8 December 2026 with a sample PDF upload, automatic profile redirect, Shared Resources listing, and Cloudinary HTTPS URL loading.)*
  - Blocks submission if Cloudinary config still uses placeholders (`isCloudinaryConfigured()`).
  - Uploads directly via `XMLHttpRequest` to `https://api.cloudinary.com/v1_1/<cloudName>/auto/upload` with `upload_preset` and `folder: "academic-hub-resources"`.
  - Updates `#upload-progress-container` from `0%` to `100%` while disabling submit/file controls to avoid duplicate submissions.
  - Verifies Cloudinary returns an HTTPS `secure_url` before calling `AcademicHubDB.createResource()`.
  - Persists `fileUrl`, `fileName`, `fileType`, `fileSize`, `cloudinaryPublicId`, `cloudinaryResourceType`, `uploadedByUid`, `uploadedByName`, `uploadedByRole`, `collegeId`, `collegeName`, `isPublic: true`, and `createdAt` to Firestore, then redirects to `#/profile/:uid`.

---

## 6. Resource Viewing & Downloading

Implemented in `renderResourceDetailScreen()`, `getResourceMediaType()`, `getResourceDownloadUrl()`, and legacy handlers in [js/components.js](js/components.js) and [js/app.js](js/app.js):

- **Resource Detail Page (`#/resource/:resourceId`):**
  - Publicly viewable for any resource with `isPublic !== false`.
  - Shows a role-coded contributor banner (green for `Teacher / Faculty`, navy-blue for `Student / Senior`), full details table (`Title`, `Resource Type`, `Subject`, `Description`, linked `Contributor Name`, `Contributor Role`, linked `College`, plus optional `File Name`, `File Size`, and `Resource URL`), and context-aware Access actions:
  - **Uploaded PDF Resources:** Renders an inline `<iframe id="resource-pdf-frame">` preview, **Open PDF ↗** (`#btn-open-pdf`), **Download PDF** (`#btn-download-pdf`), and a visible `#pdf-mobile-fallback` note with direct links in case a mobile browser blocks embedded PDF iframes *(PASS — Manually verified on live website across `375px`, `768px`, and `1440px` on 8 December 2026 with working controls and no visible overflow or usability issues)*.
  - **Uploaded Image Resources (`JPG`, `JPEG`, `PNG`):** Renders a responsive `<img id="resource-image-preview">` inside `.resource-image-frame`, **Open Image ↗** (`#btn-open-image`), **Download Image** (`#btn-download-image`), and an automatic `#resource-media-error` fallback box if `<img>` fails to load *(verified in Stage 2B live tests and Stage 3 fixture/code inspection; not part of the 8 December 2026 PDF-only manual test run)*.
  - **Cloudinary Download URLs (`getResourceDownloadUrl()`):** Automatically injects `/upload/fl_attachment/` on `res.cloudinary.com` `/upload/` URLs to trigger file downloads (non-Cloudinary external HTTP/HTTPS URLs use `target="_blank"` without attachment rewriting).
  - **External URL Resources:** Renders an **Open Resource ↗** button (`target="_blank" rel="noopener noreferrer"`) for general `http://` / `https://` URLs, or a friendly unavailable notice if invalid/missing.
  - **Seeded Syllabus Resources (`seed-syllabus-*`):** Renders the inline unit-wise `#printable-syllabus` paper sheet along with **Open Document** (`#/subject/:id/viewer`), **Download Syllabus**, and **Print / Save PDF** (`window.print()`).
- **Preserved Legacy Syllabus Routes (`#/subjects`, `#/subject/:id`, `#/subject/:id/viewer`):**
  - Maintains all 9 seeded first-year subjects from [js/data.js](js/data.js).
  - `#/subjects` includes the `#quick-sem-select` dropdown switcher.
  - `#/subject/:id` and `#/subject/:id/viewer` support offline download (`assets/docs/Chemistry_Syllabus.pdf` for Chemistry or formatted `.txt` generation via `generateSyllabusTextFile()` for all other subjects) and print styling.

---

## 7. Search, Filtering & Navigation (Implemented Scope Only)

| Capability | Route | Implementation |
| :--- | :--- | :--- |
| **College Search** | `#/` | Live client-side case-insensitive substring match against Firestore `colleges` `name` and `location`, with **Clear** button. |
| **Contributor Role Filter** | `#/college/:collegeId` | Interactive pills (`All`, `Teacher / Faculty`, `Student / Senior`) updating visible contributor cards in-memory. |
| **Resource Category Filter** | `#/profile/:userId` | Interactive pills (`All`, `Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`) with live counts per category. |
| **Semester Switcher** | `#/subjects` | Dropdown (`#quick-sem-select`) switching between legacy Semester 1 and Semester 2 subject lists without returning home. |
| **Hash Routing & Breadcrumbs** | All routes | Hash router in `js/app.js` with `hashchange` support, `localStorage` (`academic_hub_state`) preference saving for legacy selection, back buttons (`.btn-back`), and breadcrumb trails. |

---

## 8. Firebase Authentication, Firestore & Hosting Usage

Configured in [js/firebase-config.js](js/firebase-config.js), [js/db.js](js/db.js), [firestore.rules](firestore.rules), [firebase.json](firebase.json), and [.firebaserc](.firebaserc):

- **Firebase Modular SDK (`v10.14.1` via gstatic CDN):** Imports only `firebase-app.js`, `firebase-auth.js`, and `firebase-firestore.js` (Firebase Storage is excluded).
- **Firestore Collections & Security Rules (`firestore.rules`):**
  - `colleges/{collegeId}`: Public read (`allow read: if true`); client writes blocked (`allow write: if false`).
  - `users/{uid}`: Public read (`allow read: if true`); owner-only `create` and `update`; deletes blocked (`allow delete: if false`). Validates valid `role` (`'student'` or `'teacher'`), non-empty `academicId`, `verificationStatus == 'unverified'` on create, immutable `uid`/`role`/`verificationStatus` on update, and rejects `idProofUrl`, `idProofPath`, `idProofStoragePath` fields.
  - `resources/{resourceId}`: Public read when `isPublic == true` (or owner read); owner-only `create`, `update`, and `delete` requiring `uploadedByUid == request.auth.uid`, valid `type`, non-empty `title`/`subject`, boolean `isPublic`, and **HTTPS-only** `fileUrl` (`^https://.+`).
- **Index-Free Queries (`js/db.js`):** Uses single-field queries (`where("collegeId", "==", ...)` and `where("isPublic", "==", true)`) combined with client-side sorting/filtering so no custom composite indexes are required.
- **Seed Utility (`seedDatabase()` / `window.runAcademicHubSeed()`):** One-time idempotent helper in `js/db.js` migrating 2 colleges, 5 sample profiles, and 9 syllabus resources using `createDocIfMissing()` *(usable during initial setup / permissive rules; blocked by deployed production `firestore.rules` because production blocks client writes to `colleges`, cross-UID `users`, and non-HTTPS seeded `fileUrl` values)*.
- **Firebase Hosting (`firebase.json`, `.firebaserc`):** Binds default project `academic-hub-mvp`, deploys from `.`, ignores `firebase.json`, `firestore.rules`, `firebase-debug.log*`, `README.md`, `academic-hub-*.pdf`, `reference/**`, `screenshot_*.png`, `test_screen.png`, dotfiles/dotdirs via `**/.*` (including `.git`), and `**/node_modules/**` (note: `design.md` and `Features.md` are not currently listed in `hosting.ignore`), and rewrites all paths (`**`) to `/index.html`.

---

## 9. Cloudinary Integration & Responsive Behavior

### Cloudinary Integration (`js/cloudinary.js`)
- Configured with public `cloudName` (`"oppeqitb"`) and unsigned `uploadPreset` (`"academic_hub_unsigned"`).
- Uploads target `https://api.cloudinary.com/v1_1/<cloudName>/auto/upload` inside folder `academic-hub-resources`.
- Stores **no API Secret** or signed upload credentials in frontend files.
- Rewrites Cloudinary `/upload/` URLs to `/upload/fl_attachment/` on download links (`getResourceDownloadUrl()`).

### Responsive Behavior (`css/styles.css`)
- Verified across `375×812` / `375px` (Mobile), `768×1024` / `768px` (Tablet), and `1440×900` / `1440px` (Desktop) on public/seeded views and manually on the live PDF resource viewer (`8 December 2026`) with zero horizontal overflow:
  - Breakpoints at `max-width: 900px`, `max-width: 767px`, and `max-width: 480px`.
  - 2-column contributor grid on tablet/desktop collapsing to 1 column on mobile.
  - `>= 44px` mobile interactive touch targets (buttons, tabs, filter pills, preview header links, and form inputs/selects, excluding inline text/breadcrumb links), `46px` primary/secondary action buttons (with `.btn-viewer-action` at `min-height: 44px`), stacked `.info-table` key-value layout at `<= 480px`, single-row signed-out mobile header, and responsive PDF iframe (`640px` → `520px` → `440px` → `380px`, manually verified at `375px`, `768px`, and `1440px` on 8 December 2026) and image (`max-height: 700px` → `460px`, CSS-verified and Stage 2B/Stage 3 fixture-verified) sizing.

---

## 10. Current Limitations & Features Not Implemented

The following capabilities **do not exist** in the current codebase:

- **No Resource Edit or Delete UI:** Although `firestore.rules` permits owners to `update` and `delete` their own `resources` documents, there are no Edit, Unpublish, or Delete buttons in the frontend UI (`js/components.js` / `js/app.js`), and `js/db.js` exposes only `createResource()`, not `updateResource()` or `deleteResource()`.
- **No Profile Editing or Account Deletion UI:** Users cannot edit their profile fields after creation (except creating a missing profile once via `#repair-profile-form`), and `users/{uid}` deletes are blocked in `firestore.rules`.
- **No Identity Proof Verification Workflow:** College ID proof upload is intentionally disabled (`disabled`), `verificationStatus` remains `unverified`, and no backend/admin review flow exists to verify teachers or students.
- **No Admin / Moderation Backend:** No admin dashboard, content approval queue, reporting system, or user management backend exists.
- **No Global Resource Search or College-Level Resource Filters:** Search (`#/`) searches only colleges, not resources across colleges. Resource category filter pills (`All`, `Syllabus`, `PYQ`, etc.) exist only on `#/profile/:userId`, not on `#/college/:collegeId` Shared Resources. No course/branch/semester filter controls exist for uploaded resources (only the legacy `#/subjects` page has `#quick-sem-select`).
- **No Cloudinary Delete-Token Rollback:** If a file uploads to Cloudinary and the subsequent Firestore `createResource()` write fails, the user is warned, and the uploaded file may remain as an orphan asset in Cloudinary requiring manual cleanup.
- **Public-Only Uploaded Files:** Files uploaded via the unsigned Cloudinary preset go to the public `academic-hub-resources` folder; private/authenticated-only file storage is not implemented (Firebase Storage is not used).
- **No Multi-File Uploads, Pagination, or Social/AI Features:** Single file per upload only; no pagination/sorting controls, comments, upvotes/ratings, bookmarks, notifications, AI chatbot, or usage analytics.
- **Legacy Route Selection Scope (`#/subjects`):** Static data in `js/data.js` still stores course/branch entries mainly tailored to first-year B.Tech `AI/ML` (`Semester 1` has 7 subjects, `Semester 2` has 2 subjects; `cse` has 0 subjects in `js/data.js`).

---

## 11. Verification Summary & Manual Browser Tests

### Automated / Code-Level Verification vs. Manual Browser Verification
- **Automated & Code-Level Verification:** Route handling, Firebase Auth/Firestore integration, `firestore.rules` constraints, Cloudinary validation (`validateAcademicFile()`, `getResourceDownloadUrl()`), CSS responsive rules, and public/seeded views (`375px`, `768px`, `1440px`) were verified through source code inspection, Node component checks, and browser layout checks. Uploaded JPG/PNG image preview behavior was verified in Stage 2B live checks and Stage 3 fixture/code inspection (not included in the 8 December 2026 PDF-only manual test run).
- **Manual Live Website Verification (`https://academic-hub-mvp.web.app`, 8 December 2026):**

| Test | Status | Observed Live Result |
| :--- | :--- | :--- |
| **Test 1 — End-to-End Cloudinary Upload** | **PASS — Manually verified on live website on 8 December 2026** | Sample PDF uploaded via Add Resource completed, automatically redirected to the user Profile page, appeared in Shared Resources, opened cleanly, and loaded via a Cloudinary HTTPS URL. |
| **Test 2 — Resource Download Button** | **PASS — Manually verified on live website on 8 December 2026** | Clicking the Download button on the uploaded resource card downloaded the PDF successfully. |
| **Test 3 — Responsive PDF Viewer** | **PASS — Manually verified on live website on 8 December 2026** | Verified the resource viewer at `375px` (mobile), `768px` (tablet), and `1440px` (desktop); viewer and controls worked correctly at all three widths with no visible layout overflow or usability issues. |
| **Test 4 — Optional Contributor Details** | **PASS — Manually verified on live website on 8 December 2026** | Checked a contributor profile with populated `department`, `course`, and `branch` details; details displayed accurately on the contributor card. |
