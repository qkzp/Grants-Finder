import { firebaseReady, signInWithGoogle } from "../firebase";
import type { Session } from "../session";
import { ErrorNote, useAction } from "../ui/action";
import { Companies, CompanyDetail } from "./Companies";
import type { Me } from "./data";
import { Members } from "./Members";
import { Money } from "./Money";

export function SponsorTracker({ session, route }: { session: Session; route: string }) {
  const signIn = useAction();
  if (!firebaseReady || session.state === "off") {
    return (
      <>
        <h1>Sponsor tracker</h1>
        <p>The tracker is not switched on yet. The site owner needs to add the Firebase project settings.</p>
      </>
    );
  }
  if (session.state === "loading") return <p className="muted">Loading…</p>;
  if (session.state === "error") return <p className="error" role="alert">{session.message}</p>;
  if (session.state === "signed-out") {
    return (
      <>
        <h1>Sponsor tracker</h1>
        <p>Sign in with Google to see your team’s sponsors.</p>
        <button className="primary" disabled={signIn.busy} onClick={() => signIn.run(signInWithGoogle)}>Sign in with Google</button>
        <ErrorNote message={signIn.error} />
      </>
    );
  }
  if (session.member.status !== "approved") {
    return (
      <>
        <h1>Sponsor tracker</h1>
        <p>
          {session.member.status === "pending"
            ? "Your request to join is waiting for a team admin."
            : "Your access has been turned off. Ask a team admin."}
        </p>
        <p className="muted">Signed in as {session.member.email}</p>
      </>
    );
  }

  const me: Me = { uid: session.user.uid, name: session.member.name, isAdmin: session.member.role === "admin" };
  const [, section = "companies", id] = route.split("/");
  return (
    <>
      <h1>Sponsor tracker</h1>
      <nav className="row" aria-label="Sponsor sections">
        <a href="#/sponsors/companies">Companies</a>
        <a href="#/sponsors/money">Money</a>
        {me.isAdmin && <a href="#/sponsors/members">Members</a>}
      </nav>
      {section === "money" ? <Money me={me} />
        : section === "members" && me.isAdmin ? <Members me={me} />
        : section === "companies" && id ? <CompanyDetail key={id} me={me} id={id} />
        : <Companies me={me} />}
    </>
  );
}
