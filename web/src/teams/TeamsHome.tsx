import { useEffect, useState, type FormEvent } from "react";
import type { Account } from "../session";
import { ErrorNote, useAction } from "../ui/action";
import { createTeam, findTeam, forgetTeam, leaveTeam, requestToJoin, useMyTeams, type MyTeam } from "./data";
import { ROLE_LABEL, parseTeamCode, type Team } from "./schemas";
import styles from "./teams.module.css";

export function TeamsHome({ account, joinCode }: { account: Account; joinCode: string }) {
  const { teams, error } = useMyTeams(account.uid);
  // Kept here, not in each row: a row can disappear before the server has answered.
  const action = useAction();
  // An invite link puts joining first. The key restarts the form when the link changes.
  const join = <JoinTeam key={joinCode} account={account} joinCode={joinCode} teams={teams} />;
  const sorted = [...(teams ?? [])].sort((a, b) => (a.team?.name ?? "").localeCompare(b.team?.name ?? ""));

  return (
    <>
      <h1>Teams</h1>
      {joinCode && join}

      <h2>Your teams</h2>
      <ErrorNote message={error || action.error} />
      {teams === null && !error && <p className="muted">Loading…</p>}
      {teams?.length === 0 && <p>You are not on a team yet.</p>}
      <ul className="plain">
        {sorted.map((t) => (
          <TeamRow key={t.teamId} uid={account.uid} mine={t} busy={action.busy} run={action.run} />
        ))}
      </ul>

      {!joinCode && join}
      <CreateTeam account={account} />
    </>
  );
}

function TeamRow({ uid, mine, busy, run }: {
  uid: string;
  mine: MyTeam;
  busy: boolean;
  run: (work: () => Promise<unknown>) => Promise<boolean>;
}) {
  const { teamId, team, member } = mine;
  if (team === undefined || member === undefined) return <li className="muted">Loading…</li>;

  const name = team?.name ?? "Unknown team";
  const hide = (
    <button disabled={busy} aria-label={`Hide ${name}`} onClick={() => run(() => forgetTeam(uid, teamId))}>Hide</button>
  );

  if (!team || !member) {
    return (
      <li>
        <strong>{name}</strong>
        <p>{team ? "You were removed, or your request was turned down." : "This team cannot be found."}</p>
        {hide}
      </li>
    );
  }
  if (member.status === "pending") {
    return (
      <li>
        <strong>{name}</strong>
        <p>Waiting for a mod to approve you.</p>
        <button disabled={busy} aria-label={`Cancel request to join ${name}`}
          onClick={() => run(() => leaveTeam(uid, teamId))}>
          Cancel request
        </button>
      </li>
    );
  }
  if (member.status === "disabled") {
    return (
      <li>
        <strong>{name}</strong>
        <p>Your access is turned off.</p>
        {hide}
      </li>
    );
  }
  return (
    <li>
      <a className={styles.name} href={`#/teams/${teamId}/companies`}><strong>{name}</strong></a>
      <div className="muted">{ROLE_LABEL[member.role]}</div>
      {member.role === "mod" ? (
        <div className="muted">To leave, another mod has to make you a member first.</div>
      ) : (
        <button className="danger" disabled={busy} aria-label={`Leave ${name}`}
          onClick={() => {
            if (confirm(`Leave ${name}? To come back, a mod has to approve you again.`)) run(() => leaveTeam(uid, teamId));
          }}>
          Leave
        </button>
      )}
    </li>
  );
}

function JoinTeam({ account, joinCode, teams }: { account: Account; joinCode: string; teams: MyTeam[] | null }) {
  const [input, setInput] = useState(joinCode);
  const [found, setFound] = useState<Team | null>(null);
  const find = useAction();
  const send = useAction();

  function lookUp(value: string) {
    setFound(null);
    return find.run(async () => {
      const code = parseTeamCode(value);
      if (!code) throw new Error("That is not a team code or invite link.");
      const team = await findTeam(code);
      if (!team) throw new Error("No team has that code. Check it with a mod.");
      setFound(team);
    });
  }

  // Someone arriving by invite link sees the team's name straight away.
  useEffect(() => {
    if (joinCode) lookUp(joinCode);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    lookUp(input);
  }

  const mine = found ? teams?.find((t) => t.teamId === found.id) : undefined;
  const status = mine?.member?.status;

  return (
    <section>
      <h2>Join a team</h2>
      <form className={styles.inline} onSubmit={submit}>
        <label>Team code or invite link
          <input value={input} required autoComplete="off" autoCapitalize="none" spellCheck={false}
            onChange={(e) => {
              setInput(e.target.value);
              setFound(null);
            }} />
        </label>
        <button disabled={find.busy}>Find team</button>
      </form>
      <ErrorNote message={find.error} />

      {found && (
        <div role="status">
          {teams === null || (mine && mine.member === undefined) ? (
            <p className="muted">Loading…</p>
          ) : status === "approved" ? (
            <p>You are already on <a href={`#/teams/${found.id}/companies`}>{found.name}</a>.</p>
          ) : status === "pending" ? (
            <p>You have asked to join <strong>{found.name}</strong>. A mod has to approve you.</p>
          ) : status === "disabled" ? (
            <p>Your access to <strong>{found.name}</strong> is turned off. Ask a mod.</p>
          ) : (
            <>
              <p>Ask to join <strong>{found.name}</strong>? Its mods will see your name and email.</p>
              <div className="row">
                <button className="primary" disabled={send.busy}
                  onClick={() => send.run(() => requestToJoin(account, found.id))}>
                  Ask to join
                </button>
                <button onClick={() => setFound(null)}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}
      <ErrorNote message={send.error} />
    </section>
  );
}

function CreateTeam({ account }: { account: Account }) {
  const [name, setName] = useState("");
  const action = useAction();

  async function submit(event: FormEvent) {
    event.preventDefault();
    let teamId = "";
    const done = await action.run(async () => {
      teamId = await createTeam(account, name);
    });
    if (done) location.hash = `#/teams/${teamId}/members`;
  }

  return (
    <section>
      <h2>Create a team</h2>
      <p>You will be its first mod.</p>
      <form className={styles.inline} onSubmit={submit}>
        <label>Team name<input value={name} required maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
        <button disabled={action.busy}>Create team</button>
      </form>
      <ErrorNote message={action.error} />
    </section>
  );
}
