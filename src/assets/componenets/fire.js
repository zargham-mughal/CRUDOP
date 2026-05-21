// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyArI4FcJuXVUkT6caTGVvPw1in0KZUWYsU",
    authDomain: "blog-crud-fc1d2.firebaseapp.com",
    projectId: "blog-crud-fc1d2",
    storageBucket: "blog-crud-fc1d2.firebasestorage.app",
    messagingSenderId: "65149847242",
    appId: "1:65149847242:web:12c339925ae85844371633",
    measurementId: "G-08306HK374"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);