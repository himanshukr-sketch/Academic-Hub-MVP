# Academic Hub — Working MVP

> **Product Development Assignment**  
> **Student**: Himanshu Kumar  
> **Target Audience**: First-Semester B.Tech Students (B.Tech – AI/ML)  
> **Core Value**: Authoritative, faculty-verified subject syllabi in a single, trusted place.

---

## 1. Problem Statement & Validated MVP Scope

### The Problem
First-year engineering students often struggle to locate the correct, current academic syllabus. Information is scattered across unofficial WhatsApp groups, peer chats, multiple faculty channels, and conflicting document versions. This creates confusion before exams and consumes valuable study planning time.

### One-Line Validated MVP Scope
> *"My MVP lets first-year students find the latest verified syllabus for their subjects in one place so that they can avoid confusion and save the time spent asking multiple people or checking different versions. It will not include AI-based doubt solving, personalised study planning, social discussion features, or advanced analytics."*

---

## 2. Low-Fidelity Wireframe Mapping (Figma $\rightarrow$ Web App)

The live web application replicates the 4 screens from `wireframe.pdf` with high fidelity:

| Screen # | Wireframe Reference | URL Hash Route | Key Features & Elements |
| :--- | :--- | :--- | :--- |
| **Screen 1** | `wireframe.pdf` (Page 4) | `#/` | **Academic Hub Selection Card**: College dropdown, Course (`B.Tech`), Branch (`AI/ML`), Semester (`Semester 1`), and solid black `Continue` button. |
| **Screen 2** | `wireframe.pdf` (Page 1) | `#/subjects` | **Subject List**: `← Back` button, `Home › Semester 1 Subjects` breadcrumb, **Semester Quick-Switcher** (Interviewee 1 Usability Fix), 7 numbered subjects (`Data Structures`, `Web Dev`, `Chemistry`, `Maths`, `English`, `Constitution`, `Product Dev`). |
| **Screen 3** | `wireframe.pdf` (Page 2) | `#/subject/:id` | **Subject Details & Verification**: `← Back to Subjects` button, breadcrumbs, **`✓ Faculty Verified – Current Version` status banner**, Document Information table (Verified by, Date, Version), Next step card with `View Syllabus` & `Download Syllabus (PDF)` (Interviewee 2 Usability Fix), and "What does this status mean?" explanatory box. |
| **Screen 4** | `wireframe.pdf` (Page 3) | `#/subject/:id/viewer` | **Syllabus Document Viewer**: `← Back to Subject Details`, breadcrumbs, header with verification badge & print button, simulated paper sheet container displaying Units 1 to 4 with topic outlines. |

---

## 3. Usability Enhancements from Prototype Testing

During user testing with two student interviewees (Assignment 3, Section 8), two friction points were discovered and immediately resolved in this working MVP:

1. **Interviewee 1 Feedback**: Navigating back to the Home page just to check subjects of a different semester was tedious.
   - **Implemented Solution**: Added a **Quick Semester Switcher** directly in the Subject List header, allowing instant toggling between Semester 1 and Semester 2.
2. **Interviewee 2 Feedback**: Students with spotty hostel/campus Wi-Fi need offline access to syllabi.
   - **Implemented Solution**: Added a prominent **Download Syllabus** button on the Subject Details screen, plus a **Print / Save PDF** action in the Syllabus Viewer.

---

## 4. Technology Stack (Beginner-Friendly Architecture)

To keep the application robust, fast, and 100% explainable in a first-semester B.Tech review:
- **HTML5**: Semantic document layout (`<header>`, `<main>`, `<article>`, `<nav>`, `<table>`).
- **CSS3**: Monochrome low-fidelity design system (`css/styles.css`), flexbox, grid, and print-ready stylesheet (`@media print`).
- **Vanilla JavaScript (ES6)**:
  - `js/data.js`: Centralized mock academic database with structured verification metadata.
  - `js/components.js`: Clean modular view rendering functions.
  - `js/app.js`: Lightweight hash router (`window.location.hash`) and application state manager.

---

## 5. Quick Start (How to Run Locally)

### Option A: Using Python (Recommended)
Open your terminal in this project directory and run:
```bash
python3 -m http.server 8080
```
Then visit in your web browser:  
👉 **http://localhost:8080**

### Option B: Using VS Code Live Server
1. Open the project folder in VS Code.
2. Right-click on `index.html` and click **"Open with Live Server"**.

---

## 6. Viva / Project Review Q&A Guide

Prepare for your project viva with these concise answers:

* **Q: Why didn't you build an AI chatbot or doubt-solving feature?**
  * **Answer**: *"According to the MoSCoW prioritization framework and user interviews, AI doubt-solving belongs to the 'Won't Have Now' tier. First-year students' most urgent, daily problem is version confusion and syllabus fragmentation across WhatsApp groups. Solving syllabus authenticity first delivers immediate value with zero hallucination risk."*

* **Q: How does the application guarantee syllabus authenticity?**
  * **Answer**: *"Every subject displays a prominent '✓ Faculty Verified – Current Version' banner, an official verification audit table (listing approving faculty department, revision date, and version tag), and a contextual explanatory card so first-year students never have to cross-check multiple unverified documents."*

* **Q: How does navigation work without a backend framework?**
  * **Answer**: *"I implemented a client-side Hash Router in vanilla JavaScript (`window.location.hash`). It listens to the `hashchange` event and dynamically renders the matching component into `<main id="app">`. This supports browser Back/Forward history and direct URL bookmarking without requiring a Node.js server."*

* **Q: What changes did you make based on user prototype testing?**
  * **Answer**: *"Based on interviewee feedback, I added two key features: a direct Semester Switcher on the Subject List screen to prevent unnecessary back-tracking to the home page, and a dedicated offline Download Syllabus button so students can save the verified syllabus to their devices."*
