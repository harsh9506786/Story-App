import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDICbxRUOwXSi67lKhokQ1sthMihDknFMk",
  authDomain: "storyverse-3a0f9.firebaseapp.com",
  projectId: "storyverse-3a0f9",
  storageBucket: "storyverse-3a0f9.firebasestorage.app",
  messagingSenderId: "373086563499",
  appId: "1:373086563499:web:011eb3232336eeb86a9bee",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export default app;