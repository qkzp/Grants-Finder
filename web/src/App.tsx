import { useEffect, useState } from "react";
import styles from "./App.module.css";
import { signInWithGoogle, signOutNow } from "./firebase";
import { GrantFinder } from "./grants/GrantFinder";
import { useSession } from "./session";
import { SponsorTracker } from "./sponsors/SponsorTracker";
import { ErrorNote, useAction } from "./ui/action";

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
  const sponsors = route.startsWith("sponsors");
  const signIn = useAction();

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
          <a href="#/" aria-current={sponsors ? undefined : "page"}>Grants</a>
          <a href="#/sponsors" aria-current={sponsors ? "page" : undefined}>Sponsors</a>
        </nav>
        {session.state === "signed-out" && (
          <button onClick={() => signIn.run(signInWithGoogle)} disabled={signIn.busy}>Sign in with Google</button>
        )}
        {session.state === "signed-in" && <button onClick={() => signOutNow()}>Sign out</button>}
      </header>
      <main className={styles.main}>
        <ErrorNote message={signIn.error} />
        {sponsors ? <SponsorTracker session={session} route={route} /> : <GrantFinder session={session} />}
      </main>
    </>
  );
}
