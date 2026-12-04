import { todayInNewYork } from "@core/grants/dates";
import { useState, type FormEvent } from "react";
import { ErrorNote, useAction } from "../ui/action";
import { Modal } from "../ui/Modal";
import { addAward, addPayment, deleteAward, inTeam, removePayment, saveAward, useRows, type Me } from "./data";
import { downloadCsv } from "./export";
import {
  KINDS,
  KIND_LABEL,
  STAGES,
  STAGE_LABEL,
  dollars,
  parseDollars,
  type Award,
  type AwardInput,
  type Company,
} from "./schemas";

const received = (a: Award) => a.payments.reduce((sum, p) => sum + p.amountCents, 0);

export function Money({ me }: { me: Me }) {
  const awards = useRows<Award>(inTeam(me, "awards"));
  const companies = useRows<Company>(inTeam(me, "companies"), { field: "name" });
  const [editing, setEditing] = useState<string | "new" | null>(null);

  const rows = awards.rows ?? [];
  const committed = rows.filter((a) => a.stage === "committed").reduce((s, a) => s + a.pledgedCents, 0);
  const total = rows.reduce((s, a) => s + received(a), 0);
  const current = rows.find((a) => a.id === editing);

  return (
    <>
      <h2>Money</h2>
      <ErrorNote message={awards.error || companies.error} />
      <p><strong>{dollars(committed)}</strong> committed · <strong>{dollars(total)}</strong> received</p>
      <div className="row">
        <button className="primary" disabled={!companies.rows?.length} onClick={() => setEditing("new")}>Add a sponsorship or grant</button>
        <button disabled={!rows.length}
          onClick={() => downloadCsv("money.csv",
            ["Company", "Type", "Program", "Season", "Stage", "Pledged", "Received", "In kind", "Apply by", "Report due"],
            rows.map((a) => [a.companyName, KIND_LABEL[a.kind], a.title, a.season, STAGE_LABEL[a.stage], dollars(a.pledgedCents), dollars(received(a)), a.inKind, a.applyBy, a.reportDue]))}>
          Download CSV
        </button>
      </div>
      {companies.rows?.length === 0 && <p>Add a company first.</p>}
      {awards.rows === null && !awards.error && <p className="muted">Loading…</p>}
      <ul className="plain">
        {rows.map((a) => (
          <li key={a.id}>
            <strong>{a.companyName}</strong>{a.title && ` · ${a.title}`}
            <div className="muted">
              {KIND_LABEL[a.kind]} · {STAGE_LABEL[a.stage]} · pledged {dollars(a.pledgedCents)} · received {dollars(received(a))}
              {a.applyBy && ` · apply by ${a.applyBy}`}
              {a.reportDue && ` · report due ${a.reportDue}`}
            </div>
            <button onClick={() => setEditing(a.id)}>Open</button>
          </li>
        ))}
      </ul>
      <Modal open={editing !== null} onClose={() => setEditing(null)}
        title={editing === "new" ? "Add a sponsorship or grant" : current?.companyName ?? "Removed"}>
        {editing === "new" && <AwardForm me={me} companies={companies.rows ?? []} onDone={() => setEditing(null)} />}
        {current && (
          <>
            <AwardForm me={me} companies={companies.rows ?? []} award={current} onDone={() => setEditing(null)} />
            <Payments me={me} award={current} />
          </>
        )}
      </Modal>
    </>
  );
}

function AwardForm({ me, companies, award, onDone }: { me: Me; companies: Company[]; award?: Award; onDone: () => void }) {
  const action = useAction();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const ok = await action.run(async () => {
      const pledgedCents = text("pledged").trim() ? parseDollars(text("pledged")) : 0;
      if (pledgedCents === null) throw new Error("Enter the pledged amount like 1500 or 1500.00.");
      const company = companies.find((c) => c.id === text("companyId"));
      const input = {
        companyId: text("companyId"),
        companyName: company?.name ?? award?.companyName ?? "",
        kind: text("kind"), title: text("title"), season: text("season"), stage: text("stage"),
        pledgedCents, inKind: text("inKind"), applyBy: text("applyBy"), reportDue: text("reportDue"), notes: text("notes"),
      } as AwardInput;
      await (award ? saveAward(me, award.id, input) : addAward(me, input));
    });
    if (ok) onDone();
  }

  return (
    <form onSubmit={submit}>
      <div className="fields">
        <label>Company
          <select name="companyId" defaultValue={award?.companyId} required>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>Type
          <select name="kind" defaultValue={award?.kind}>{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select>
        </label>
        <label>Program name<input name="title" maxLength={200} defaultValue={award?.title} /></label>
        <label>Season<input name="season" maxLength={40} defaultValue={award?.season} placeholder="2026-2027" /></label>
        <label>Stage
          <select name="stage" defaultValue={award?.stage}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}</select>
        </label>
        <label>Pledged ($)<input name="pledged" inputMode="decimal" defaultValue={award ? String(award.pledgedCents / 100) : ""} /></label>
        <label>Apply by<input name="applyBy" type="date" defaultValue={award?.applyBy} /></label>
        <label>Report due<input name="reportDue" type="date" defaultValue={award?.reportDue} /></label>
        <label className="wide">In-kind items<input name="inKind" maxLength={500} defaultValue={award?.inKind} /></label>
        <label className="wide">Notes<textarea name="notes" rows={3} maxLength={4000} defaultValue={award?.notes} /></label>
      </div>
      <ErrorNote message={action.error} />
      <div className="row">
        <button className="primary" disabled={action.busy}>{award ? "Save changes" : "Add"}</button>
        {award && me.isMod && award.payments.length === 0 && (
          <button type="button" className="danger"
            onClick={async () => confirm("Delete this entry?") && (await action.run(() => deleteAward(me, award.id))) && onDone()}>
            Delete
          </button>
        )}
      </div>
    </form>
  );
}

function Payments({ me, award }: { me: Me; award: Award }) {
  const action = useAction();
  return (
    <>
      <h3>Payments received</h3>
      {award.payments.length === 0 && <p className="muted">None yet.</p>}
      <ul className="plain">
        {award.payments.map((p, i) => (
          <li key={i}>
            {p.receivedOn || "Date unknown"} · {dollars(p.amountCents)} {p.method}
            {me.isMod && (
              <button className="danger"
                onClick={() => confirm("Remove this payment?") && action.run(() => removePayment(me, award.id, award.payments.filter((_, j) => j !== i)))}>
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {award.stage !== "committed" ? (
        <p className="muted">Set the stage to Committed and save before recording a payment.</p>
      ) : (
        <form onSubmit={async (event) => {
          event.preventDefault();
          const formElement = event.currentTarget;
          const form = new FormData(formElement);
          const ok = await action.run(() => addPayment(me, award.id, {
            amountCents: parseDollars(String(form.get("amount"))) ?? 0,
            receivedOn: String(form.get("receivedOn")),
            method: String(form.get("method")),
          }));
          if (ok) formElement.reset();
        }}>
          <div className="fields">
            <label>Amount ($)<input name="amount" inputMode="decimal" required /></label>
            <label>Received on<input name="receivedOn" type="date" required defaultValue={todayInNewYork()} /></label>
            <label>Method<input name="method" maxLength={60} placeholder="Check" /></label>
          </div>
          <button disabled={action.busy}>Record payment</button>
        </form>
      )}
      <ErrorNote message={action.error} />
    </>
  );
}
