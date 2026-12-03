import Link from "next/link";
import { Suspense } from "react";
import { logEmail } from "@/app/sponsors/actions";
import { ActionForm } from "@/components/sponsors/action-form";
import { EmailCompanies, type PickerCompany } from "@/components/sponsors/email-company-picker";
import { EmailFileForm } from "@/components/sponsors/email-file-form";
import styles from "@/components/sponsors/email-picker.module.css";
import { requirePage } from "@/lib/session";
import { sponsorDb } from "@/lib/sponsors/db";
import { formatDate } from "@/lib/sponsors/labels";

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Emails() {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <EmailList />
    </Suspense>
  );
}

type EmailRow = {
  id: string; subject: string; from_address: string; to: string; sent_at: string; who: string;
  organization_id: string | null; org: string | null; preview: string;
};

async function EmailList() {
  await requirePage();
  const db = sponsorDb();
  const select = `select e.id, e.subject, e.from_address, array_to_string(e.to_addresses, ', ') as "to", local_date(e.sent_at)::text as sent_at, u.name as who,
                         e.organization_id, o.name as org, left(e.body_text, 240) as preview
                    from emails e join "user" u on u.id = e.submitted_by left join organizations o on o.id = e.organization_id`;
  const unfiled = await db.query<EmailRow>(`${select} where e.organization_id is null order by e.sent_at desc limit 50`);
  const filed = await db.query<EmailRow>(`${select} where e.organization_id is not null order by e.sent_at desc limit 50`);
  const companies = unfiled.length
    ? await db.query<PickerCompany>("select id, name, domain from organizations order by name_key limit 5000")
    : [];
  const [{ waiting }] = await db.query<{ waiting: number }>(
    "select count(*)::float8 as waiting from emails where organization_id is null",
  );
  const inbound = process.env.INBOUND_ADDRESS;

  return (
    <>
      <h1>Sponsorship emails</h1>
      <p>Only emails you send here are stored. Nobody’s inbox is read.</p>
      <section className="panel">
        <h2>Send emails in</h2>
        {inbound ? (
          <p>
            BCC <strong><code>{inbound}</code></strong> when you email a company, and forward their replies to it. Send from the address
            you sign in with.
          </p>
        ) : (
          <p className="muted">The shared email address isn’t set up yet. Use the form below.</p>
        )}
        <details>
          <summary>Or paste or upload an email</summary>
          <ActionForm action={logEmail} submit="Log email" resetOnOk>
            <label>Saved email file (.eml)<input name="file" type="file" accept=".eml,message/rfc822" /></label>
            <p className="muted small">No file? Fill in these instead.</p>
            <div className="fields">
              <label>From (blank means you)<input name="from" /></label>
              <label>To<input name="to" /></label>
              <label>Subject<input name="subject" maxLength={500} /></label>
              <label>Date sent<input name="sentOn" type="date" /></label>
              <label className="wide">Message<textarea name="text" rows={8} /></label>
            </div>
          </ActionForm>
        </details>
      </section>

      <section>
        <h2>Waiting to be filed{waiting > 0 ? ` (${waiting})` : ""}</h2>
        {unfiled.length === 0 ? <p className="muted">Nothing waiting.</p> : (
          <>
            <p className="muted small">
              For each one, choose the company, then press “File it”.
              {waiting > unfiled.length && ` Showing the newest ${unfiled.length}. Older ones appear as you file these.`}
            </p>
            <EmailCompanies companies={companies}>
              <ul className="list">
                {unfiled.map((e) => (
                  <li key={e.id}>
                    <Link href={`/sponsors/emails/${e.id}`}><strong>{e.subject || "(no subject)"}</strong></Link>
                    <span className="small">From {e.from_address} to {e.to || "(not given)"}</span>
                    {/* Plain text only. */}
                    {e.preview.trim() && <p className={`small muted ${styles.preview}`}>{e.preview}</p>}
                    <span className="small muted">Sent in by {e.who}, {formatDate(e.sent_at)}</span>
                    <EmailFileForm id={e.id} addresses={`${e.from_address} ${e.to}`} subject={e.subject} />
                  </li>
                ))}
              </ul>
            </EmailCompanies>
          </>
        )}
      </section>

      <section>
        <h2>Recently filed</h2>
        {filed.length === 0 ? <p className="muted">None yet.</p> : (
          <ul className="list">
            {filed.map((e) => (
              <li key={e.id}>
                <Link href={`/sponsors/emails/${e.id}`}><strong>{e.subject || "(no subject)"}</strong></Link>
                <div className="row">
                  <Link href={`/sponsors/companies/${e.organization_id}`}>{e.org}</Link>
                  <span className="push small muted">{e.who}, {formatDate(e.sent_at)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
