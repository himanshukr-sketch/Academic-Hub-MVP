# Acadly — College Academic Resource Platform

> **Brand:** Acadly (*Your Campus. Your Academics.*)
>
> **Author:** Himanshu Kumar
>
> **Stack:** HTML5 · CSS3 · Vanilla JavaScript (ES6 Modules) · Firebase (Auth, Cloud Firestore, Hosting) · Cloudinary (Unsigned Uploads)

---

## 1. Overview & Purpose

**Acadly** is a college-organized academic resource platform built with a zero-build frontend architecture. It helps students discover colleges, browse **Teacher / Faculty** and **Student / Senior** contributor profiles, upload study materials (`Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`), and preview or download shared documents directly in the browser.

- **Public visitors (no login required)** can search colleges, browse contributor directories, filter resources by category, preview uploaded PDFs and images inline, and read or download all 9 preserved first-year syllabi.
- **Signed-in contributors** (`Student/Senior` or `Teacher/Faculty`) can create an account, maintain a public contributor profile, and upload public PDF or image resources via Cloudinary.

---

## 2. Technology Stack

- **Frontend:** Semantic HTML5, responsive CSS3 (`css/styles.css`), Vanilla JavaScript ES6 modules (`js/*.js`) — no bundler or npm build step required.
- **Authentication:** Firebase Authentication (Email/Password) via Firebase Modular Web SDK (`v10.14.1` CDN imports in `js/firebase-config.js`).
- **Database & Security:** Cloud Firestore (`colleges`, `users`, `resources`) with owner-scoped and schema-validated security rules (`firestore.rules`).
- **Media Storage & Delivery:** Cloudinary unsigned direct browser uploads (`js/cloudinary.js`) for public academic PDFs and images (`academic-hub-resources` folder). Firebase Storage is intentionally not used.
- **Hosting:** Firebase Hosting (`firebase.json` SPA rewrites to `/index.html`, project binding in `.firebaserc`).

---

## 3. Current Application Features

### Roles, Profiles & Flexible Academic IDs
- **Contributor Roles:** Accounts choose either `Student/Senior` (`student`) or `Teacher/Faculty` (`teacher`) during sign-up or profile completion.
- **Flexible Academic IDs:** Supports both numeric and alphanumeric ID formats (e.g., `2602031`, `BTECH/26/104`, `FAC-2026-001`), dynamically switching the form label and placeholder between **Student ID / Roll Number** and **Faculty ID / Employee ID**.
- **Missing Profile Repair:** If an authenticated Firebase user signs in without an existing `users/{uid}` Firestore document, `#/profile/:uid` renders a guided profile completion form (`#repair-profile-form`).

### College Discovery & Contributor Directory
- **College Search (`#/`):** Loads colleges from Firestore and filters live by college name or campus location.
- **College Directory (`#/college/:collegeId`):** Lists registered contributors with role filter tabs (`All`, `Teacher / Faculty`, `Student / Senior`), shared resource counts, and all public resources shared at that college.
- **Contributor Profile (`#/profile/:userId`):** Displays contributor role, college link, academic ID, honest `verificationStatus` badge (`Unverified`, `Pending Verification`, or `Verified`), resource-type filter pills (`All`, `Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`), and a `+ Add Resource` action for the signed-in profile owner.

### Academic Resource Publishing & Media Viewer
- **Protected Upload Flow (`#/add-resource`):** Signed-in contributors can upload academic files with:
  - Supported formats: **PDF, JPG, JPEG, PNG** (validated by both file extension and MIME type)
  - Maximum file size: **10 MB** (must be non-empty)
  - Live upload progress bar (`0%–100%`) using `XMLHttpRequest` to Cloudinary's unsigned endpoint
  - HTTPS `secure_url` verification before creating the `resources/{resourceId}` Firestore document
- **Resource Detail & Viewer (`#/resource/:resourceId`):**
  - **PDF Previews:** Inline `<iframe>` PDF viewer (`#resource-pdf-frame`) with **Open PDF** and **Download PDF** (Cloudinary `fl_attachment` download URL) buttons plus a mobile-friendly fallback banner.
  - **Image Previews:** Responsive `<img>` preview (`#resource-image-preview`) with load-error fallback plus **Open Image** and **Download Image** actions.
  - **Legacy / Seeded Resources:** Supports valid external `http://` / `https://` URLs as well as unit-wise inline syllabi (`#printable-syllabus`) with print/save PDF support.
- **Legacy Syllabus Routes:** All 9 original first-year subjects from `js/data.js` and `assets/docs/Chemistry_Syllabus.pdf` remain accessible on `#/subjects`, `#/subject/:id`, and `#/subject/:id/viewer` (including quick semester switching, print/save PDF, and offline download).

---

## 4. Application Routes

| Route | Screen | Access |
| :--- | :--- | :--- |
| `#/` | Home — Search & Select College | Public |
| `#/college/:collegeId` | College Contributors Directory & Shared Resources | Public |
| `#/profile/:userId` | Contributor Profile (or Profile Repair if own doc is missing) | Public (edit/repair for own signed-in account) |
| `#/resource/:resourceId` | Resource Detail, Inline PDF/Image Preview, or Seeded Syllabus | Public (`isPublic == true`) |
| `#/add-resource` | Upload & Publish Academic Resource | Signed-in contributors only |
| `#/auth` | Login / Sign Up & Active Session Summary | Public |
| `#/subjects` | Legacy First-Year Subject List (with quick semester switch) | Public |
| `#/subject/:id` | Legacy Subject Details & Faculty Verification Card | Public |
| `#/subject/:id/viewer` | Legacy Formatted Syllabus Paper Sheet & Print View | Public |

---

## 5. Setup & Configuration Instructions

### Prerequisites
- A modern web browser
- Python 3 (or another static HTTP server for ES6 modules)
- [Firebase CLI](https://firebase.google.com/docs/cli) (`firebase --version`) for deploying Firestore rules and Hosting
- Node.js (optional, for `node --check` syntax verification)

### Step 1: Firebase Project & Authentication Setup
1. Open the [Firebase Console](https://console.firebase.google.com/) and create or select your project.
2. Go to **Authentication → Sign-in method** and enable **Email/Password**.
3. Go to **Cloud Firestore → Create database** and provision Firestore in your preferred region.
4. Register a **Web App** in **Project settings → General → Your apps** to obtain your public Firebase web config object.

### Step 2: Configure `js/firebase-config.js`
Update `firebaseConfig` in [js/firebase-config.js](file:///Users/nothing/Downloads/Academic-Hub-MVP/js/firebase-config.js) with your Firebase Web App credentials:

```js
export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_FIREBASE_APP_ID"
};
```

> `isFirebaseConfigured()` checks that `apiKey` and `appId` are non-empty and do not start with `"YOUR_"`.

### Step 3: Bind `.firebaserc` & Deploy `firestore.rules`
1. Verify [.firebaserc](file:///Users/nothing/Downloads/Academic-Hub-MVP/.firebaserc) points `projects.default` to your target Firebase project ID (currently `"academic-hub-mvp"` in this repository; update it if deploying to your own Firebase project):
   ```json
   {
     "projects": {
       "default": "academic-hub-mvp"
     }
   }
   ```
2. Authenticate the Firebase CLI and deploy Firestore security rules:
   ```bash
   firebase login
   firebase deploy --only firestore:rules
   ```

### Step 4: Configure Cloudinary Unsigned Uploads (`js/cloudinary.js`)
1. In your Cloudinary Dashboard, go to **Settings → Upload → Upload presets** and create an **Unsigned** upload preset restricted to public academic resources (PDF and image formats, max 10 MB).
2. Configure [js/cloudinary.js](file:///Users/nothing/Downloads/Academic-Hub-MVP/js/cloudinary.js) with only your public **Cloud Name** and unsigned **Upload Preset**:

```js
export const cloudinaryConfig = {
  cloudName: "YOUR_CLOUDINARY_CLOUD_NAME",
  uploadPreset: "YOUR_CLOUDINARY_UPLOAD_PRESET"
};
```

3. **Upload folder:** `uploadAcademicFile()` submits `FormData` to `https://api.cloudinary.com/v1_1/<cloudName>/auto/upload` with:
   ```js
   formData.append("folder", "academic-hub-resources");
   ```
   Ensure your unsigned preset permits uploads into the `academic-hub-resources` folder.

> **Security Warning:** **NEVER** add your Cloudinary `API Secret`, signed upload credentials, or Firebase Admin private keys to `js/cloudinary.js` or any frontend file. Only the public `cloudName` and a restricted unsigned `uploadPreset` belong in client-side code.

---

## 6. Cloud Firestore Data Model

All queries in [js/db.js](file:///Users/nothing/Downloads/Academic-Hub-MVP/js/db.js) use single-field equality filters (`where("collegeId", "==", ...)` and `where("isPublic", "==", true)`) so no custom composite indexes are required.

- **`colleges/{collegeId}`**
  - Fields: `id`, `name`, `location`, `createdAt`
  - Rules: Public read (`allow read: if true`); client writes disabled (`allow write: if false`).

- **`users/{uid}`**
  - Fields: `uid`, `name`, `email`, `collegeId`, `collegeName`, `role` (`"student"` or `"teacher"`), `roleLabel`, `academicId`, `verificationStatus` (`"unverified"` on creation), `createdAt`
  - Rules: Public read (`allow read: if true`); only the matching signed-in owner (`request.auth.uid == uid`) may create or update their document. `role` and `verificationStatus` cannot be escalated or mutated by clients, delete is disabled, and private ID-proof fields (`idProofUrl`, `idProofPath`, `idProofStoragePath`) are rejected.

- **`resources/{resourceId}`**
  - Fields: `id`, `title`, `type` (`"Syllabus" | "PYQ" | "Notes" | "Assignment" | "Other"`), `subject`, `description`, `uploadedByUid`, `uploadedByName`, `uploadedByRole`, `collegeId`, `collegeName`, `fileUrl`, `fileName`, `fileType`, `fileSize`, `cloudinaryPublicId`, `cloudinaryResourceType`, `storagePath`, `isPublic`, `createdAt` (plus `syllabusUnits`, `courseCode`, `semester`, `legacySubjectId` for seeded syllabus entries)
  - Rules: Public read when `isPublic == true` (or readable by the owner `uploadedByUid == request.auth.uid`). Signed-in users may create, update, or delete only their own documents (`uploadedByUid == request.auth.uid`). New/updated payloads require a valid `type`, non-empty `title` and `subject`, boolean `isPublic`, and an **HTTPS-only** `fileUrl` matching `^https://.+`.

---

## 7. Seed Utility (`window.runAcademicHubSeed()`)

[js/db.js](file:///Users/nothing/Downloads/Academic-Hub-MVP/js/db.js) exports `seedDatabase()` (exposed on `window.runAcademicHubSeed` by [js/app.js](file:///Users/nothing/Downloads/Academic-Hub-MVP/js/app.js)) to populate starter MVP data from `ACADEMIC_DATA` (`js/data.js`):
- **2 Colleges:** `eng-main` and `eng-city`
- **5 Sample Contributor Profiles:** 3 sample faculty accounts (`sample-faculty-chem`, `sample-faculty-cse`, `sample-faculty-city`) and 2 sample senior student accounts (`sample-senior-main`, `sample-senior-city`)
- **9 Seeded Syllabus Resources:** `seed-syllabus-<subjectId>` entries linked to those sample faculty profiles

Each record is written through `createDocIfMissing()`, which skips document IDs that already exist to prevent duplicates.

### Precautions Before Running `window.runAcademicHubSeed()`
- **Respect Firestore Security Rules:** Under the deployed production [firestore.rules](file:///Users/nothing/Downloads/Academic-Hub-MVP/firestore.rules), browser clients cannot write directly to `colleges/{collegeId}`, create `users/{uid}` docs for sample UIDs other than their own `request.auth.uid`, or write `resources` whose `fileUrl` does not match `^https://.+` (8 of the 9 seeded syllabi store `fileUrl: ""` and Chemistry stores `"assets/docs/Chemistry_Syllabus.pdf"`).
- Run seeding only during controlled initial setup (e.g., against a local emulator/initial rules or via Firebase Console / Admin SDK) before enforcing production rules, and **do not** run it repeatedly in production.

---

## 8. Project Structure

```text
Academic-Hub-MVP/
├── index.html                        # App shell, favicon, header brand/navigation, and script entrypoints
├── css/
│   └── styles.css                    # Acadly theme, responsive layouts (mobile/tablet/desktop), print styles
├── js/
│   ├── app.js                        # Hash router, state persistence, auth/form/upload event handlers
│   ├── auth.js                       # Firebase Auth sign-up, login, logout, profile creation & repair
│   ├── cloudinary.js                 # File validation, unsigned Cloudinary upload & progress tracking
│   ├── components.js                 # Semantic HTML view renderers for all routes and media viewers
│   ├── data.js                       # Static college/course/branch/semester & 9-subject syllabus data
│   ├── db.js                         # Firestore queries, resource creation, and seedDatabase() utility
│   └── firebase-config.js            # Firebase Web SDK v10.14.1 initialization (App, Auth, Firestore)
├── assets/
│   ├── icons/
│   │   ├── acadly-logo.svg           # Vector header/hero open-book + academic nodes brand mark
│   │   └── favicon.svg               # Matching SVG browser tab favicon
│   └── docs/
│       └── Chemistry_Syllabus.pdf    # Offline Chemistry syllabus PDF asset
├── firestore.rules                   # Cloud Firestore authorization & payload validation rules
├── firebase.json                     # Firebase Hosting & Firestore rules configuration
├── .firebaserc                       # Firebase project alias (default: academic-hub-mvp)
└── README.md                         # Project documentation
```

*(Note: `firebase.json` excludes `README.md`, `firestore.rules`, root planning PDFs, `reference/**`, and root verification screenshots from Firebase Hosting deployments.)*

---

## 9. Security, Privacy & Current MVP Limitations

- **Default `Unverified` Status:** Every new user profile starts with `verificationStatus: "unverified"`.
- **No Client-Side Self-Verification:** `firestore.rules` rejects any client write that changes `role` or escalates `verificationStatus`.
- **ID Proof Upload Intentionally Disabled:** The College ID proof file input on Sign Up and Profile Repair is disabled (`disabled`), and `firestore.rules` explicitly blocks `idProofUrl`, `idProofPath`, and `idProofStoragePath` fields to avoid storing sensitive personal documents without a private backend verification workflow.
- **No Admin Moderation Backend:** There is currently no server-side admin console to verify users, review/moderate published content, or remove accounts.
- **Public Academic Assets Only:** Files uploaded via the unsigned Cloudinary preset go to the public `academic-hub-resources` folder and are accessible to anyone with the URL (`isPublic: true` resources are publicly listed). Test/MVP accounts are advised on `#/auth`.
- **Potential Orphan Cloudinary Files:** Because file upload happens from the browser before the Firestore `createResource()` write, if a file successfully uploads to Cloudinary and the subsequent Firestore write fails (e.g., offline or rule error), the user sees an error banner and the uploaded file may remain in Cloudinary requiring manual cleanup.

---

## 10. Running Locally, Testing & Deployment

### Run Locally
Serve the repository over HTTP so browser ES6 module imports (`type="module"`) work cleanly:

```bash
python3 -m http.server 8080
```

Open **http://localhost:8080** in your browser.

### Syntax & Sanity Checks
Verify all JavaScript files parse cleanly with Node.js:

```bash
node --check js/app.js js/auth.js js/cloudinary.js js/components.js js/data.js js/db.js js/firebase-config.js
```

### Manual Functional & Responsive Test Checklist
1. **Public Browsing (`#/`, `#/college/:id`, `#/profile/:uid`):** Search colleges, filter contributors by role (`All`, `Teacher / Faculty`, `Student / Senior`), and filter profile resources by type.
2. **Legacy Syllabi (`#/subjects`, `#/subject/:id`, `#/subject/:id/viewer`):** Test quick semester switching, print/save PDF, and offline syllabus download.
3. **Authentication (`#/auth`):** Verify Login / Sign Up tabs, dynamic Student/Faculty ID field, persistent session across reload, and disabled ID proof box notice.
4. **Resource Validation & Upload (`#/add-resource`):** Confirm unsupported formats (e.g., `.txt`, `.docx`) and files `> 10 MB` are rejected, valid PDF/JPG/PNG files can be selected/removed, and published resources open in `#/resource/:resourceId` with inline PDF/image preview + Open/Download actions.
5. **Responsive Viewports:** Check `375×812` (mobile), `768×1024` (tablet), and `1440×900` (desktop) for zero horizontal overflow and clean layout wrapping.

### Deploy to Firebase
- **Deploy Firestore rules only:**
  ```bash
  firebase deploy --only firestore:rules
  ```
- **Deploy Hosting and Firestore rules:**
  ```bash
  firebase deploy
  ```
  *(Run `firebase login --reauth` if your Firebase CLI session has expired.)*
