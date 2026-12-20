import { initializeApp, cert } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getMessaging } from "firebase/messaging";
import { getFunctions } from "firebase/functions";
import { getDatabase } from "firebase/database";
import {
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import { onValue, ref } from "firebase/database";

// Firebase configuration - use environment variables
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
let app;
let auth;
let db;
let storage;
let messaging;
let functions;
let dbRealtime;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  messaging = getMessaging(app);
  functions = getFunctions(app);
  
  // Realtime Database for online status
  dbRealtime = getDatabase(app);
} catch (error) {
  console.error("Firebase initialization error:", error);
  throw error;
}

// Export initialized services
export {
  app,
  auth,
  db,
  storage,
  messaging,
  functions,
  dbRealtime,
  GoogleAuthProvider,
  getAuth,
  getFirestore,
  getStorage,
  getMessaging,
  getFunctions,
  getDatabase,
  cert,
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onValue,
  ref,
};