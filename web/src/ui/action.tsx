import { useState } from "react";
import { ZodError } from "zod";

function describe(error: unknown): string {
  if (error instanceof ZodError) return error.issues[0]?.message ?? "Check the form.";
  const code = (error as { code?: string })?.code;
  if (code === "permission-denied") return "You do not have permission to do that.";
  if (code === "auth/popup-closed-by-user") return "Sign-in was cancelled.";
  if (code === "auth/unauthorized-domain") return "This web address is not authorised in Firebase Authentication yet.";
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
