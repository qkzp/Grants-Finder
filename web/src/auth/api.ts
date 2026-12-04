/** Firebase Auth calls for email accounts. Google sign-in and sign-out live in ../firebase. */
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth } from "../firebase";

function requireAuth() {
  if (!auth) throw new Error("Accounts are not switched on yet.");
  return auth;
}

/**
 * The latest sign-up in this tab. Firebase reports the new user, and the sign-up form goes away,
 * before the verification email is sent, so the next screen asks here how sending went.
 */
let signUp: { email: string; linkSent: Promise<boolean> } | undefined;

/** Undefined when this address did not just sign up here. */
export function signUpLinkSent(email: string): Promise<boolean> | undefined {
  return signUp?.email === email.toLowerCase() ? signUp.linkSent : undefined;
}

/** Rejects only if no account was made. A failed email is reported by signUpLinkSent. */
export async function createAccount(name: string, email: string, password: string): Promise<void> {
  let report: (sent: boolean) => void = () => {};
  signUp = { email: email.toLowerCase(), linkSent: new Promise((resolve) => (report = resolve)) };
  let user: User;
  try {
    ({ user } = await createUserWithEmailAndPassword(requireAuth(), email, password));
  } catch (error) {
    signUp = undefined;
    throw error;
  }
  // The name goes first, so it is saved by the time anyone can click the link.
  // If saving it fails the email is still sent, and the app shows the address instead.
  await updateProfile(user, { displayName: name }).catch(() => {});
  await sendEmailVerification(user).then(
    () => report(true),
    () => report(false),
  );
}

export async function resendLink(user: User): Promise<void> {
  await sendEmailVerification(user);
  signUp = undefined;
}

export async function signIn(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(requireAuth(), email, password);
}

/** Succeeds whether or not the address has an account. */
export async function sendReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(requireAuth(), email);
  } catch (error) {
    // Only thrown when email enumeration protection is off in the Firebase project.
    if ((error as { code?: string }).code !== "auth/user-not-found") throw error;
  }
}
