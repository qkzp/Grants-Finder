/** Everything under #/teams: sign-in first, then the team list or one team's pages. */
import { lazy, Suspense } from "react";
import { AccountPage } from "../auth/AccountPage";
import type { Account, Session } from "../session";
import { Companies, CompanyDetail } from "../sponsors/Companies";
import type { Me } from "../sponsors/data";
import { Money } from "../sponsors/Money";
import { ErrorNote } from "../ui/action";
import { useMyTeams } from "./data";
import { Groups } from "./Groups";
import { Members } from "./Members";
import styles from "./teams.module.css";
import { TeamsHome } from "./TeamsHome";

// The spreadsheet readers are only downloaded by people who open this screen.
const Import = lazy(() => import("../sponsors/Import"));

export function TeamsArea({ session, route }: { session: Session; route: string }) {
  if (session.state === "off") {
    return (
      <>
        <h1>Teams</h1>
        <p>Teams need an account, and accounts are not switched on yet on this site.</p>
        <p><a className={styles.back} href="#/account">Sign-in details</a></p>
      </>
    );
  }
  if (session.state !== "signed-in") return <AccountPage session={session} />;
  const [, first = "", second = "", third = ""] = route.split("/");
  if (!first || first === "join") return <TeamsHome account={session.account} joinCode={first === "join" ? second : ""} />;
  return <TeamPage key={first} account={session.account} teamId={first} section={second || "companies"} id={third} />;
}

function TeamPage({ account, teamId, section, id }: { account: Account; teamId: string; section: string; id: string }) {
  const { teams, error } = useMyTeams(account.uid);
  const mine = teams?.find((t) => t.teamId === teamId);
  const back = <p><a className={styles.back} href="#/teams">All your teams</a></p>;

  if (error) return <>{back}<ErrorNote message={error} /></>;
  if (!teams || (mine && (mine.team === undefined || mine.member === undefined))) return <p className="muted">Loading…</p>;
  if (!mine?.team || mine.member?.status !== "approved") {
    return <>{back}<p>You do not have access to this team. If you asked to join, a mod still has to approve you.</p></>;
  }

  const me: Me = { teamId, uid: account.uid, name: mine.member.name, isMod: mine.member.role === "mod" };
  const tab = (name: string, label: string) => (
    <a href={`#/teams/${teamId}/${name}`} aria-current={section === name ? "page" : undefined}>{label}</a>
  );
  return (
    <>
      {back}
      <h1>{mine.team.name}</h1>
      <nav className={styles.tabs} aria-label="Team sections">
        {tab("companies", "Sponsors")}
        {tab("money", "Money")}
        {tab("members", "Members")}
        {tab("groups", "Groups")}
        {me.isMod && tab("import", "Import")}
      </nav>
      {section === "money" ? <Money me={me} />
        : section === "members" ? <Members me={me} />
        : section === "groups" ? <Groups me={me} />
        : section === "import" && me.isMod ? <Suspense fallback={<p className="muted">Loading…</p>}><Import me={me} /></Suspense>
        : id ? <CompanyDetail key={id} me={me} id={id} />
        : <Companies me={me} />}
    </>
  );
}
