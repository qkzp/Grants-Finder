// Members, group settings and first-admin setup.
import { assertAdmin, audit, type Actor } from "./actor";
import { advisoryLock, type Db, type Queryable } from "./db";
import { UserError } from "./errors";
import { normalizeEmail } from "./match";

export function setupCode(): string | null {
  const code = process.env.ADMIN_SETUP_CODE ?? (process.env.NODE_ENV === "production" ? "" : "local-setup-code");
  return code.length >= 12 ? code : null;
}

export async function hasAdmin(db: Db) {
  return (await db.query(`select 1 from "user" where role = 'admin' and status = 'approved' limit 1`)).length > 0;
}

/** Serializes member changes and re-reads the caller, so two admins cannot remove each other at once. */
async function lockAsAdmin(q: Queryable, actor: Actor) {
  await advisoryLock(q, 727276);
  const [row] = await q.query(`select 1 from "user" where id = $1 and role = 'admin' and status = 'approved'`, [actor.id]);
  if (!row) throw new UserError("Only an admin can do that.");
}

const dropResetLinks = (q: Queryable, userId: string) =>
  q.query("delete from verification where value = $1 and identifier like 'reset-password:%'", [userId]);

export async function setMember(db: Db, actor: Actor, userId: string, change: "approve" | "disable" | "make-admin" | "make-member") {
  assertAdmin(actor);
  if (userId === actor.id) throw new UserError("Ask another admin to change your own account.");
  const sql = {
    approve: "status = 'approved'",
    disable: "status = 'disabled', role = 'member'",
    "make-admin": "role = 'admin', status = 'approved'",
    "make-member": "role = 'member'",
  }[change];
  await db.tx(async (q) => {
    await lockAsAdmin(q, actor);
    await q.query(`update "user" set ${sql}, updated_at = now() where id = $1`, [userId]);
    if (change === "disable") {
      await q.query("delete from session where user_id = $1", [userId]);
      await dropResetLinks(q, userId);
      await q.query("update claims set released_at = now() where user_id = $1 and released_at is null", [userId]);
    }
    await audit(q, actor.id, change, "user", userId);
  });
}

export async function resetPassword(db: Db, actor: Actor, userId: string, passwordHash: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    await lockAsAdmin(q, actor);
    const rows = await q.query(
      "update account set password = $2, updated_at = now() where user_id = $1 and provider_id = 'credential' returning id",
      [userId, passwordHash],
    );
    if (!rows.length) throw new UserError("That member has no password to reset.");
    await q.query("delete from session where user_id = $1", [userId]);
    await dropResetLinks(q, userId); // a link requested earlier must not undo this
    await audit(q, actor.id, "reset-password", "user", userId);
  });
}

export async function addAlias(db: Db, actor: Actor, userId: string, email: string) {
  assertAdmin(actor);
  const address = normalizeEmail(email);
  if (!address) throw new UserError("Enter a complete email address.");
  await db.tx(async (q) => {
    const [used] = await q.query(
      `select 1 from "user" where lower(email) = $1 union select 1 from member_aliases where email = $1`,
      [address],
    );
    if (used) throw new UserError("That address already belongs to a member.");
    await q.query("insert into member_aliases (email, user_id) values ($1, $2)", [address, userId]);
    await audit(q, actor.id, "add-alias", "user", userId);
  });
}

export async function removeAlias(db: Db, actor: Actor, email: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    await q.query("delete from member_aliases where email = $1", [email]);
    await audit(q, actor.id, "remove-alias", "user");
  });
}

export async function saveSettings(db: Db, actor: Actor, input: { groupName: string; currency: string; timeZone: string }) {
  assertAdmin(actor);
  const name = input.groupName.trim();
  const currency = input.currency.trim().toUpperCase();
  if (!name) throw new UserError("Enter a group name.");
  if (!Intl.supportedValuesOf("currency").includes(currency)) throw new UserError("Use a three-letter currency code, such as USD.");
  const [zone] = await db.query("select 1 from pg_timezone_names where name = $1", [input.timeZone.trim()]);
  if (!zone) throw new UserError("Use a time zone name such as America/New_York.");
  await db.tx(async (q) => {
    await q.query("update settings set group_name = $1, currency = $2, time_zone = $3", [name, currency, input.timeZone.trim()]);
    await audit(q, actor.id, "update", "settings");
  });
}

/**
 * Members with their aliases. emailVerified is included so the members screen can show whether an
 * address was confirmed before an admin approves the account.
 */
export async function listMembers(db: Db) {
  return db.query<{ id: string; name: string; email: string; emailVerified: boolean; role: string; status: string; aliases: string[] }>(
    `select u.id, u.name, u.email, u.email_verified as "emailVerified", u.role, u.status,
            coalesce((select array_agg(email order by email) from member_aliases a where a.user_id = u.id), '{}') as aliases
       from "user" u order by (u.status = 'pending') desc, u.name`,
  );
}
