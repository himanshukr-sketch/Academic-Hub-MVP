/**
 * Academic Hub - Central Academic Database
 * 
 * This file acts as our local database for the MVP.
 * It stores structured academic data for colleges, courses, branches,
 * semesters, subject lists, faculty verification records, and unit-wise syllabus content.
 * 
 * Simple, vanilla JavaScript object format for easy explanation during project viva.
 */

const ACADEMIC_DATA = {
  colleges: [
    { id: "eng-main", name: "School of Engineering & Technology (Main Campus)" },
    { id: "eng-city", name: "City Engineering Campus" }
  ],
  
  courses: [
    { id: "btech", name: "B.Tech" }
  ],

  branches: [
    { id: "aiml", name: "AI/ML", courseId: "btech" },
    { id: "cse", name: "Computer Science & Engineering", courseId: "btech" }
  ],

  semesters: [
    { id: 1, name: "Semester 1" },
    { id: 2, name: "Semester 2" }
  ],

  subjects: [
    // --- SEMESTER 1 SUBJECTS (Exact match with wireframe.pdf) ---
    {
      id: "chemistry",
      order: 3,
      name: "Chemistry",
      code: "CH101",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Chemistry Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Applied Chemistry",
        lastUpdated: "12/10/2024",
        academicYear: "2024–2025",
        version: "v2.4 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Chemistry Syllabus – Semester 1",
        courseCode: "CH101",
        credits: "4 Credits (L-T-P: 3-1-0)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Atomic and Molecular Structure",
            description: "Fundamental concepts of atomic orbitals, bonding models, and molecular symmetry.",
            topics: [
              "Schrodinger equation for atomic and molecular models",
              "Molecular orbital theory of homonuclear and heteronuclear diatomic molecules",
              "Band structure of solids and bonding in metals and semiconductors",
              "Crystal field theory, d-orbital splitting, and magnetic properties"
            ]
          },
          {
            unitNumber: 2,
            title: "Spectroscopic Techniques and Applications",
            description: "Analytical tools for identifying molecular structures and monitoring reactions.",
            topics: [
              "Principles of vibrational (IR) and rotational spectroscopy",
              "UV-Visible absorption and fluorescence spectroscopy basics",
              "Beer-Lambert law, chromophores, and auxochromes",
              "Nuclear magnetic resonance (NMR) spectroscopy and chemical shift interpretation"
            ]
          },
          {
            unitNumber: 3,
            title: "Intermolecular Forces and Potential Energy Surfaces",
            description: "Thermodynamics and physical interactions governing molecular systems.",
            topics: [
              "Ionic, dipolar, and van der Waals interactions in gaseous and liquid phases",
              "Equations of state of real gases and critical phenomenon",
              "Potential energy surfaces (PES) and transition state theory",
              "Solvation energy, hydrophobic interactions, and colloidal stabilization"
            ]
          },
          {
            unitNumber: 4,
            title: "Stereochemistry and Organic Reactions",
            description: "3D molecular geometry and key synthesis pathways.",
            topics: [
              "Representations of 3D structures: Newman, Fischer, and Sawhorse projections",
              "Chirality, enantiomers, diastereomers, and optical activity measurement",
              "Conformational analysis of cyclohexane and substituted derivatives",
              "Synthesis pathways for essential pharmaceuticals (Aspirin, Paracetamol)"
            ]
          }
        ]
      }
    },
    {
      id: "dsa",
      order: 1,
      name: "Data Structures and Algorithms",
      code: "CS101",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Data Structures and Algorithms Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Computer Science & Engineering",
        lastUpdated: "15/10/2024",
        academicYear: "2024–2025",
        version: "v3.1 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Data Structures and Algorithms Syllabus – Semester 1",
        courseCode: "CS101",
        credits: "4 Credits (L-T-P: 3-0-2)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Introduction to Algorithm Analysis & Arrays",
            description: "Foundational algorithm performance metrics and linear memory structures.",
            topics: [
              "Asymptotic notations: Big O, Omega, Theta",
              "1D and 2D Array memory representation and pointer arithmetic",
              "Searching: Linear search, binary search and complexity",
              "Sorting fundamentals: Insertion sort, bubble sort, selection sort"
            ]
          },
          {
            unitNumber: 2,
            title: "Stacks, Queues and Linked Lists",
            description: "Dynamic linear data structures and core abstract data types.",
            topics: [
              "Singly, doubly, and circular linked lists implementation",
              "Stack operations: push, pop, peek and applications in recursion",
              "Infix to postfix conversion and expression evaluation",
              "Linear queue, circular queue, and priority queue implementations"
            ]
          },
          {
            unitNumber: 3,
            title: "Trees and Hierarchical Structures",
            description: "Non-linear data structures, binary trees, and balanced trees.",
            topics: [
              "Binary tree traversals: Inorder, Preorder, Postorder",
              "Binary Search Tree (BST) operations: insertion, deletion, lookup",
              "AVL Tree rotations and height balancing",
              "Binary heap and priority queue implementation"
            ]
          },
          {
            unitNumber: 4,
            title: "Graphs, Hashing and Basic Algorithms",
            description: "Graph representations, pathfinding, and collision resolution techniques.",
            topics: [
              "Graph representations: Adjacency matrix and adjacency list",
              "Graph traversals: Breadth-First Search (BFS) and Depth-First Search (DFS)",
              "Minimum Spanning Trees: Kruskal's and Prim's algorithms",
              "Hash tables, hash functions, and collision handling techniques"
            ]
          }
        ]
      }
    },
    {
      id: "webdev",
      order: 2,
      name: "Web Development",
      code: "IT102",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Web Development Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Information Technology",
        lastUpdated: "10/10/2024",
        academicYear: "2024–2025",
        version: "v2.0 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Web Development Syllabus – Semester 1",
        courseCode: "IT102",
        credits: "3 Credits (L-T-P: 2-0-2)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Semantic HTML5 and Modern CSS3",
            description: "Structuring web content and crafting responsive, accessible layouts.",
            topics: [
              "Semantic HTML tags, accessibility (a11y), and document outline",
              "CSS Box model, positioning, flexbox, and CSS grid systems",
              "Media queries and mobile-first responsive design principles",
              "Modern CSS variables and wireframe prototyping styles"
            ]
          },
          {
            unitNumber: 2,
            title: "Core JavaScript and DOM Manipulation",
            description: "Client-side interactivity and Document Object Model manipulation.",
            topics: [
              "JavaScript syntax: ES6 let/const, arrow functions, template literals",
              "DOM selection, traversal, and event handling",
              "Single Page Application concepts and URL Hash Routing",
              "Local storage and browser state management"
            ]
          },
          {
            unitNumber: 3,
            title: "Asynchronous JavaScript and APIs",
            description: "Handling asynchronous data and external services.",
            topics: [
              "Promises, async/await, and error handling",
              "Fetch API and handling JSON responses",
              "Modular JavaScript code organization",
              "Form validation and dynamic UI updates"
            ]
          },
          {
            unitNumber: 4,
            title: "Version Control and Web Deployment",
            description: "Collaborative development and live website hosting.",
            topics: [
              "Git version control fundamentals: commit, branch, merge",
              "GitHub repositories and documentation best practices",
              "Static site hosting on GitHub Pages / Vercel",
              "Cross-browser testing and web performance basics"
            ]
          }
        ]
      }
    },
    {
      id: "maths",
      order: 4,
      name: "Mathematics",
      code: "MA101",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Mathematics Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Mathematics",
        lastUpdated: "08/10/2024",
        academicYear: "2024–2025",
        version: "v2.1 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Mathematics Syllabus – Semester 1",
        courseCode: "MA101",
        credits: "4 Credits (L-T-P: 3-1-0)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Linear Algebra & Matrices",
            description: "Vector spaces, matrix decompositions, and eigenvalues.",
            topics: [
              "Vector spaces, linear independence, basis and dimension",
              "Matrix rank, system of linear equations, Gauss elimination",
              "Eigenvalues, eigenvectors, and Cayley-Hamilton theorem",
              "Diagonalization and orthogonal transformations"
            ]
          },
          {
            unitNumber: 2,
            title: "Differential Calculus",
            description: "Functions of single and several variables.",
            topics: [
              "Rolle's theorem, Mean Value Theorems, Taylor and Maclaurin series",
              "Partial differentiation, total derivative, chain rule",
              "Maxima and minima of functions of several variables",
              "Lagrange multipliers method"
            ]
          },
          {
            unitNumber: 3,
            title: "Integral Calculus & Multiple Integrals",
            description: "Integration techniques and multidimensional integrals.",
            topics: [
              "Definite integrals and improper integrals evaluation",
              "Beta and Gamma functions and applications",
              "Double and triple integrals in Cartesian and polar coordinates",
              "Applications to area, volume, and center of mass"
            ]
          },
          {
            unitNumber: 4,
            title: "Ordinary Differential Equations",
            description: "First and higher-order linear differential equations.",
            topics: [
              "First order exact and linear differential equations",
              "Higher order linear equations with constant coefficients",
              "Method of variation of parameters",
              "Engineering applications in physical systems"
            ]
          }
        ]
      }
    },
    {
      id: "english",
      order: 5,
      name: "English and Communication",
      code: "HS101",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "English and Communication Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Humanities",
        lastUpdated: "05/10/2024",
        academicYear: "2024–2025",
        version: "v1.9 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "English and Communication Syllabus – Semester 1",
        courseCode: "HS101",
        credits: "2 Credits (L-T-P: 2-0-0)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Foundations of Professional Communication",
            description: "Verbal, non-verbal, and visual communication principles.",
            topics: [
              "Communication models, barriers, and strategies to overcome noise",
              "Active listening, note-taking, and critical comprehension",
              "Professional register, tone, and audience analysis",
              "Cross-cultural and inclusive communication"
            ]
          },
          {
            unitNumber: 2,
            title: "Technical Writing & Documentation",
            description: "Clarity, conciseness, and precision in technical documents.",
            topics: [
              "Structuring project reports, proposals, and summaries",
              "Technical email etiquette and professional correspondence",
              "Writing concise user manuals and feature specifications",
              "Referencing, citations, and avoiding academic plagiarism"
            ]
          },
          {
            unitNumber: 3,
            title: "Grammar, Vocabulary & Syntax",
            description: "Strengthening grammatical precision for engineering discourse.",
            topics: [
              "Subject-verb agreement, tenses, and sentence voice",
              "Collocations, idioms, and technical terminology",
              "Coherence, cohesion, and paragraph transition devices",
              "Common syntactic pitfalls in formal writing"
            ]
          },
          {
            unitNumber: 4,
            title: "Oral Presentation & Viva Skills",
            description: "Delivering confident project reviews and technical demonstrations.",
            topics: [
              "Structuring a 5-minute technical slide presentation",
              "Handling Q&A and viva voce examinations calmly",
              "Body language, eye contact, and voice modulation",
              "Group discussions and collaborative technical debates"
            ]
          }
        ]
      }
    },
    {
      id: "constitution",
      order: 6,
      name: "Constitution",
      code: "HS102",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Constitution of India Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Humanities & Social Sciences",
        lastUpdated: "04/10/2024",
        academicYear: "2024–2025",
        version: "v1.5 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Constitution Syllabus – Semester 1",
        courseCode: "HS102",
        credits: "1 Credit (Mandatory Non-Credit/Credit)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Historical Background & Preamble",
            description: "Origins and philosophical foundation of the Constitution.",
            topics: [
              "Making of the Constitution and Constituent Assembly debates",
              "Philosophical foundation and the Preamble",
              "Salient features of the Indian Constitution",
              "Union and its territory; citizenship principles"
            ]
          },
          {
            unitNumber: 2,
            title: "Fundamental Rights and Duties",
            description: "Citizen rights, remedies, and moral responsibilities.",
            topics: [
              "Right to Equality, Freedom, and Protection against Exploitation",
              "Right to Freedom of Religion and Cultural/Educational Rights",
              "Constitutional Remedies under Article 32 and Article 226",
              "Fundamental Duties and Directive Principles of State Policy"
            ]
          },
          {
            unitNumber: 3,
            title: "Union and State Government Machinery",
            description: "Executive, legislative, and judicial structures.",
            topics: [
              "President, Prime Minister, and Council of Ministers",
              "Parliament: Lok Sabha, Rajya Sabha, and legislative process",
              "State Executive: Governor and Chief Minister",
              "Supreme Court and High Courts: Judicial review and autonomy"
            ]
          },
          {
            unitNumber: 4,
            title: "Emergency Provisions and Amendments",
            description: "Special powers, federal balance, and local governance.",
            topics: [
              "National, State, and Financial Emergency provisions",
              "Constitutional Amendment procedures (Article 368)",
              "Basic Structure doctrine and judicial precedents",
              "73rd and 74th Amendments: Panchayats and Municipalities"
            ]
          }
        ]
      }
    },
    {
      id: "proddev",
      order: 7,
      name: "Product Development",
      code: "PD101",
      semesterId: 1,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Product Development Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Management & Innovation",
        lastUpdated: "14/10/2024",
        academicYear: "2024–2025",
        version: "v2.2 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Product Development Syllabus – Semester 1",
        courseCode: "PD101",
        credits: "3 Credits (L-T-P: 2-1-0)",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Problem Identification & User Research",
            description: "Discovering real user pain points and validating student needs.",
            topics: [
              "Identifying user friction in academic and campus workflows",
              "Conducting structured user interviews and observational research",
              "Translating qualitative feedback into problem statements",
              "Target persona definition and user empathy mapping"
            ]
          },
          {
            unitNumber: 2,
            title: "Feature Brainstorming & MoSCoW Prioritisation",
            description: "Scoping an MVP and ranking features based on evidence.",
            topics: [
              "Feature generation: diverging on 15–20 product features",
              "MoSCoW framework: Must Have, Should Have, Could Have, Won't Have",
              "Mapping user interview evidence directly to core features",
              "Defining a sharp, defensible one-line MVP scope"
            ]
          },
          {
            unitNumber: 3,
            title: "User Journeys, User Flows & Wireframing",
            description: "Mapping step-by-step journeys and building low-fidelity wireframes.",
            topics: [
              "Designing linear user journeys and error/alternative paths",
              "Paper sketching and low-fidelity interface exploration",
              "Digital wireframing in Figma with clear information hierarchy",
              "Planning seamless screen-to-screen navigation and breadcrumbs"
            ]
          },
          {
            unitNumber: 4,
            title: "Prototyping, Usability Testing & Iteration",
            description: "Testing prototypes with real users and building working MVPs.",
            topics: [
              "Conducting usability tests with representative target users",
              "Incorporating user feedback into immediate product revisions",
              "Translating wireframes into a functional, live web product",
              "Preparing for project reviews, demonstrations, and viva defense"
            ]
          }
        ]
      }
    },

    // --- SEMESTER 2 SUBJECTS (To validate the Interviewee 1 semester switch feature) ---
    {
      id: "python",
      order: 1,
      name: "Python Programming & AI Basics",
      code: "CS201",
      semesterId: 2,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Python Programming Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of AI & Data Science",
        lastUpdated: "20/10/2024",
        academicYear: "2024–2025",
        version: "v1.0 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Python Programming & AI Basics – Semester 2",
        courseCode: "CS201",
        credits: "4 Credits",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Python Core Fundamentals",
            topics: ["Variables, data types, control flow", "Functions, modules, and packaging"]
          },
          {
            unitNumber: 2,
            title: "Data Manipulation with NumPy & Pandas",
            topics: ["Array operations and vectorized math", "Dataframes, cleaning, and transformation"]
          }
        ]
      }
    },
    {
      id: "physics",
      order: 2,
      name: "Applied Physics",
      code: "PH201",
      semesterId: 2,
      branchId: "aiml",
      courseId: "btech",
      documentName: "Applied Physics Syllabus",
      verification: {
        isVerified: true,
        statusText: "Faculty Verified – Current Version",
        verifiedBy: "Faculty",
        facultyDepartment: "Department of Physics",
        lastUpdated: "18/10/2024",
        academicYear: "2024–2025",
        version: "v1.0 (Current)"
      },
      statusExplanation: {
        facultyVerified: "A faculty member has checked this syllabus.",
        currentVersion: "This is the latest version available."
      },
      syllabus: {
        title: "Applied Physics Syllabus – Semester 2",
        courseCode: "PH201",
        credits: "4 Credits",
        effectiveYear: "Academic Session 2024–2025",
        units: [
          {
            unitNumber: 1,
            title: "Wave Optics & Quantum Mechanics",
            topics: ["Interference, diffraction, polarization", "De Broglie hypothesis and wave equations"]
          }
        ]
      }
    }
  ]
};

// --- DATA ACCESS HELPER FUNCTIONS ---

/**
 * Returns subjects filtered by semester, branch, and course.
 */
function getSubjects(courseId = "btech", branchId = "aiml", semesterId = 1) {
  return ACADEMIC_DATA.subjects
    .filter(sub => sub.courseId === courseId && sub.branchId === branchId && sub.semesterId === Number(semesterId))
    .sort((a, b) => a.order - b.order);
}

/**
 * Finds a specific subject by its unique ID.
 */
function getSubjectById(subjectId) {
  return ACADEMIC_DATA.subjects.find(sub => sub.id === subjectId) || null;
}

/**
 * Returns semester metadata by ID.
 */
function getSemesterById(semId) {
  return ACADEMIC_DATA.semesters.find(s => s.id === Number(semId)) || { id: 1, name: "Semester 1" };
}

/**
 * Returns branch metadata by ID.
 */
function getBranchById(branchId) {
  return ACADEMIC_DATA.branches.find(b => b.id === branchId) || { id: "aiml", name: "AI/ML" };
}

/**
 * Returns college metadata by ID.
 */
function getCollegeById(collegeId) {
  return ACADEMIC_DATA.colleges.find(c => c.id === collegeId) || ACADEMIC_DATA.colleges[0];
}
