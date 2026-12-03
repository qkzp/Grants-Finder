import Link from "next/link";
import { notFound } from "next/navigation";
import { AwardFields } from "@/components/sponsors/money-award-fields";
import { nextDeadline } from "@/components/sponsors/money-dates";
import { SettingsActionForm } from "@/components/sponsors/settings-action-form";
import styles from "@/components/sponsors/money-screens.module.css";
import ui from "@/components/sponsors/settings-ui.module.css";
import { sponsorDb } from "@/lib/sponsors/db";
import { formatDate, KIND_LABEL, shownTitle, STAGE_LABEL } from "@/lib/sponsors/labels";
import { formatMoney } from "@/lib/sponsors/money";
import { getSettings, listAwards, listTiers, paymentsFor } from "@/lib/sponsors/queries";
import { requirePage } from "@/lib/session";
import { addPaymentAction, removeAward, removePayment, saveAward } from "../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default async function MoneyDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const db = sponsorDb();
  const [award] = await listAwards(db, { id });
  if (!award) notFound();
  const payments = await paymentsFor(db, id);
  const settings = await getSettings(db);
  const tiers = await listTiers(db);
  const admin = user.role === "admin";
  const money = (c: number) => formatMoney(c, settings.currency);
  const deadline = nextDeadline(award, settings.today);
  const grant = award.kind === "grant";
  const committed = award.stage === "committed";

  return (
    <div className={ui.stack}>
      <section className={ui.stack}>
        <Link href={`/sponsors/money?kind=${award.kind}`}>All {grant ? "grants" : "sponsorships"}</Link>
        <h1><Link href={`/sponsors/companies/${award.organization_id}`}>{award.orgName}</Link></h1>
        <div className={ui.row}>
          <span>{[shownTitle(award.title), KIND_LABEL[award.kind], award.season].filter(Boolean).join(", ")}</span>
          <span className={`${ui.status} ${ui[award.stage]}`}>{STAGE_LABEL[award.stage]}</span>
        </div>
        {deadline && <p className={`${styles.deadline} ${styles[deadline.state]}`}>{deadline.text}</p>}
        {deadline?.state === "overdue" && (
          <p className={ui.muted + " " + ui.small}>
            {committed
              ? "Already sent the report? Under Details, change the report date to the next one or clear it."
              : "Already applied or heard back? Under Details, update “Where it stands” or the apply-by date."}
          </p>
        )}
        <div className={ui.figures}>
          {committed ? (
            <>
              <div className={ui.figure}><span>{grant ? "Awarded" : "Pledged"}</span><strong>{money(award.pledged)}</strong></div>
              <div className={ui.figure}><span>Received</span><strong>{money(award.received)}</strong></div>
              <div className={ui.figure}>
                <span>Still to come</span><strong>{money(Math.max(0, award.pledged - award.received))}</strong>
              </div>
            </>
          ) : (
            <div className={ui.figure}><span>Amount asked</span><strong>{money(award.pledged)}</strong></div>
          )}
        </div>
      </section>

      <section className={ui.stack}>
        <h2>Money received</h2>
        {payments.length === 0 ? <p className={ui.muted}>No payments recorded.</p> : (
          <ul className={ui.list}>
            {payments.map((p) => (
              <li key={p.id} className={ui.row}>
                <strong className={ui.num}>{money(p.amount)}</strong>
                <span>{formatDate(p.received_on)}</span>
                <span className={ui.muted}>{[p.method, p.note].filter(Boolean).join(", ")}</span>
                <span className={`${ui.push} ${ui.small} ${ui.muted}`}>Recorded by {p.recordedBy}</span>
                {admin && (
                  <SettingsActionForm action={removePayment} submit="Remove" tone="danger" className={ui.inline}
                    confirmText="Remove this payment?">
                    <input type="hidden" name="id" value={p.id} />
                  </SettingsActionForm>
                )}
              </li>
            ))}
          </ul>
        )}
        {!admin ? <p className={ui.muted}>Only admins record money received.</p> : award.stage !== "committed" ? (
          <p className={ui.muted}>Set “Where it stands” to Committed below to record money.</p>
        ) : (
          <SettingsActionForm action={addPaymentAction} submit="Record payment" className={ui.panel} resetOnOk>
            <input type="hidden" name="awardId" value={id} />
            <div className={ui.fields}>
              <label>Amount<input name="amount" inputMode="decimal" required /></label>
              <label>Date received<input name="receivedOn" type="date" required defaultValue={settings.today} /></label>
              <label>Method (check, transfer…)<input name="method" maxLength={100} /></label>
              <label>Note<input name="note" maxLength={1000} /></label>
            </div>
          </SettingsActionForm>
        )}
      </section>

      <section className={ui.stack}>
        <h2>Details</h2>
        <SettingsActionForm key={JSON.stringify(award)} action={saveAward} submit="Save changes" className={ui.panel}>
          <input type="hidden" name="id" value={id} />
          <AwardFields award={award} tiers={tiers} admin={admin} />
        </SettingsActionForm>
        {admin && (
          <SettingsActionForm action={removeAward} submit="Delete this record" tone="danger"
            confirmText="Delete this record permanently?">
            <input type="hidden" name="id" value={id} />
          </SettingsActionForm>
        )}
      </section>
    </div>
  );
}
