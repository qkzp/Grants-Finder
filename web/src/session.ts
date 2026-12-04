import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import { auth, db } from "./firebase";

/** Who is signed in. Team roles are separate: see teams/data.ts. */
export interface Account {
  uid: string;
  name: string;
  email: string;
}

export type Session =
  | { state: "off" } // Firebase not configured
  | { state: "loading" }
  | { state: "signed-out" }
  /** An email account that has not clicked its link yet. `refresh` answers whether it now has. */
  | { state: "unverified"; user: User; refresh: () => Promise<boolean> }
  | { state: "error"; message: string }
  /** isSiteAdmin: may approve community grant submissions. */
  | { state: "signed-in"; account: Account; isSiteAdmin: boolean };

export function useSession(): Session {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session>(auth ? { state: "loading" } : { state: "off" });
  const [checks, setChecks] = useState(0);

  const refresh = useCallback(async () => {
    const current = auth?.currentUser;
    if (!current) return false;
    await current.reload();
    if (!current.emailVerified) return false;
    // The database rules read the token, which still says unverified until it is renewed.
    await current.getIdToken(true);
    setChecks((n) => n + 1);
    return true;
  }, []);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      if (!next) setSession({ state: "signed-out" });
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    if (!user.emailVerified) return setSession({ state: "unverified", user, refresh });
    let current = true;
    setSession({ state: "loading" });
    const account: Account = {
      uid: user.uid,
      name: (user.displayName || user.email || "Member").slice(0, 100),
      email: user.email ?? "",
    };
    // A token issued before the link was clicked still says unverified, and the rules go by the token.
    const readAdmin = async () => {
      if (!(await user.getIdTokenResult()).claims.email_verified) await user.getIdToken(true);
      return getDoc(doc(db(), "admins", user.uid));
    };
    readAdmin().then(
      (snap) => current && setSession({ state: "signed-in", account, isSiteAdmin: snap.exists() }),
      (error: Error) => current && setSession({ state: "error", message: error.message }),
    );
    return () => {
      current = false;
    };
  }, [user, checks, refresh]);

  return session;
}
