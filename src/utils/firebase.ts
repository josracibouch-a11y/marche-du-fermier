import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBknuOL6mq6zLtdO7oTR0OObdPmtAMCkDU",
  authDomain: "studio-119182005-501f2.firebaseapp.com",
  projectId: "studio-119182005-501f2",
  storageBucket: "studio-119182005-501f2.firebasestorage.app",
  messagingSenderId: "155744130704",
  appId: "1:155744130704:web:2464513c8847d8d157ea15"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
