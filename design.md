# Acadly — UI/UX Design & Visual Architecture (`design.md`)

> **Brand Name:** Acadly
> **Tagline:** *Your Campus. Your Academics.*
> **Architecture:** Zero-build Vanilla HTML5, CSS3 (`css/styles.css`), and ES6 Modules (`js/*.js`)

---

## 1. Project Overview & Design Goals

**Acadly** is a multi-college academic resource platform designed to replace scattered WhatsApp forwards and unverified PDFs with a calm, structured, college-organized repository of syllabi, PYQs, notes, assignments, and study documents.

### Core Design Goals
1. **Calm Academic Minimalism:** Keep pages uncluttered with generous whitespace, soft off-white canvas surfaces, crisp hairline card borders, and zero flashy gradients or excessive decorative badges.
2. **Immediate Public Access:** Let visitors search colleges, inspect contributor directories, open resources, and read or download syllabi without hitting a login wall.
3. **Clear Role & Verification Hierarchy:** Distinguish **Teacher / Faculty** and **Student / Senior** contributions at a glance while keeping account verification status (`Unverified`) honest and transparent.
4. **Scannable, Compact Cards:** Keep directory and resource cards scannable by surfacing only essential summary fields on list cards and moving detailed records to dedicated detail screens.
5. **Cross-Device Consistency:** Maintain clean readability, aligned action buttons, and zero horizontal overflow across narrow mobile (`375px`), tablet (`768px`), and desktop (`1440px`) viewports.

---

## 2. UI Design Approach & Visual Consistency

- **Design Tokens (`:root` in `css/styles.css`):** All colors, shadows, borders, focus rings, radii, fonts, and container max-widths (`--max-content-width: 960px`) are centralized as CSS custom properties so every screen shares one cohesive theme.
- **Brand Identity & Vector Assets:**
  - **Logo (`assets/icons/acadly-logo.svg`):** A minimal `36×36` SVG pairing an open book in primary navy-blue (`#385C91`) with three connected academic network nodes accented by a central warm muted gold dot (`#B38A59`).
  - **Favicon (`assets/icons/favicon.svg`):** A matching `32×32` rounded `#385C91` tile with a white open book and `#D4AC77` top node for crisp visibility on both light and dark browser tabs.
  - **UI Icons:** Replaced informal emojis in navigation and college cards with vector SVGs — the header logo (`28×28` desktop/tablet, `26×26` mobile) and hero mark (`40×40`) load `assets/icons/acadly-logo.svg` via `<img>` with fixed `#385C91` and `#B38A59` strokes, while the `18×18` campus card icon and `20×20` empty-state document icon use inline `<svg stroke="currentColor">`; minor print/status glyphs (`🖨`, `⏳`, `★`) remain on viewer and status elements.
- **Accessible Interactive Controls:**
  - Shared `:focus-visible` outlines (`2px solid #385C91`, `2px` offset) and unified `--focus-ring` shadows on inputs, selects, textareas, links, tabs, and filter pills.
  - Normalized button heights (`min-height: 46px` across primary and secondary buttons on desktop, tablet, and mobile, with `.btn-viewer-action` / `#btn-print-doc` on `#/subject/:id/viewer` at `min-height: 44px`; `min-height: 44px` on mobile interactive controls excluding inline prose and breadcrumb links).
  - Semantic `<th scope="row">` cells inside `.info-table` metadata tables.
  - Solid status banners (`.verification-banner` and `.student-contributor-banner`) without bright CSS gradients.

---

## 3. Color Palette & Typography (Exact Project Values)

### Color Tokens (`css/styles.css`)

| Role | CSS Variable | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `--bg-canvas` | `#F8FAFC` | Page background, image frame backdrop |
| **Card Surface** | `--bg-card` | `#FFFFFF` | Cards, header, footer, printable paper sheet |
| **Accent Surface** | `--bg-card-accent` | `#F4F7FB` | Next-step card, publishing meta box, notices |
| **Muted Surface** | `--bg-card-muted` | `#F8FAFC` | Card headers, profile header bar, upload picker box |
| **Primary Brand** | `--primary-blue` | `#385C91` | Primary buttons, links, active filter pills, student banner |
| **Primary Hover** | `--primary-blue-hover` | `#2C4974` | Primary button & link hover states |
| **Primary Subtle** | `--primary-blue-subtle` | `#EFF4FA` | Student role pill, user header pill, file-selected card |
| **Primary Border** | `--primary-blue-border` | `#CBD8EA` | Student pill border, card hover border, notice borders |
| **Muted Gold Accent** | `--accent-gold` | `#B38A59` | Restraint accent (logo peak node) |
| **Gold Accessible Text** | `--accent-gold-dark` | `#8C683E` | Home tagline badge text, resource category pill text |
| **Gold Subtle Surface** | `--accent-gold-subtle` | `#FBF7F1` | Home tagline pill, resource category tag, empty icon fill |
| **Gold Border** | `--accent-gold-border` | `#E6D5BE` | Home tagline pill border, resource category tag border |
| **Verified Green** | `--verified-green` | `#047857` | Faculty-verified banner, teacher role pill, verified badge |
| **Verified Subtle** | `--verified-green-subtle` | `#ECFDF5` | Teacher role badge, success alerts, viewer badge |
| **Verified Border** | `--verified-green-border` | `#A7F3D0` | Teacher role badge & viewer badge borders |
| **Headings & Body** | `--primary-navy` / `--text-heading` / `--text-primary` | `#1E293B` | Wordmark, headings, primary body copy, table values |
| **Secondary Text** | `--text-muted` | `#475569` | Subtitles, metadata labels, helper copy, descriptions |
| **Tertiary Text** | `--text-light` | `#64748B` | Dates, secondary card details, subtle separators |
| **Borders** | `--border-subtle` / `--border-mid` / `--border-dark` | `#E2E8F0` / `#CBD5E1` / `#94A3B8` | Card hairlines, input borders, dividers |
| **Focus & Shadows** | `--focus-ring` / `--shadow-sm` / `--shadow-md` / `--shadow-lg` | `rgba(56, 92, 145, 0.16)` / soft `#0F172A` opacity shadows | Inputs/select focus rings, gentle card elevation |

### Typography System (`css/styles.css`)
- **Font Stack:** `-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Base Line Height:** `1.6` (`-webkit-font-smoothing: antialiased`)
- **Type Scale:**
  - **Home / Selection `<h1>`:** `30px` (`700` weight, `-0.025em` tracking, `line-height: 1.25`; scales to `25px` at `<= 480px`)
  - **Screen Title (`.screen-title`):** `30px` (`700` weight, `-0.5px` tracking; `23px` at `<= 480px`)
  - **Auth Card `<h1>`:** `25px` (`700` weight; `22px` at `<= 480px`)
  - **Header Wordmark (`.brand-wordmark`):** `18px` (`700` weight, `-0.025em` tracking; `17px` at `<= 480px`)
  - **Section Headings (`.section-heading`):** `20px` (`700` weight)
  - **Resource Card Title (`.resource-title`):** `16.5px` (`700` weight, `1.35` line-height)
  - **Contributor Card Name (`.contributor-name`):** `16px` (`700` weight, `1.35` line-height)
  - **Body, Inputs & Buttons:** `14px` (`15px` for subtitles)
  - **Metadata & Helper Text:** `12px–13.5px`
  - **Pills & Category Badges:** `11px–12px` (`700` weight)
- **Corner Radii:** `--radius-sm` (`6px`), `--radius-md` (`8px`), `--radius-lg` (`12px`), pills (`999px`)

---

## 4. Page Layouts & Navigation Flow

Acadly uses a client-side hash router (`js/app.js`) wrapped inside a consistent shell (`header.student-bar` → `main#app` → `footer.site-footer`).

```text
Home: Search & Select College (#/)
  ├──► College Directory & Resources (#/college/:collegeId)
  │      ├── Filter Contributors (All / Teacher / Student)
  │      ├──► Contributor Profile (#/profile/:userId)
  │      │      ├── Filter Resources (All / Syllabus / PYQ / Notes / Assignment / Other)
  │      │      └── [+ Add Resource] (Own Profile) ──► Add Resource (#/add-resource)
  │      └──► Resource Detail & Media Viewer (#/resource/:resourceId)
  │             ├── PDF Resource ──► Inline PDF iframe + Open PDF + Download PDF + Mobile Fallback
  │             ├── Image Resource ──► Image Preview + Open Image + Download Image
  │             └── Seeded Syllabus ──► Inline Unit Sheet / Legacy Viewer (#/subject/:id/viewer)
  │
  ├──► Login / Sign Up & Active Session (#/auth)
  │      └── Logged-in user with missing Firestore doc ──► Profile Repair Form (#/profile/:uid)
  │
  └──► Legacy Syllabus Browsing (#/subjects ──► #/subject/:id ──► #/subject/:id/viewer)
```

### Shared Structural Chrome
- **Top Bar (`.student-bar`):** Left-aligned vector brand mark + `Acadly` wordmark linking to `#/`. Right-aligned `Login / Sign Up` CTA when signed out, or clickable user pill (`Name · Role`), `My Profile`, and `Logout` when signed in.
- **Page Header (`.nav-header`):** `← Back` action button paired with multi-segment `.breadcrumbs` (`Home › College › Contributor › Resource`), separated by `12px 16px` flex-wrap spacing so long paths never collide with the back button.
- **Detail Pages (`.details-grid`):** Asymmetric 2-column layout (`1.35fr 1fr` on desktop, `1.2fr 1fr` on tablet) pairing `.info-card` metadata tables on the left with `.next-step-card` / `.meaning-card` actions on the right, followed cleanly by `.resource-preview-section` or `.resource-inline-sheet-section`.

---

## 5. Responsive Design Approach

Responsive behavior is governed by three progressive breakpoints plus print media rules in `css/styles.css` (`1440×900`, `768×1024`, and `375×812` public/seeded views were inspected in automated browser checks, and the live uploaded PDF viewer at `375px`, `768px`, and `1440px` along with populated optional contributor card details were manually verified on `https://academic-hub-mvp.web.app` on 8 December 2026; uploaded image previews remain verified via CSS, Stage 2B live checks, and Stage 3 fixture inspection):

1. **Desktop (`> 900px`, tested at `1440×900`):**
   - `960px` centered `#app` container with `36px 24px 56px` padding.
   - `.contributor-grid` displays 2 equal-height columns (`gap: 16px`).
   - `.details-grid` displays `1.35fr 1fr`; `.resource-pdf-frame` renders at `640px` height (CSS-verified; live PDF viewer manually verified at `1440px` on 8 December 2026).
2. **Tablet (`@media (max-width: 900px)`, tested at `768×1024`):**
   - Preserves the 2-column `.contributor-grid` and compact right-aligned `View Profile ›` / `View Syllabus ›` buttons (avoiding premature full-width button stretching on tablet).
   - Tightens `#app` padding (`28px 20px 48px`), adjusts `.details-grid` to `1.2fr 1fr`, `.document-sheet` padding to `40px 36px`, and `.resource-pdf-frame` to `520px` (live PDF viewer manually verified at `768px` on 8 December 2026).
3. **Mobile (`@media (max-width: 767px)`):**
   - Collapses `.contributor-grid`, `.details-grid`, `.form-grid`, `.auth-logged-in-actions`, and `.add-resource-actions` to `1fr`.
   - Stacks `.nav-header`, `.contributor-card`, and `.resource-card` vertically; sets `.btn-view-profile` and `.btn-resource-download` to `min-height: 44px` inside full-width flex rows.
   - Enforces `min-height: 44px` across buttons, tabs, filter pills, preview header links, `#quick-sem-select`, and `.form-control` inputs (excluding inline prose and breadcrumb links).
   - Truncates `.header-user-pill > span:first-child` (`max-width: 150px`) and adjusts `.resource-pdf-frame` to `440px` in CSS (`375px` mobile PDF viewer manually verified on 8 December 2026).
4. **Narrow Mobile (`@media (max-width: 480px)`, tested at `375×812`):**
   - Reduces `#app` padding (`20px 14px 40px`) and card padding (`22px 16px`), scales headings (`25px` home `<h1>`, `22px` auth `<h1>`, `23px` screen title), and keeps the signed-out `.student-bar` on a single row (observed `~65px` rendered height at `375px` driven by padding and `44px` button sizing, not a fixed CSS height).
   - Converts `.info-table tr` rows into clean vertical key-above-value blocks so long academic IDs and Cloudinary HTTPS URLs remain readable without cramped columns.
   - Expands `.document-sheet` width by tightening `.document-sheet-wrapper` (`12px 10px`) and `.document-sheet` (`22px 16px`), scales `.resource-pdf-frame` to `380px` (live PDF viewer manually verified at `375px` on 8 December 2026), and caps `.resource-image-preview` at `460px` max-height (CSS-verified and Stage 2B/Stage 3 fixture-verified).
5. **Print Styles (`@media print`):**
   - Hides navigation bars, banners, detail tables, preview frames, and footer so `#printable-syllabus` prints cleanly as a standalone syllabus sheet.

---

## 6. Important UI Components & User Journeys

### Key UI Components
- **College Search Card (`renderCollegeSearchScreen`):** Centered hero card with logo mark, gold tagline pill (`Your Campus. Your Academics.`), live search input, conditional `Clear` button, and campus link cards with vector building icons.
- **Redesigned Contributor Profile Card (`renderCollegeContributorsList`):** Compact card inside `.contributor-grid` displaying only Profile Name, Role badge (`Teacher / Faculty` or `Student / Senior`), College name, one optional short detail (`department`, `course`, or `branch` if present — manually verified on live website on 8 December 2026), and a footer-separated `View Profile ›` CTA.
- **Shared Resource Card (`renderProfileResourcesList`):** Crisp horizontal card (stacking on mobile) placing `.resource-title` first above the warm-gold category pill (`.resource-type-tag`), followed by `.resource-meta-row` (subject, `Sem <n>`, uploader profile link on college pages, formatted `createdAt` date when available), 2-line clamped description preview, and aligned `Download` (`.btn-resource-download` — manually verified on live website on 8 December 2026 with uploaded PDF) / `View Syllabus` / `View Resource` actions.
- **Empty & Error States (`.college-status-box`, `.resource-empty-state`):** Dashed white empty-state cards with vector document icon circle, clear title, guidance copy, and `.btn-inline-action` reset/back buttons.
- **Resource Upload Form (`renderAddResourceScreen`):** Author metadata box, `#resource-file` drag-target picker box (`PDF, JPG, JPEG, PNG · Max 10 MB`), `#selected-file-info` chip with filename, formatted byte size, and `Remove` button, plus live `#upload-progress-container` bar.
- **Media Viewers (`renderResourceDetailScreen`):** Inline PDF iframe + `#pdf-mobile-fallback` banner, responsive image preview + `#resource-media-error` fallback, external link action, and inline syllabus paper sheet (live PDF viewer manually verified across `375px`, `768px`, and `1440px` on 8 December 2026; uploaded image preview verified in Stage 2B live checks and Stage 3 fixture/CSS inspection).

### Primary User Journeys
1. **Student Resource Discovery (Public):** Land on `#/` → search/select college → browse contributor cards or Shared Resources on `#/college/:collegeId` → open a profile (`#/profile/:uid`) or open a resource (`#/resource/:id`) → preview PDF/image or read syllabus units, open in new tab, or download.
2. **Contributor Publishing (Authenticated):** Open `#/auth` → sign up or log in with Email/Password and flexible Academic ID → verify session in header & `#/profile/:uid` (or complete missing profile via `#repair-profile-form`) → open `#/add-resource` → select category, fill metadata, attach valid PDF/JPG/PNG (`<= 10 MB`) → upload to Cloudinary (`academic-hub-resources`) and publish to Firestore → view rendered media on `#/resource/:resourceId` (end-to-end sample PDF upload, profile redirect, Shared Resources listing, Cloudinary HTTPS load, and PDF download manually verified on live website on 8 December 2026).

---

## 7. Existing Repository Screenshots

The repository root contains five PNG screenshots from the **initial static Academic Hub MVP phase (November 17, 2026)**, which preserve the original UI foundation prior to Firebase Auth, Firestore Directory, Cloudinary uploads, and the Acadly visual rebrand:

| File | Description (Historical MVP v1 State) |
| :--- | :--- |
| [test_screen.png](test_screen.png) | Early black-and-white wireframe prototype of the Selection screen (`Academic Hub`). |
| [screenshot_screen1.png](screenshot_screen1.png) | MVP v1 Selection Screen (College, Course, Branch, Semester card). |
| [screenshot_screen2.png](screenshot_screen2.png) | MVP v1 Semester 1 Subject List with numbered subject cards and quick semester switcher (preserved at `#/subjects`). |
| [screenshot_screen3.png](screenshot_screen3.png) | MVP v1 Subject Details & Faculty-Verified Status screen (preserved at `#/subject/:id`). |
| [screenshot_screen4.png](screenshot_screen4.png) | MVP v1 Paper-Sheet Syllabus Document Viewer and Print view (preserved at `#/subject/:id/viewer`). |

Current Acadly brand vector assets stored in the repository:
- [acadly-logo.svg](assets/icons/acadly-logo.svg) — Header and home hero open-book + connected nodes vector logo.
- [favicon.svg](assets/icons/favicon.svg) — Matching SVG browser tab icon.

---

## 8. Verification Status & Manual Browser Tests

### Code, CSS & Automated Checks vs. Live Manual Verification
- **Automated / Code & CSS Verification:** Design tokens, breakpoints (`max-width: 900px`, `767px`, `480px`), accessible `:focus-visible` rules, button sizing rules, contributor/resource card templates, and public/seeded views (`1440×900`, `768×1024`, `375×812`) were verified directly against `css/styles.css`, `index.html`, `js/components.js`, and `js/app.js`. Image preview error handling and layout (`JPG`/`PNG`) were verified in Stage 2B live checks and Stage 3 fixture/CSS inspection (not included in the 8 December 2026 PDF-only manual test run).
- **Manual Live Website Verification:** Tested manually in the browser on the live deployed site (`https://academic-hub-mvp.web.app`) on **8 December 2026**:

| Test | Status | Verified Behavior (Live Site, 8 December 2026) |
| :--- | :--- | :--- |
| **Test 1 — End-to-End Cloudinary Upload** | **PASS — Manually verified on live website on 8 December 2026** | Uploaded a sample PDF via Add Resource; upload completed, redirected automatically to the Profile page, listed the PDF in Shared Resources, opened the PDF, and confirmed loading via a Cloudinary HTTPS URL. |
| **Test 2 — Resource Download Button** | **PASS — Manually verified on live website on 8 December 2026** | Clicked the Download button on the uploaded resource card; the PDF downloaded successfully. |
| **Test 3 — Responsive PDF Viewer** | **PASS — Manually verified on live website on 8 December 2026** | Tested the resource viewer at `375px` (mobile), `768px` (tablet), and `1440px` (desktop); PDF viewer and controls worked properly at all three widths with no visible layout overflow or usability issues. |
| **Test 4 — Optional Contributor Details** | **PASS — Manually verified on live website on 8 December 2026** | Inspected a contributor profile with populated `department`, `course`, and `branch` details; details rendered correctly on the contributor card. |
