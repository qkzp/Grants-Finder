import { useState } from "react";
import { ZodError } from "zod";

// One message for every way a sign-in can be refused, so it does not show which emails have accounts.
const BAD_SIGN_IN = "That email and password did not work.";
const WEAK_PASSWORD = "Choose a stronger password of at least 8 characters.";

const MESSAGES: Record<string, string> = {
  "permission-denied": "You do not have permission to do that.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/unauthorized-domain": "This web address is not authorised in Firebase Authentication yet.",
  "auth/invalid-credential": BAD_SIGN_IN,
  "auth/user-not-found": BAD_SIGN_IN,
  "auth/wrong-password": BAD_SIGN_IN,
  "auth/user-disabled": BAD_SIGN_IN,
  "auth/email-already-in-use": "That email is already in use. Sign in or reset the password.",
  "auth/weak-password": WEAK_PASSWORD,
  "auth/password-does-not-meet-requirements": WEAK_PASSWORD,
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Could not connect. Check your internet and try again.",
  "auth/account-exists-with-different-credential": "That email signs in another way. Use your password instead.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
  "auth/operation-not-allowed": "That sign-in method is not switched on yet.",
  "auth/invalid-email": "Enter a valid email address.",
};

function describe(error: unknown): string {
  if (error instanceof ZodError) return error.issues[0]?.message ?? "Check the form.";
  const code = (error as { code?: string })?.code;
  if (code && Object.hasOwn(MESSAGES, code)) return MESSAGES[code];
  return error instanceof Error ? error.message : "Something went wrong.";
}

/** Runs one write at a time and keeps the message to show when it fails. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(work: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      await work();
      return true;
    } catch (e) {
      setError(describe(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

export function ErrorNote({ message }: { message: string }) {
  return message ? <p className="error" role="alert">{message}</p> : null;
}
