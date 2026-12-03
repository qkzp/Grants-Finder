import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import * as actions from "@/app/sponsors/actions";
import { ActionForm } from "@/components/sponsors/action-form";
import { AwardFields } from "@/components/sponsors/award-fields";
import { ClaimTag, StatusChip } from "@/components/sponsors/bits";
import { Deadline, NextDeadline } from "@/components/sponsors/company-deadlines";
import { CompanyNotes } from "@/components/sponsors/company-notes";
import { requirePage } from "@/lib/session";
import { sponsorDb } from "@/lib/sponsors/db";
import { activeClaim } from "@/lib/sponsors/orgs";
import { CHANNEL_LABEL, CHANNELS, formatDate, KIND_LABEL, shownTitle, STAGE_LABEL, STATUS_LABEL, STATUSES } from "@/lib/sponsors/labels";
import { mailtoHref } from "@/lib/sponsors/match";
import { formatMoney } from "@/lib/sponsors/money";
import { getSettings, listTiers, organizationDetail } from "@/lib/sponsors/queries";

function ContactFields({ c }: { c?: { name: string; email: string | null; phone: string; title: string } }) {
  return (
    <div className="fields">
      <label>Name<input name="contactName" defaultValue={c?.name} maxLength={200} /></label>
      <label>Email<input name="contactEmail" type="email" defaultValue={c?.email ?? ""} /></label>
      <label>Phone<input name="contactPhone" type="tel" defaultValue={c?.phone} maxLength={60} /></label>
      <label>Role<input name="contactTitle" defaultValue={c?.title} maxLength={200} /></label>
    </div>
  );
}

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Company({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <CompanyDetail params={params} />
    </Suspense>
  );
}

async function CompanyDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePage();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const db = sponsorDb();
  const detail = await organizationDetail(db, id);
  if (!detail) notFound();
  const { org, contacts, history, awards } = detail;
  const holder = await activeClaim(db, id);
  const settings = await getSettings(db);
  const tiers = await listTiers(db);
  const admin = user.role === "admin";
  const website = org.website && (/^https?:\/\//i.test(org.website) ? org.website : `https://${org.website}`);

  return (
    <>
      <section>
        <div className="title-row">
          <h1>{org.name}</h1>
          <StatusChip status={org.status} />
        </div>
        <div className="row">
          <ClaimTag by={holder?.name ?? null} at={holder?.claimed_at} />
          {!holder && (
            <ActionForm action={actions.claim} submit="Claim it" className="inline"><input type="hidden" name="id" value={id} /></ActionForm>
          )}
          {holder && (holder.user_id === user.id || admin) && (
            <ActionForm action={actions.release} submit="Release claim" tone="quiet" className="inline">
              <input type="hidden" name="id" value={id} />
            </ActionForm>
          )}
        </div>
        {website && <p style={{ overflowWrap: "anywhere" }}><a href={website} target="_blank" rel="noopener noreferrer">{org.website}</a></p>}
        {org.follow_up_on && <p><strong>Follow up on {formatDate(org.follow_up_on)}</strong></p>}
        <NextDeadline awards={awards} today={settings.today} />
        {org.notes && <CompanyNotes text={org.notes} />}
        <p className="muted small">Added by {org.createdBy} on {formatDate(org.created_at)}</p>
        <details key={[org.name, org.website, org.notes, org.status, org.follow_up_on].join("|")}>
          <summary>Edit company</summary>
          <ActionForm action={actions.saveOrganization} submit="Save changes" className="panel">
            <input type="hidden" name="id" value={id} />
            <div className="fields">
              <label>Company name<input name="name" required defaultValue={org.name} /></label>
              <label>Website<input name="website" defaultValue={org.website} /></label>
              <label>Status
                <select name="status" defaultValue={org.status}>
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
              </label>
              <label>Follow up on<input name="followUpOn" type="date" defaultValue={org.follow_up_on ?? ""} /></label>
              <label className="wide">Notes<textarea name="notes" defaultValue={org.notes} rows={8} maxLength={4000} /></label>
            </div>
            {org.notes.length > 4000 && (
              <p className="message warn">These notes are over 4,000 characters. Shorten them before saving any change here.</p>
            )}
          </ActionForm>
          {admin && (
            <ActionForm action={actions.removeOrganization} submit="Delete company" tone="danger"
              confirmText={`Delete ${org.name}, its contacts, history and logged emails? This cannot be undone.`}>
              <input type="hidden" name="id" value={id} />
            </ActionForm>
          )}
        </details>
      </section>

      <div className="columns">
        <section>
          <h2>Log a contact</h2>
          <ActionForm action={actions.logOutreach} submit="Log it" className="panel" resetOnOk>
            <input type="hidden" name="orgId" value={id} />
            <div className="fields">
              <label>When<input name="occurredOn" type="date" required defaultValue={settings.today} /></label>
              <label>How
                <select name="channel">{CHANNELS.map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}</select>
              </label>
              <label>Who you contacted
                <select name="contactId">
                  <option value="">Not specified</option>
                  {contacts.map((c) => <option key={c.id} value={c.id}>{c.name || c.email}</option>)}
                </select>
              </label>
              <label>Status now
                <select name="status" defaultValue={org.status === "planned" ? "contacted" : org.status}>
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
              </label>
              <label>Next follow-up (blank for none)<input name="followUpOn" type="date" /></label>
              <label className="wide">What happened<textarea name="note" /></label>
            </div>
          </ActionForm>
        </section>

        <section>
          <h2>History</h2>
          {history.length === 0 ? <p className="muted">Nobody has logged a contact yet.</p> : (
            <ul className="list">
              {history.map((h) => (
                <li key={h.id}>
                  <div className="row">
                    <strong>{h.who}</strong>
                    <span>{formatDate(h.occurred_on)}</span>
                    <StatusChip status={h.status} />
                    <span className="push muted small">{CHANNEL_LABEL[h.channel]}{h.contact ? ` with ${h.contact}` : ""}</span>
                  </div>
                  {h.note && <CompanyNotes text={h.note} />}
                  {h.email_id && <Link href={`/sponsors/emails/${h.email_id}`}>Read the email</Link>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section>
        <h2>Contacts</h2>
        {contacts.length > 0 && (
          <ul className="list">
            {contacts.map((c) => (
              <li key={c.id}>
                <div className="row">
                  <strong>{c.name || c.email}</strong>
                  <span className="muted">{c.title}</span>
                  {c.name && c.email && <a href={mailtoHref(c.email)}>{c.email}</a>}
                  <span>{c.phone}</span>
                </div>
                <details key={[c.name, c.email, c.phone, c.title].join("|")}>
                  <summary>Edit</summary>
                  <ActionForm action={actions.editContact} submit="Save contact">
                    <input type="hidden" name="id" value={c.id} />
                    <ContactFields c={c} />
                  </ActionForm>
                  {admin && (
                    <ActionForm action={actions.removeContact} submit="Delete contact" tone="danger" confirmText="Delete this contact permanently?">
                      <input type="hidden" name="id" value={c.id} />
                    </ActionForm>
                  )}
                </details>
              </li>
            ))}
          </ul>
        )}
        <details>
          <summary>Add a contact</summary>
          <ActionForm action={actions.addContact} submit="Add contact" className="panel" resetOnOk>
            <input type="hidden" name="orgId" value={id} />
            <ContactFields />
          </ActionForm>
        </details>
      </section>

      <section>
        <h2>Sponsorships and grants</h2>
        {awards.length > 0 && (
          <ul className="list">
            {awards.map((a) => (
              <li key={a.id} className="row">
                <Link href={`/sponsors/money/${a.id}`}><strong>{shownTitle(a.title) || KIND_LABEL[a.kind]}</strong></Link>
                <span className="muted">{a.season}</span>
                <span className={`status ${a.stage}`}>{STAGE_LABEL[a.stage]}</span>
                <Deadline award={a} today={settings.today} />
                <span className="push num">
                  {formatMoney(a.pledged, settings.currency)} pledged, {formatMoney(a.received, settings.currency)} received
                </span>
              </li>
            ))}
          </ul>
        )}
        <details>
          <summary>Add a sponsorship or grant</summary>
          <ActionForm action={actions.addAward} submit="Add" className="panel" resetOnOk>
            <input type="hidden" name="orgId" value={id} />
            <AwardFields tiers={tiers} admin={admin} />
          </ActionForm>
        </details>
      </section>
    </>
  );
}
