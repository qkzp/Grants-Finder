import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "./firebase-config";

export const firebaseReady = firebaseConfig.apiKey !== "";

const app = firebaseReady ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
const firestore = app ? getFirestore(app) : null;

/** Only call from screens that are shown when firebaseReady is true. */
export function db() {
  if (!firestore) throw new Error("Firebase is not configured.");
  return firestore;
}

export async function signInWithGoogle(): Promise<void> {
  if (!auth) return;
  await signInWithPopup(auth, new GoogleAuthProvider());
}

export async function signOutNow(): Promise<void> {
  if (auth) await signOut(auth);
}
