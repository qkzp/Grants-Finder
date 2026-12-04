import { todayInNewYork } from "@core/grants/dates";
import { useState, type FormEvent } from "react";
import { ErrorNote, useAction } from "../ui/action";
import { Modal } from "../ui/Modal";
import { addCompany, deleteCompany, inTeam, logOutreach, saveCompany, setClaim, useRows, type Me } from "./data";
import { downloadCsv } from "./export";
import {
  CHANNELS,
  CHANNEL_LABEL,
  STATUSES,
  STATUS_LABEL,
  nameKey,
  type Company,
  type CompanyInput,
  type Outreach,
  type OutreachInput,
} from "./schemas";

const EMPTY: CompanyInput = {
  name: "", website: "", contactName: "", contactEmail: "", contactPhone: "",
  notes: "", status: "planned", followUpOn: "",
};

function CompanyFields({ value }: { value: CompanyInput }) {
  return (
    <div className="fields">
      <label>Company name<input name="name" required maxLength={200} defaultValue={value.name} /></label>
      <label>Website<input name="website" maxLength={500} defaultValue={value.website} placeholder="example.com" /></label>
      <label>Contact name<input name="contactName" maxLength={200} defaultValue={value.contactName} /></label>
      <label>Contact email<input name="contactEmail" type="email" maxLength={200} defaultValue={value.contactEmail} /></label>
      <label>Contact phone<input name="contactPhone" type="tel" maxLength={60} defaultValue={value.contactPhone} /></label>
      <label>Status
        <select name="status" defaultValue={value.status}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </label>
      <label>Follow up on<input name="followUpOn" type="date" defaultValue={value.followUpOn} /></label>
      <label className="wide">Notes<textarea name="notes" rows={5} maxLength={4000} defaultValue={value.notes} /></label>
    </div>
  );
}

const readCompany = (form: FormData) =>
  Object.fromEntries(Object.keys(EMPTY).map((key) => [key, String(form.get(key) ?? "")])) as CompanyInput;

export function Companies({ me }: { me: Me }) {
  const { rows, error } = useRows<Company>(inTeam(me, "companies"), { field: "name" });
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState("");
  const [mine, setMine] = useState(false);
  const action = useAction();
  const today = todayInNewYork();

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = readCompany(form);
    const same = rows?.find((c) => nameKey(c.name) === nameKey(input.name));
    if (same && !confirm(`"${same.name}" is already on the list. Add another anyway?`)) return;
    if (await action.run(() => addCompany(me, input, form.get("claim") === "on"))) setAdding(false);
  }

  const visible = (rows ?? []).filter(
    (c) => (!mine || c.claimedBy === me.uid) && c.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const due = (rows ?? []).filter((c) => c.followUpOn && c.followUpOn <= today && c.status !== "declined");

  return (
    <>
      <h2>Companies</h2>
      <ErrorNote message={error} />
      {due.length > 0 && (
        <p><strong>Follow up now:</strong>{" "}
          {due.map((c, i) => <span key={c.id}>{i > 0 && ", "}<a href={`#/teams/${me.teamId}/companies/${c.id}`}>{c.name}</a></span>)}
        </p>
      )}
      <div className="row">
        <button className="primary" onClick={() => setAdding(true)}>Add a company</button>
        <button disabled={!rows?.length}
          onClick={() => downloadCsv("companies.csv",
            ["Company", "Website", "Contact", "Email", "Phone", "Status", "Follow up", "Claimed by", "Notes"],
            visible.map((c) => [c.name, c.website, c.contactName, c.contactEmail, c.contactPhone, STATUS_LABEL[c.status], c.followUpOn, c.claimedByName, c.notes]))}>
          Download CSV
        </button>
        <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />Only mine</label>
      </div>
      <label>Find<input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} /></label>
      {rows === null && !error && <p className="muted">Loading…</p>}
      {rows?.length === 0 && (
        <p>No companies yet.{me.isMod && <> Add one, or <a href={`#/teams/${me.teamId}/import`}>import a spreadsheet</a>.</>}</p>
      )}
      <ul className="plain">
        {visible.map((c) => (
          <li key={c.id}>
            <a href={`#/teams/${me.teamId}/companies/${c.id}`}><strong>{c.name}</strong></a>
            <div className="muted">
              {STATUS_LABEL[c.status]}
              {c.claimedByName && ` · ${c.claimedByName} is handling it`}
              {c.followUpOn && ` · follow up ${c.followUpOn}`}
            </div>
          </li>
        ))}
      </ul>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a company">
        <form onSubmit={add}>
          <CompanyFields value={EMPTY} />
          <label className="check"><input type="checkbox" name="claim" defaultChecked />I’m handling this one</label>
          <ErrorNote message={action.error} />
          <button className="primary" disabled={action.busy}>Add company</button>
        </form>
      </Modal>
    </>
  );
}

export function CompanyDetail({ me, id }: { me: Me; id: string }) {
  const { rows, error } = useRows<Company>(inTeam(me, "companies"));
  const history = useRows<Outreach>(inTeam(me, "companies", id, "outreach"), { field: "occurredOn", direction: "desc" });
  const save = useAction();
  const log = useAction();
  const [saved, setSaved] = useState(false);

  if (error) return <ErrorNote message={error} />;
  if (!rows) return <p className="muted">Loading…</p>;
  const company = rows.find((c) => c.id === id);
  if (!company) return <p>That company is no longer on the list. <a href={`#/teams/${me.teamId}/companies`}>Back to companies</a></p>;

  return (
    <>
      <p><a href={`#/teams/${me.teamId}/companies`}>Back to companies</a></p>
      <h2>{company.name}</h2>
      <div className="row">
        <span>{company.claimedByName ? `${company.claimedByName} is handling this.` : "Nobody has claimed this."}</span>
        {!company.claimedBy && <button onClick={() => save.run(() => setClaim(me, id, true))}>Claim it</button>}
        {company.claimedBy && (company.claimedBy === me.uid || me.isMod) && (
          <button onClick={() => save.run(() => setClaim(me, id, false))}>Release claim</button>
        )}
      </div>

      {/* The key remounts the form when someone else saves, so it never shows stale values. */}
      <form key={JSON.stringify(readable(company))}
        onSubmit={async (event) => {
          event.preventDefault();
          const input = readCompany(new FormData(event.currentTarget));
          setSaved(await save.run(() => saveCompany(me, id, input)));
        }}>
        <CompanyFields value={company} />
        <ErrorNote message={save.error} />
        <button className="primary" disabled={save.busy}>Save changes</button>
        {saved && <span role="status"> Saved.</span>}
      </form>

      <h3>Log a contact</h3>
      <form onSubmit={async (event) => {
        event.preventDefault();
        const formElement = event.currentTarget;
        const input = Object.fromEntries(new FormData(formElement)) as unknown as OutreachInput;
        if (await log.run(() => logOutreach(me, id, input))) formElement.reset();
      }}>
        <div className="fields">
          <label>Date<input name="occurredOn" type="date" required defaultValue={todayInNewYork()} /></label>
          <label>How
            <select name="channel">{CHANNELS.map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}</select>
          </label>
          <label>Result
            <select name="status" defaultValue="contacted">{STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
          </label>
          <label className="wide">Note or pasted email<textarea name="note" rows={4} maxLength={20000} /></label>
        </div>
        <ErrorNote message={log.error} />
        <button disabled={log.busy}>Add to history</button>
      </form>

      <h3>History</h3>
      <ErrorNote message={history.error} />
      {history.rows?.length === 0 && <p className="muted">Nothing logged yet.</p>}
      <ul className="plain">
        {history.rows?.map((h) => (
          <li key={h.id}>
            <strong>{h.occurredOn}</strong> · {CHANNEL_LABEL[h.channel]} · {STATUS_LABEL[h.status]} · {h.recordedByName}
            <div style={{ whiteSpace: "pre-wrap" }}>{h.note}</div>
          </li>
        ))}
      </ul>
      {me.isMod && (
        <p><button className="danger" onClick={async () => {
          if (!confirm(`Delete ${company.name}? This cannot be undone.`)) return;
          if (await save.run(() => deleteCompany(me, id))) location.hash = `#/teams/${me.teamId}/companies`;
        }}>Delete company</button></p>
      )}
    </>
  );
}

const readable = (c: Company) => Object.keys(EMPTY).map((key) => c[key as keyof CompanyInput]);
