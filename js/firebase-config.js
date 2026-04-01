// Firebase SDK Imports (Modular)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-analytics.js";

// Your web app's Firebase configuration
// REPLACE THESE WITH YOUR ACTUAL FIREBASE PROJECT CREDENTIALS
const firebaseConfig = {
  apiKey: "AIzaSyCM5kqnzH9Qc--SMJNhl82kUUl-7ytfQYE",
  authDomain: "interviewproai-745cf.firebaseapp.com",
  projectId: "interviewproai-745cf",
  storageBucket: "interviewproai-745cf.firebasestorage.app",
  messagingSenderId: "573552963770",
  appId: "1:573552963770:web:0eb2928d254bd49f205283",
  measurementId: "G-91JNDV89E1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

console.log("Firebase Initialized Successfully.");

export { auth, db, analytics };
