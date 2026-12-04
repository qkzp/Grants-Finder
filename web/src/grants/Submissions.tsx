import {
  FUNDING_LABELS,
  ORG_TYPE_LABELS,
  PROGRAM_LABELS,
  STAGE_LABELS,
  US_STATES,
} from "@core/grants/labels";
import { grantSubmissionSchema } from "@core/grants/submission";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { useEffect, useState, type FormEvent } from "react";
import { db } from "../firebase";
import type { Session } from "../session";
import { ErrorNote, useAction } from "../ui/action";
import { Modal } from "../ui/Modal";
import { parseSubmission } from "./data";

/** "Submit a grant" for any signed-in user, and the approval queue for admins. */
export function Submissions({ session }: { session: Session }) {
  const [adding, setAdding] = useState(false);
  if (session.state === "off") return null;
  if (session.state !== "signed-in") return <p className="muted"><a href="#/account">Sign in</a> to submit a grant.</p>;
  return (
    <>
      <p><button onClick={() => setAdding(true)}>Submit a grant</button></p>
      {session.isSiteAdmin && <Queue />}
      <Modal open={adding} onClose={() => setAdding(false)} title="Submit a grant">
        <SubmitForm uid={session.account.uid} />
      </Modal>
    </>
  );
}

function Checks({ name, legend, options }: { name: string; legend: string; options: Record<string, string> }) {
  return (
    <fieldset className="wide">
      <legend>{legend}</legend>
      <div className="row">
        {Object.entries(options).map(([value, label]) => (
          <label className="check" key={value}><input type="checkbox" name={name} value={value} />{label}</label>
        ))}
      </div>
    </fieldset>
  );
}

function SubmitForm({ uid }: { uid: string }) {
  const action = useAction();
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const amount = (name: string) => (text(name) ? Number(text(name)) : null);
    const lines = (name: string) => text(name).split("\n").map((s) => s.trim()).filter(Boolean);
    const ok = await action.run(async () => {
      const states = form.getAll("eligibleStates").map(String);
      const grant = grantSubmissionSchema.parse({
        title: text("title"),
        organization: text("organization"),
        description: text("description"),
        sourceChannel: "EXTERNAL_SPONSOR",
        amountDisplay: text("amountDisplay"),
        amountMin: amount("amountMin"),
        amountMax: amount("amountMax"),
        openDate: text("openDate"),
        dueDate: text("dueDate"),
        frequency: text("frequency"),
        eligiblePrograms: form.getAll("eligiblePrograms"),
        eligibleOrgTypes: form.getAll("eligibleOrgTypes"),
        eligibleTeamStages: form.getAll("eligibleTeamStages"),
        eligibleStates: states,
        fundingCategories: form.getAll("fundingCategories"),
        qualifications: lines("qualifications"),
        confirmationNeeded: [],
        allowedUses: lines("allowedUses"),
        applicationUrl: text("applicationUrl"),
        sourceUrl: text("sourceUrl"),
      });
      // Submitter contact details are not stored: approved records are publicly readable.
      const { submitterName, submitterEmail, website, ...publicGrant } = grant;
      await addDoc(collection(db(), "submissions"), {
        grant: { ...publicGrant, sourceUrl: grant.sourceUrl ?? grant.applicationUrl },
        status: "pending",
        submittedBy: uid,
        createdAt: serverTimestamp(),
      });
    });
    if (ok) setSent(true);
  }

  if (sent) return <p>Thank you. The grant appears once an admin approves it.</p>;
  return (
    <form onSubmit={submit}>
      <div className="fields">
        <label className="wide">Grant title<input name="title" required maxLength={160} /></label>
        <label>Sponsoring organization<input name="organization" required maxLength={120} /></label>
        <label>Award amount<input name="amountDisplay" required maxLength={80} placeholder="Up to $5,000" /></label>
        <label>Minimum (whole dollars)<input name="amountMin" type="number" min={0} step={1} /></label>
        <label>Maximum (whole dollars)<input name="amountMax" type="number" min={0} step={1} /></label>
        <label>Opens<input name="openDate" type="date" /></label>
        <label>Due<input name="dueDate" type="date" /></label>
        <label>Runs
          <select name="frequency" defaultValue="ANNUAL">
            <option value="ANNUAL">Every year</option>
            <option value="QUARTERLY">Every quarter</option>
            <option value="ROLLING">Any time</option>
          </select>
        </label>
        <label>State
          <select name="eligibleStates" multiple required size={6}>
            <option value="NATIONAL">Nationwide</option>
            {US_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
        </label>
        <label className="wide">Description<textarea name="description" required minLength={20} maxLength={2000} rows={4} /></label>
        <Checks name="eligiblePrograms" legend="Programs" options={PROGRAM_LABELS} />
        <Checks name="eligibleTeamStages" legend="Team stages" options={STAGE_LABELS} />
        <Checks name="eligibleOrgTypes" legend="Organization types" options={ORG_TYPE_LABELS} />
        <Checks name="fundingCategories" legend="Funding type" options={FUNDING_LABELS} />
        <label className="wide">Who qualifies (one per line)<textarea name="qualifications" rows={3} /></label>
        <label className="wide">What it pays for (one per line)<textarea name="allowedUses" rows={3} /></label>
        <label className="wide">Application link<input name="applicationUrl" type="url" required placeholder="https://" /></label>
        <label className="wide">Source link (if different)<input name="sourceUrl" type="url" placeholder="https://" /></label>
      </div>
      <ErrorNote message={action.error} />
      <button className="primary" disabled={action.busy}>Send for review</button>
    </form>
  );
}

/** Every other field that approving will publish. */
function Details({ grant }: { grant: NonNullable<ReturnType<typeof parseSubmission>> }) {
  const named = (values: string[], labels: Record<string, string>) => values.map((v) => labels[v] ?? v).join(", ");
  const link = (url: string) => <a href={url} target="_blank" rel="noreferrer">{url}</a>;
  const rows: [string, string][] = [
    ["Amounts", [grant.amountMin, grant.amountMax].map((n) => n ?? "none").join(" to ")],
    ["Opens", grant.openDate ?? "not given"],
    ["Due", grant.dueDate ?? "not given"],
    ["Runs", grant.frequency.toLowerCase()],
    ["Programs", named(grant.eligiblePrograms, PROGRAM_LABELS)],
    ["Team stages", named(grant.eligibleTeamStages, STAGE_LABELS)],
    ["Organization types", named(grant.eligibleOrgTypes, ORG_TYPE_LABELS)],
    ["States", grant.eligibleStates.join(", ")],
    ["Funding", named(grant.fundingCategories, FUNDING_LABELS)],
    ["Needs nonprofit", grant.requiresNonprofit ? "yes" : "no"],
    ["Who qualifies", grant.qualifications.join("; ") || "not given"],
    ["Pays for", grant.allowedUses.join("; ") || "not given"],
  ];
  return (
    <>
      {rows.map(([label, value]) => <div key={label}><strong>{label}:</strong> {value}</div>)}
      <div><strong>Apply:</strong> {link(grant.applicationUrl)}</div>
      <div><strong>Source:</strong> {link(grant.sourceUrl ?? grant.applicationUrl)}</div>
    </>
  );
}

function Queue() {
  const [pending, setPending] = useState<{ id: string; data: unknown }[]>([]);
  const action = useAction();
  useEffect(
    () =>
      onSnapshot(query(collection(db(), "submissions"), where("status", "==", "pending")), (snap) =>
        setPending(snap.docs.map((d) => ({ id: d.id, data: d.data().grant }))),
      ),
    [],
  );
  if (pending.length === 0) return null;
  return (
    <section>
      <h2>Waiting for approval</h2>
      <ErrorNote message={action.error} />
      <ul className="plain">
        {pending.map(({ id, data }) => {
          const grant = parseSubmission(data);
          return (
            <li key={id}>
              {grant ? (
                <>
                  <strong>{grant.title}</strong> · {grant.organization} · {grant.amountDisplay}
                  <p>{grant.description}</p>
                  <Details grant={grant} />
                </>
              ) : (
                <p className="error">This submission is malformed and cannot be approved.</p>
              )}
              <div className="row">
                <button className="primary" disabled={!grant || action.busy}
                  onClick={() => action.run(() => updateDoc(doc(db(), "submissions", id), { status: "approved" }))}>
                  Approve
                </button>
                <button className="danger" disabled={action.busy}
                  onClick={() => confirm("Delete this submission?") && action.run(() => deleteDoc(doc(db(), "submissions", id)))}>
                  Reject
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
