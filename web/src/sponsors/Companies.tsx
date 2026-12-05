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
  NO_REPLY_DAYS,
  STATUS_LABEL,
  dollars,
  nameKey,
  parseDollars,
  type Company,
  type CompanyInput,
  type Outreach,
  type OutreachInput,
} from "./schemas";

const EMPTY: CompanyInput = {
  name: "", website: "", contactName: "", contactEmail: "", contactPhone: "",
  notes: "", status: "planned", followUpOn: "", packetSentOn: "", tier: "", amountCents: 0,
};

/** "2026-12-01" plus n days, as a date string. */
function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Packet went out at least NO_REPLY_DAYS ago and the company is still on "Packet sent". */
const noReply = (c: Company, today: string) =>
  c.status === "packet_sent" && !!c.packetSentOn && addDays(c.packetSentOn, NO_REPLY_DAYS) <= today;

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
      <label>Packet sent on<input name="packetSentOn" type="date" defaultValue={value.packetSentOn ?? ""} /></label>
      <label>Follow up on<input name="followUpOn" type="date" defaultValue={value.followUpOn} /></label>
      <label>Tier<input name="tier" maxLength={60} defaultValue={value.tier ?? ""} placeholder="Gold, Silver, Bronze…" /></label>
      <label>Amount they’re giving ($)<input name="amount" inputMode="decimal" defaultValue={value.amountCents ? String(value.amountCents / 100) : ""} placeholder="0" /></label>
      <label className="wide">Notes<textarea name="notes" rows={5} maxLength={4000} defaultValue={value.notes} /></label>
    </div>
  );
}

function readCompany(form: FormData): CompanyInput {
  const input = Object.fromEntries(
    Object.keys(EMPTY).filter((key) => key !== "amountCents").map((key) => [key, String(form.get(key) ?? "")]),
  ) as unknown as CompanyInput;
  const amount = String(form.get("amount") ?? "").trim();
  input.amountCents = amount ? (parseDollars(amount) ?? Number.NaN) : 0;
  // Moving a company to "Packet sent" starts the no-reply clock today unless a date was given.
  if (input.status === "packet_sent" && !input.packetSentOn) input.packetSentOn = todayInNewYork();
  return input;
}

const GROUPS: { key: string; label: string; test: (c: Company, today: string) => boolean }[] = [
  { key: "not-emailed", label: "Haven’t received the email", test: (c) => c.status === "planned" },
  { key: "contacted", label: "Contacted", test: (c) => c.status !== "planned" },
  { key: "packet", label: "Packet sent", test: (c) => c.status === "packet_sent" },
  { key: "no-reply", label: `No response ${NO_REPLY_DAYS}+ days after packet`, test: noReply },
  { key: "accepted", label: "Accepted", test: (c) => c.status === "sponsored" },
  { key: "declined", label: "Declined", test: (c) => c.status === "declined" },
];

export function Companies({ me }: { me: Me }) {
  const { rows, error } = useRows<Company>(inTeam(me, "companies"), { field: "name" });
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState("");
  const [mine, setMine] = useState(false);
  const [group, setGroup] = useState("");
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

  const groupTest = GROUPS.find((g) => g.key === group)?.test;
  const accepted = (rows ?? []).filter((c) => c.status === "sponsored");
  const visible = (rows ?? []).filter(
    (c) => (!mine || c.claimedBy === me.uid) && (!groupTest || groupTest(c, today)) && c.name.toLowerCase().includes(filter.trim().toLowerCase()),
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
      {rows && rows.length > 0 && (
        <div className="row" role="group" aria-label="Show companies by stage">
          <button aria-pressed={group === ""} className={group === "" ? "primary" : ""} onClick={() => setGroup("")}>All ({rows.length})</button>
          {GROUPS.map((g) => (
            <button key={g.key} aria-pressed={group === g.key} className={group === g.key ? "primary" : ""} onClick={() => setGroup(g.key)}>
              {g.label} ({rows.filter((c) => g.test(c, today)).length})
            </button>
          ))}
        </div>
      )}
      {accepted.length > 0 && (
        <p><strong>Accepted total:</strong> {dollars(accepted.reduce((sum, c) => sum + (c.amountCents ?? 0), 0))} from {accepted.length} {accepted.length === 1 ? "company" : "companies"}</p>
      )}
      <div className="row">
        <button className="primary" onClick={() => setAdding(true)}>Add a company</button>
        <button disabled={!rows?.length}
          onClick={() => downloadCsv("companies.csv",
            ["Company", "Website", "Contact", "Email", "Phone", "Status", "Packet sent", "Tier", "Amount", "Follow up", "Claimed by", "Notes"],
            visible.map((c) => [c.name, c.website, c.contactName, c.contactEmail, c.contactPhone, STATUS_LABEL[c.status], c.packetSentOn ?? "", c.tier ?? "", c.amountCents ? dollars(c.amountCents) : "", c.followUpOn, c.claimedByName, c.notes]))}>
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
              {noReply(c, today) && <strong> · no response since {c.packetSentOn}</strong>}
              {c.tier && ` · ${c.tier} tier`}
              {c.amountCents ? ` · ${dollars(c.amountCents)}` : ""}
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
