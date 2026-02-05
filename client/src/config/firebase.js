// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCUPmxfhr-KNy9Q3L4E7VKrvo-uhZSihYA",
    authDomain: "antigravity-skill-orbit.firebaseapp.com",
    projectId: "antigravity-skill-orbit",
    storageBucket: "antigravity-skill-orbit.firebasestorage.app",
    messagingSenderId: "83792751102",
    appId: "1:83792751102:web:7ad74ae7c357a5195db8af"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);

export { auth, googleProvider, db };
