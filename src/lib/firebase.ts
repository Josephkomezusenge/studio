
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    projectId: "kweza-power",
    appId: "1:1001184413342:web:bc3cd8fa4e233a1f805d8f",
    storageBucket: "kweza-power.firebasestorage.app",
    apiKey: "AIzaSyD8FZVSnCg49oJtpuWUosHimJd3kLLNTts",
    authDomain: "kweza-power.firebaseapp.com",
    messagingSenderId: "1001184413342",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
