import { useEffect, useState } from "react";
import styles from "./App.module.css";
import { AccountPage } from "./auth/AccountPage";
import { signOutNow } from "./firebase";
import { GrantFinder } from "./grants/GrantFinder";
import { useSession } from "./session";
import { TeamsArea } from "./teams/TeamsArea";

/** Hash routing: GitHub Pages has no server to rewrite deep links. */
function useRoute(): string {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => setHash(location.hash);
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);
  return hash.replace(/^#\/?/, "");
}

export function App() {
  const route = useRoute();
  const session = useSession();
  const [section] = route.split("/");
  const signedIn = session.state === "signed-in" || session.state === "unverified";
  // "off" means Firebase is not configured yet: the sign-in screen explains that, so the link still goes there.
  const notSignedIn = session.state === "off" || session.state === "signed-out";

  return (
    <>
      <header className={styles.header}>
        <a className={styles.brand} href="#/">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path fill="currentColor" fillRule="evenodd" d="M12 1 21.5 6.5v11L12 23l-9.5-5.5v-11Zm0 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
          </svg>
          FIRST Grant Finder
        </a>
        <nav className={styles.nav} aria-label="Sections">
          <a href="#/" aria-current={section === "teams" || section === "account" ? undefined : "page"}>Grants</a>
          <a href="#/teams" aria-current={section === "teams" ? "page" : undefined}>Teams</a>
        </nav>
        {notSignedIn && section !== "account" && <a className={styles.signIn} href="#/account">Sign in</a>}
        {signedIn && <button onClick={() => signOutNow()}>Sign out</button>}
      </header>
      <main className={styles.main}>
        {section === "account" ? <AccountPage session={session} />
          : section === "teams" ? <TeamsArea session={session} route={route} />
          : (
            <>
              {notSignedIn && <p className={styles.prompt}><a href="#/account">Sign in to join or create a team.</a></p>}
              <GrantFinder session={session} />
            </>
          )}
      </main>
    </>
  );
}
