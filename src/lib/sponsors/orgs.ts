// Organizations, contacts, claims and outreach.
import { assertAdmin, audit, type Actor } from "./actor";
import { advisoryLock, type Db, type Queryable } from "./db";
import { findDuplicates, type Duplicate } from "./duplicates";
import { UserError } from "./errors";
import { formatDate, type Status } from "./labels";
import { domainOf, normalizeEmail, normalizeName } from "./match";

/** Serializes "check then insert" so two people cannot add the same company at once. */
export const lockOrganizationCreation = (q: Queryable) => advisoryLock(q, 727275);

export interface ContactInput {
  name: string;
  email: string;
  phone: string;
  title: string;
}

export interface NewOrganization {
  name: string;
  website: string;
  notes: string;
  claim: boolean;
  contact: ContactInput;
}

function requireName(name: string): string {
  if (!normalizeName(name)) throw new UserError("Enter a company name with at least one letter or number.");
  return name.trim();
}

export async function insertContact(q: Queryable, actorId: string, orgId: string, c: ContactInput): Promise<string | null> {
  const name = c.name.trim();
  const email = c.email.trim() ? normalizeEmail(c.email) : null;
  if (c.email.trim() && !email) throw new UserError(`"${c.email.trim()}" is not a complete email address.`);
  if (!name && !email) return null;
  const [row] = await q.query<{ id: string }>(
    `insert into contacts (organization_id, name, name_key, email, email_domain, phone, title, created_by)
     values ($1::uuid, $2, $3, $4, $5, $6, $7, $8)
     on conflict (organization_id, email) where email is not null do nothing returning id`,
    [orgId, name, normalizeName(name), email, email ? domainOf(email) : null, c.phone.trim(), c.title.trim(), actorId],
  );
  return row?.id ?? null;
}

export async function createOrganization(
  db: Db, actor: Actor, input: NewOrganization, confirmDuplicate: boolean,
): Promise<{ id: string } | { duplicates: Duplicate[] }> {
  const name = requireName(input.name);
  return db.tx(async (q) => {
    await lockOrganizationCreation(q);
    const duplicates = await findDuplicates(q, {
      name, website: input.website, email: input.contact.email, contactName: input.contact.name,
    });
    if (duplicates.length && !confirmDuplicate) return { duplicates };

    const [{ id }] = await q.query<{ id: string }>(
      `insert into organizations (name, name_key, website, domain, notes, created_by, updated_by)
       values ($1, $2, $3, $4, $5, $6, $6) returning id`,
      [name, normalizeName(name), input.website.trim(), domainOf(input.website) ?? domainOf(input.contact.email), input.notes.trim(), actor.id],
    );
    await insertContact(q, actor.id, id, input.contact);
    if (input.claim) await q.query("insert into claims (organization_id, user_id) values ($1::uuid, $2)", [id, actor.id]);
    await audit(q, actor.id, "create", "organization", id, duplicates.length ? { addedDespite: duplicates.map((d) => d.id) } : {});
    return { id };
  });
}

export async function updateOrganization(
  db: Db, actor: Actor, id: string,
  input: { name: string; website: string; notes: string; status: Status; followUpOn: string | null },
) {
  const name = requireName(input.name);
  await db.tx(async (q) => {
    const rows = await q.query(
      `update organizations set name = $2, name_key = $3, website = $4, domain = coalesce($5, case when website = $4 then domain end),
              notes = $6, status = $7::org_status, follow_up_on = $8::date, updated_by = $9, updated_at = now()
        where id = $1::uuid returning id`,
      [id, name, normalizeName(name), input.website.trim(), domainOf(input.website), input.notes.trim(), input.status, input.followUpOn, actor.id],
    );
    if (!rows.length) throw new UserError("That company no longer exists.");
    await audit(q, actor.id, "update", "organization", id, { status: input.status });
  });
}

export async function deleteOrganization(db: Db, actor: Actor, id: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    const [money] = await q.query("select 1 from awards where organization_id = $1::uuid limit 1", [id]);
    if (money) throw new UserError("This company has sponsorship or grant records. Delete those first.");
    // Logged emails contain contact data, so they go with the company.
    await q.query("delete from outreach where organization_id = $1::uuid", [id]);
    await q.query("delete from emails where organization_id = $1::uuid", [id]);
    await q.query("delete from organizations where id = $1::uuid", [id]);
    await audit(q, actor.id, "delete", "organization", id);
  });
}

export async function addContact(db: Db, actor: Actor, orgId: string, input: ContactInput) {
  await db.tx(async (q) => {
    const id = await insertContact(q, actor.id, orgId, input);
    if (!id) throw new UserError("Enter a name or a new email address for this company.");
    await audit(q, actor.id, "create", "contact", id);
  });
}

export async function updateContact(db: Db, actor: Actor, contactId: string, input: ContactInput) {
  const name = input.name.trim();
  const email = input.email.trim() ? normalizeEmail(input.email) : null;
  if (input.email.trim() && !email) throw new UserError("That email address is not complete.");
  if (!name && !email) throw new UserError("A contact needs a name or an email address.");
  await db.tx(async (q) => {
    const [clash] = await q.query(
      "select 1 from contacts a join contacts b on b.organization_id = a.organization_id and b.id <> a.id where a.id = $1::uuid and b.email = $2",
      [contactId, email],
    );
    if (clash) throw new UserError("Another contact here already has that email.");
    await q.query(
      "update contacts set name = $2, name_key = $3, email = $4, email_domain = $5, phone = $6, title = $7, updated_at = now() where id = $1::uuid",
      [contactId, name, normalizeName(name), email, email ? domainOf(email) : null, input.phone.trim(), input.title.trim()],
    );
    await audit(q, actor.id, "update", "contact", contactId);
  });
}

export async function deleteContact(db: Db, actor: Actor, contactId: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    await q.query("delete from contacts where id = $1::uuid", [contactId]);
    await audit(q, actor.id, "delete", "contact", contactId);
  });
}

export async function activeClaim(q: Queryable, orgId: string) {
  const [row] = await q.query<{ user_id: string; name: string; claimed_at: string }>(
    `select c.user_id, u.name, local_date(c.claimed_at)::text as claimed_at from claims c join "user" u on u.id = c.user_id
      where c.organization_id = $1::uuid and c.released_at is null`,
    [orgId],
  );
  return row;
}

export async function claimIfFree(q: Queryable, orgId: string, userId: string): Promise<boolean> {
  const rows = await q.query(
    "insert into claims (organization_id, user_id) values ($1::uuid, $2) on conflict (organization_id) where released_at is null do nothing returning id",
    [orgId, userId],
  );
  return rows.length > 0;
}

export async function claimOrganization(db: Db, actor: Actor, orgId: string) {
  await db.tx(async (q) => {
    if (!(await claimIfFree(q, orgId, actor.id))) {
      const holder = await activeClaim(q, orgId);
      throw new UserError(`${holder?.name ?? "Someone"} already claimed this on ${formatDate(holder?.claimed_at)}.`);
    }
    await audit(q, actor.id, "claim", "organization", orgId);
  });
}

export async function releaseClaim(db: Db, actor: Actor, orgId: string) {
  await db.tx(async (q) => {
    const rows = await q.query(
      "update claims set released_at = now() where organization_id = $1::uuid and released_at is null and (user_id = $2 or $3) returning id",
      [orgId, actor.id, actor.role === "admin"],
    );
    if (!rows.length) throw new UserError("Only the person who claimed it, or an admin, can release it.");
    await audit(q, actor.id, "release", "organization", orgId);
  });
}

export interface OutreachInput {
  contactId: string | null;
  channel: string;
  status: Status;
  occurredOn: string;
  note: string;
  followUpOn: string | null;
}

export async function logOutreach(
  db: Db, actor: Actor, orgId: string, input: OutreachInput, confirmClaimed: boolean,
): Promise<{ ok: true } | { claimedBy: string }> {
  return db.tx(async (q) => {
    const [org] = await q.query("select id from organizations where id = $1::uuid for update", [orgId]);
    if (!org) throw new UserError("That company no longer exists.");
    const holder = await activeClaim(q, orgId);
    if (holder && holder.user_id !== actor.id && !confirmClaimed) {
      return { claimedBy: `${holder.name} claimed this on ${formatDate(holder.claimed_at)}` };
    }
    if (input.contactId) {
      const [c] = await q.query("select 1 from contacts where id = $1::uuid and organization_id = $2::uuid", [input.contactId, orgId]);
      if (!c) throw new UserError("That contact belongs to a different company.");
    }
    // A back-dated entry must not overwrite a newer status.
    const [newer] = await q.query("select 1 from outreach where organization_id = $1::uuid and occurred_on > $2::date limit 1", [orgId, input.occurredOn]);
    const [{ id }] = await q.query<{ id: string }>(
      `insert into outreach (organization_id, contact_id, recorded_by, occurred_on, channel, status, note)
       values ($1::uuid, $2::uuid, $3, $4::date, $5::outreach_channel, $6::org_status, $7) returning id`,
      [orgId, input.contactId, actor.id, input.occurredOn, input.channel, input.status, input.note.trim()],
    );
    if (!newer) {
      await q.query(
        "update organizations set status = $2::org_status, follow_up_on = $3::date, updated_by = $4, updated_at = now() where id = $1::uuid",
        [orgId, input.status, input.followUpOn, actor.id],
      );
    }
    if (!holder) await claimIfFree(q, orgId, actor.id);
    await audit(q, actor.id, "create", "outreach", id, holder && holder.user_id !== actor.id ? { claimedByOther: holder.user_id } : {});
    return { ok: true as const };
  });
}
