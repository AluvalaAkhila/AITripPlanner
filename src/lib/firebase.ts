// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  projectId: "studio-2434718697-55448",
  appId: "1:636528200860:web:4a419550a96d42f16ef159",
  apiKey: "AIzaSyAX8rb4xWTL01hBoAwQIxSp9aQv4MuyKw4",
  authDomain: "studio-2434718697-55448.firebaseapp.com",
  messagingSenderId: "636528200860",
};


// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export { app };
