import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

function requireEnv(value: string | undefined, name: string): string {
  const v = (value ?? "").trim();
  if (!v) {
    // eslint-disable-next-line no-console
    console.error(
      `[Firebase config] Missing environment variable: ${name}. ` +
        `Vite did not substitute your .env.local values. ` +
        `Check that you run Vite from the project root and that variables are prefixed with VITE_.`
    );
    throw new Error(`[Firebase config] Missing environment variable: ${name}`);
  }
  return v;
}

const validatedFirebaseConfig = {
  apiKey: requireEnv(firebaseConfig.apiKey, "VITE_FIREBASE_API_KEY"),
  authDomain: requireEnv(firebaseConfig.authDomain, "VITE_FIREBASE_AUTH_DOMAIN"),
  projectId: requireEnv(firebaseConfig.projectId, "VITE_FIREBASE_PROJECT_ID"),
  databaseURL: requireEnv(firebaseConfig.databaseURL, "VITE_FIREBASE_DATABASE_URL"),
  storageBucket: requireEnv(firebaseConfig.storageBucket, "VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: requireEnv(
    firebaseConfig.messagingSenderId,
    "VITE_FIREBASE_MESSAGING_SENDER_ID"
  ),
  appId: requireEnv(firebaseConfig.appId, "VITE_FIREBASE_APP_ID"),
};

export const app = initializeApp(validatedFirebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const functions = getFunctions(app, "europe-west1");

if (import.meta.env.VITE_USE_EMULATOR === "true") {
  connectFunctionsEmulator(functions, "localhost", 5001);
}

