import { useRef, useState, type FormEvent, type RefObject } from "react";
import { inTeam, useRows, type Me } from "../sponsors/data";
import { ErrorNote, useAction } from "../ui/action";
import { removeMember, renameTeam, setMember } from "./data";
import { ROLE_LABEL, inviteLink, type TeamMember } from "./schemas";
import styles from "./teams.module.css";

export function Members({ me }: { me: Me }) {
  // The rules only let mods list people who are waiting or turned off.
  const { rows, error } = useRows<TeamMember>(
    inTeam(me, "members"), undefined, me.isMod ? undefined : { field: "status", value: "approved" },
  );
  // Kept here, not in each row: a row can disappear before the server has answered.
  const action = useAction();

  const sorted = [...(rows ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  const requests = sorted.filter((m) => m.status === "pending");
  const people = sorted.filter((m) => m.status === "approved" || (me.isMod && m.status === "disabled"));

  /** Runs the write, after asking first when there is a question. */
  const act = (work: () => Promise<unknown>, question?: string) => {
    if (!question || confirm(question)) action.run(work);
  };

  return (
    <>
      <h2>Members</h2>
      <ErrorNote message={error || action.error} />
      {me.isMod && <Invite teamId={me.teamId} />}
      {rows === null && !error && <p className="muted">Loading…</p>}

      {me.isMod && requests.length > 0 && (
        <>
          <h3>Join requests</h3>
          <ul className="plain">
            {requests.map((m) => (
              <li key={m.id}>
                <strong>{m.name}</strong>
                <div className="muted">{m.email}</div>
                <div className="row">
                  <button className="primary" disabled={action.busy} aria-label={`Approve ${m.name}`}
                    onClick={() => act(() => setMember(me.teamId, m.id, { status: "approved" }))}>
                    Approve
                  </button>
                  <button className="danger" disabled={action.busy} aria-label={`Turn down ${m.name}`}
                    onClick={() => act(() => removeMember(me.teamId, m.id), `Turn down ${m.name} (${m.email})?`)}>
                    Turn down
                  </button>
                  <button className="danger" disabled={action.busy} aria-label={`Block ${m.name}`}
                    onClick={() => act(() => setMember(me.teamId, m.id, { status: "disabled" }),
                      `Block ${m.name} (${m.email})? They cannot ask again until you turn them on.`)}>
                    Block
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {rows !== null && (
        <>
          <h3>On the team</h3>
          <ul className="plain">
            {people.map((m) => (
              <li key={m.id}>
                <strong>{m.name}</strong>
                {m.id === me.uid && " (You)"}
                <div className="muted">
                  {ROLE_LABEL[m.role]}
                  {m.status === "disabled" && " · access turned off"}
                  {m.email && ` · ${m.email}`}
                </div>
                {me.isMod && m.id !== me.uid && (
                  <div className="row">
                    {m.role === "mod" ? (
                      <button disabled={action.busy} aria-label={`Make member: ${m.name}`}
                        onClick={() => act(() => setMember(me.teamId, m.id, { role: "member" }),
                          `Make ${m.name} a member? They will no longer be able to manage the team.`)}>
                        Make member
                      </button>
                    ) : (
                      <button disabled={action.busy} aria-label={`Make mod: ${m.name}`}
                        onClick={() => act(() => setMember(me.teamId, m.id, { role: "mod" }),
                          `Make ${m.name} a mod? Mods can manage everyone on the team, including you.`)}>
                        Make mod
                      </button>
                    )}
                    {m.status === "disabled" ? (
                      <button disabled={action.busy} aria-label={`Turn on access for ${m.name}`}
                        onClick={() => act(() => setMember(me.teamId, m.id, { status: "approved" }))}>
                        Turn on
                      </button>
                    ) : (
                      <button disabled={action.busy} aria-label={`Turn off access for ${m.name}`}
                        onClick={() => act(() => setMember(me.teamId, m.id, { status: "disabled" }),
                          `Turn off access for ${m.name}? They will not be able to open the team until it is turned on.`)}>
                        Turn off access
                      </button>
                    )}
                    <button className="danger" disabled={action.busy} aria-label={`Remove ${m.name}`}
                      onClick={() => act(() => removeMember(me.teamId, m.id),
                        `Remove ${m.name} from the team? To come back, they have to ask to join again.`)}>
                      Remove
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {me.isMod && <Rename teamId={me.teamId} />}
    </>
  );
}

function Invite({ teamId }: { teamId: string }) {
  const link = useRef<HTMLInputElement>(null);
  const code = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");

  async function copy(field: RefObject<HTMLInputElement | null>, what: string) {
    const input = field.current;
    if (!input) return;
    try {
      // navigator.clipboard is missing on insecure addresses and some in-app browsers.
      await navigator.clipboard.writeText(input.value);
      setNote(`${what} copied.`);
    } catch {
      input.focus();
      input.select();
      setNote(`Could not copy. The ${what.toLowerCase()} is selected, so copy it yourself.`);
    }
  }

  return (
    <>
      <h3>Invite people</h3>
      <p>Share the link or the code. A mod approves each request.</p>
      <div className={styles.inline}>
        <label>Invite link<input ref={link} readOnly value={inviteLink(teamId)} onFocus={(e) => e.target.select()} /></label>
        <button onClick={() => copy(link, "Link")}>Copy link</button>
      </div>
      <div className={styles.inline}>
        <label>Team code<input ref={code} readOnly value={teamId} onFocus={(e) => e.target.select()} /></label>
        <button onClick={() => copy(code, "Code")}>Copy code</button>
      </div>
      <p role="status">{note}</p>
    </>
  );
}

function Rename({ teamId }: { teamId: string }) {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const action = useAction();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    if (await action.run(() => renameTeam(teamId, name))) {
      setName("");
      setSaved(true);
    }
  }

  return (
    <>
      <h3>Rename team</h3>
      <form className={styles.inline} onSubmit={submit}>
        <label>New team name
          <input value={name} required maxLength={80}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }} />
        </label>
        <button disabled={action.busy}>Rename</button>
      </form>
      <ErrorNote message={action.error} />
      {saved && <p role="status">Saved.</p>}
    </>
  );
}
