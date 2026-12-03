import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { removeEmail } from "@/app/sponsors/actions";
import { ActionForm } from "@/components/sponsors/action-form";
import { EmailCompanies, type PickerCompany } from "@/components/sponsors/email-company-picker";
import { EmailFileForm } from "@/components/sponsors/email-file-form";
import { requirePage } from "@/lib/session";
import { sponsorDb } from "@/lib/sponsors/db";
import { formatDate } from "@/lib/sponsors/labels";

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Email({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <EmailDetail params={params} />
    </Suspense>
  );
}

interface EmailDetailRow {
  organization_id: string | null;
  from_address: string;
  to_line: string | null;
  subject: string | null;
  sent_on: string | null;
  who: string;
  source: string;
  org: string | null;
  body_text: string | null;
  submitted_by: string;
}

async function EmailDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const db = sponsorDb();
  const [email] = await db.query<EmailDetailRow>(
    `select e.*, local_date(e.sent_at)::text as sent_on, array_to_string(e.to_addresses, ', ') as to_line, u.name as who, o.name as org
       from emails e join "user" u on u.id = e.submitted_by left join organizations o on o.id = e.organization_id where e.id = $1`,
    [id],
  );
  if (!email) notFound();
  const companies = email.organization_id
    ? []
    : await db.query<PickerCompany>("select id, name, domain from organizations order by name_key limit 5000");
  return (
    <>
      <section>
        <p><Link href="/sponsors/emails">Back to all emails</Link></p>
        <h1>{email.subject || "(no subject)"}</h1>
        <p>From {email.from_address}<br />To {email.to_line || "(not given)"}</p>
        <p className="muted small">
          {formatDate(email.sent_on)}. Sent in by {email.who} ({email.source === "forwarded" ? "shared address" : "pasted or uploaded"}).
        </p>
        <p>{email.organization_id ? <Link href={`/sponsors/companies/${email.organization_id}`}>{email.org}</Link> : "Not filed under a company yet."}</p>
      </section>
      {/* Shown as plain text only; email HTML is never rendered. */}
      <div className="panel"><pre className="mail">{email.body_text}</pre></div>
      {!email.organization_id && (
        <section className="panel">
          <h2>File this email</h2>
          <EmailCompanies companies={companies}>
            <EmailFileForm id={id} addresses={`${email.from_address} ${email.to_line}`} subject={String(email.subject ?? "")} />
          </EmailCompanies>
        </section>
      )}
      {(email.submitted_by === user.id || user.role === "admin") && (
        <ActionForm action={removeEmail} submit="Delete email" tone="danger" confirmText="Delete this email permanently?">
          <input type="hidden" name="id" value={id} />
        </ActionForm>
      )}
    </>
  );
}
