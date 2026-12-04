import { useState, type FormEvent } from "react";
import { inTeam, useRows, type Me } from "../sponsors/data";
import { ErrorNote, useAction } from "../ui/action";
import { Modal } from "../ui/Modal";
import { createGroup, deleteGroup, renameGroup, setInGroup } from "./data";
import type { Group, TeamMember } from "./schemas";
import styles from "./teams.module.css";

type Person = TeamMember & { id: string };

export function Groups({ me }: { me: Me }) {
  const groups = useRows<Group>(inTeam(me, "groups"), { field: "name" });
  const members = useRows<TeamMember>(inTeam(me, "members"), undefined, { field: "status", value: "approved" });
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const add = useAction();
  // Kept here, not in the dialog: the dialog closes as soon as the group disappears.
  const remove = useAction();

  // A group can still list people who have since left or been turned off; only approved members show.
  const approved = (members.rows ?? [])
    .filter((m) => m.status === "approved")
    .sort((a, b) => a.name.localeCompare(b.name));
  const current = groups.rows?.find((g) => g.id === editing);
  const loading = groups.rows === null || members.rows === null;
  const error = groups.error || members.error;

  async function create(event: FormEvent) {
    event.preventDefault();
    if (await add.run(() => createGroup(me.teamId, name))) setName("");
  }

  return (
    <>
      <h2>Groups</h2>
      <p>Groups organise people. They do not change what anyone can see.</p>
      <ErrorNote message={error || remove.error} />
      {me.isMod && (
        <>
          <form className={styles.inline} onSubmit={create}>
            <label>New group name
              <input value={name} required maxLength={60} placeholder="Business, Build, Outreach"
                onChange={(e) => setName(e.target.value)} />
            </label>
            <button className="primary" disabled={add.busy}>Add group</button>
          </form>
          <ErrorNote message={add.error} />
        </>
      )}
      {loading && !error && <p className="muted">Loading…</p>}
      {!loading && groups.rows?.length === 0 && <p>No groups yet.</p>}
      {!loading && (
        <ul className="plain">
          {groups.rows?.map((g) => {
            const inside = approved.filter((m) => g.memberIds.includes(m.id));
            return (
              <li key={g.id}>
                <h3>{g.name}</h3>
                {inside.length === 0 ? (
                  <p className="muted">Nobody yet.</p>
                ) : (
                  <p>{inside.map((m) => (m.id === me.uid ? `${m.name} (You)` : m.name)).join(", ")}</p>
                )}
                {me.isMod && (
                  <button aria-label={`Edit ${g.name}`} onClick={() => setEditing(g.id)}>Edit</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Modal open={me.isMod && !!current} onClose={() => setEditing(null)} title={`Edit ${current?.name ?? "group"}`}>
        {current && (
          <>
            <GroupEditor key={current.id} teamId={me.teamId} group={current} approved={approved} />
            <p>
              <button className="danger" disabled={remove.busy}
                onClick={() => {
                  if (!confirm(`Delete the group ${current.name}? Its people stay on the team.`)) return;
                  setEditing(null);
                  remove.run(() => deleteGroup(me.teamId, current.id));
                }}>
                Delete group
              </button>
            </p>
          </>
        )}
      </Modal>
    </>
  );
}

function GroupEditor({ teamId, group, approved }: { teamId: string; group: Group; approved: Person[] }) {
  const rename = useAction();
  const toggle = useAction();
  const [saved, setSaved] = useState(false);

  return (
    <>
      {/* The key refills the field when someone else renames the group. */}
      <form key={group.name} className={styles.inline}
        onSubmit={async (event) => {
          event.preventDefault();
          const next = String(new FormData(event.currentTarget).get("name") ?? "");
          setSaved(false);
          setSaved(await rename.run(() => renameGroup(teamId, group.id, next)));
        }}>
        <label>Group name<input name="name" required maxLength={60} defaultValue={group.name} /></label>
        <button disabled={rename.busy}>Rename</button>
      </form>
      <ErrorNote message={rename.error} />
      {saved && <p role="status">Saved.</p>}

      <fieldset>
        <legend>Members in this group</legend>
        {/* Not disabled while saving: each tick is its own change, and disabling would drop keyboard focus. */}
        {approved.map((m) => (
          <label key={m.id} className="check">
            <input type="checkbox" checked={group.memberIds.includes(m.id)}
              onChange={(e) => {
                const inGroup = e.target.checked;
                toggle.run(() => setInGroup(teamId, group.id, m.id, inGroup));
              }} />
            {m.name}
          </label>
        ))}
      </fieldset>
      <ErrorNote message={toggle.error} />
    </>
  );
}
