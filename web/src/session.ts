import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { auth, db } from "./firebase";
import { memberSchema, type Member } from "./sponsors/schemas";

export type Session =
  | { state: "off" } // Firebase not configured
  | { state: "loading" }
  | { state: "signed-out" }
  | { state: "error"; message: string }
  | { state: "signed-in"; user: User; member: Member };

/** Signed-in Google user plus their membership document, which an admin controls. */
export function useSession(): Session {
  const [session, setSession] = useState<Session>(auth ? { state: "loading" } : { state: "off" });

  useEffect(() => {
    if (!auth) return;
    let stopMember: (() => void) | undefined;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopMember?.();
      stopMember = undefined;
      if (!user) return setSession({ state: "signed-out" });
      setSession({ state: "loading" });
      const ref = doc(db(), "users", user.uid);
      const fail = (error: Error) => setSession({ state: "error", message: error.message });
      stopMember = onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) {
            // First sign-in: ask to join. Rules only allow a pending member to be created.
            setDoc(ref, {
              name: (user.displayName || user.email || "Member").slice(0, 100),
              email: user.email ?? "",
              role: "member",
              status: "pending",
              createdAt: serverTimestamp(),
            }).catch(fail);
            return;
          }
          const parsed = memberSchema.safeParse(snap.data());
          if (!parsed.success) return setSession({ state: "error", message: "Your member record is malformed." });
          setSession({ state: "signed-in", user, member: parsed.data });
        },
        fail,
      );
    });
    return () => {
      stopMember?.();
      stopAuth();
    };
  }, []);

  return session;
}
