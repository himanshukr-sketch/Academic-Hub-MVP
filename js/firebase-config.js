/**
 * Academic Hub - Firebase Configuration & SDK Initialization
 *
 * Uses Firebase Modular Web SDK (v10+) via official ES Module CDN imports
 * to preserve the zero-build Vanilla HTML/CSS/JS architecture.
 *
 * Project: academic-hub-mvp
 * Services initialized for Phase 1: Firebase App, Authentication, and Cloud Firestore.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyAEdZYwtUONcpqU2WPMbEo2wxK7cEpYZdc",
  authDomain: "academic-hub-mvp.firebaseapp.com",
  projectId: "academic-hub-mvp",
  storageBucket: "academic-hub-mvp.firebasestorage.app",
  messagingSenderId: "408562378022",
  appId: "1:408562378022:web:76f11e46837f18c1580de7"
};

/**
 * Checks whether the Firebase Web App placeholders have been replaced
 * with real project credentials from the Firebase Console.
 */
export function isFirebaseConfigured() {
  return (
    Boolean(firebaseConfig.apiKey) &&
    !firebaseConfig.apiKey.startsWith("YOUR_") &&
    Boolean(firebaseConfig.appId) &&
    !firebaseConfig.appId.startsWith("YOUR_")
  );
}

// Initialize Firebase App and Phase 1 services (Auth + Firestore)
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
