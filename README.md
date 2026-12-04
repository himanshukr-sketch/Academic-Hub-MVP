# Academic Hub — Working MVP

> **Project**: Academic Hub (College-Organized Academic Resource Platform)  
> **Student**: Himanshu Kumar  
> **Firebase Project**: `academic-hub-mvp`  
> **Stack**: Vanilla HTML5 + CSS3 + ES6 Modules + Firebase (Authentication, Cloud Firestore, Hosting)

---

## 1. Product Scope & User Journeys

Academic Hub enables students to discover colleges, browse Teacher/Faculty and Student/Senior contributors, and view or open publicly shared academic resources (`Syllabus`, `PYQ`, `Notes`, `Assignment`, `Other`).

- **Public Viewer Journey (No Login Required):**  
  `Search College (#/)` → `Open College (#/college/:collegeId)` → `Filter Contributors & Open Profile (#/profile/:userId)` → `Open Resource Detail (#/resource/:resourceId)` → `Open External Link / View & Download Syllabus`
- **Contributor Journey (Email/Password Test Accounts):**  
  `Login / Sign Up (#/auth)` → `My Profile (#/profile/:uid)` → `Add Resource (#/add-resource)` → `Publish URL-Based Resource to Firestore`

All 9 original first-year subjects from `js/data.js` (and `assets/docs/Chemistry_Syllabus.pdf`) are preserved both as seeded `Syllabus` resources in Firestore and on the legacy `#/subjects` / `#/subject/:id` / `#/subject/:id/viewer` routes.

> **Note:** Firebase Storage is intentionally not used in this MVP; published resources link to external `http://` or `https://` document URLs (or inline unit-wise syllabi for the 9 seeded subjects).

---

## 2. Project Structure

- `index.html` — App shell, top auth navigation bar, and ES6 module script entry.
- `css/styles.css` — Academic navy/blue/green theme, responsive layout, and print styles.
- `js/firebase-config.js` — Firebase App, Auth, and Firestore initialization via modular CDN imports (`v10.14.1`).
- `js/auth.js` — Email/Password Sign Up (`users/{uid}` creation), Login, Logout, and `onAuthStateChanged` helpers.
- `js/db.js` — Firestore query/write helpers and one-time idempotent `seedDatabase()` migration helper.
- `js/data.js` — Seed source for colleges and the 9 syllabus subjects.
- `js/components.js` — Semantic HTML view renderers for all MVP screens.
- `js/app.js` — Client-side hash router (`#/`, `#/college/:id`, `#/profile/:uid`, `#/resource/:id`, `#/auth`, `#/add-resource`, plus `#/subjects` and `#/subject/:id`).
- `firestore.rules` — MVP Firestore security rules (public read for colleges/profiles/public resources; authenticated owner-only writes).
- `firebase.json` & `.firebaserc` — Firebase Hosting + Firestore rules configuration for `academic-hub-mvp`.

---

## 3. Running Locally

Start a local static server from the project directory (required for ES6 modules):

```bash
python3 -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

---

## 4. Firestore Security & Deployment (When Ready)

1. **Deploy Firestore Security Rules only:**
   ```bash
   firebase deploy --only firestore:rules
   ```
2. **Deploy Hosting + Firestore Rules together:**
   ```bash
   firebase deploy
   ```
   *(If your Firebase CLI session has expired, run `firebase login --reauth` first.)*
