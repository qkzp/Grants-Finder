// The only mail this app sends: "confirm your address" and "reset your password", to the account holder.
// Off unless RESEND_API_KEY and ACCOUNT_EMAIL_FROM are both set. Never log addresses, tokens or links.
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import type { Db } from "./db";

export interface AccountMail {
  apiKey: string;
  from: string;
  /** Where links point. Taken from settings only, never from the request, so it cannot be spoofed. */
  origin: string;
}

export function accountMail(): AccountMail | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.ACCOUNT_EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  const configured =
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  try {
    const url = new URL(configured || "");
    if (url.protocol === "https:" || url.protocol === "http:") return { apiKey, from, origin: url.origin };
  } catch {}
  console.warn("Account email is off: set BETTER_AUTH_URL to the app's address so links can be built.");
  return null;
}

// No names or group names in the text: anyone can type any address into the sign-up form,
// so nothing they typed may end up in a message.
const MESSAGES = {
  confirm: {
    subject: "Confirm your email address",
    text: (link: string) =>
      `Someone created an account on a sponsorship tracker with this address.\n\nIf it was you, open this link within 24 hours and sign in to confirm:\n${link}\n\nIf it was not you, you can ignore this message. The account cannot be confirmed without its password.\n`,
  },
  reset: {
    subject: "Reset your password",
    text: (link: string) =>
      `Someone asked to reset the password for this address.\n\nIf it was you, open this link within 1 hour to choose a new password:\n${link}\n\nIf it was not you, ignore this message. Your password has not changed.\n`,
  },
};
export type MailKind = keyof typeof MESSAGES;

const PER_HOUR = 5;
/** Confirmation mail goes to whatever address a stranger types, so the total is capped as well. */
const CONFIRMS_PER_HOUR = 60;

/** Caps what one account can be sent, whoever is asking. Kept in the sign-in "verification" table. */
async function underLimit(db: Db, kind: MailKind, userId: string) {
  const key = `account-mail:${kind}:${userId}`;
  // One at a time, so requests arriving together cannot all pass the count.
  return db.tx(async (q) => {
    await q.query("select pg_advisory_xact_lock(727277)");
    await q.query("delete from verification where identifier like 'account-mail:%' and expires_at < now()");
    const [row] = await q.query<{ n: number; confirms: number }>(
      `select count(*) filter (where identifier = $1)::int as n,
              count(*) filter (where identifier like 'account-mail:confirm:%')::int as confirms
         from verification where identifier like 'account-mail:%'`,
      [key],
    );
    if (row.n >= PER_HOUR || (kind === "confirm" && row.confirms >= CONFIRMS_PER_HOUR)) return false;
    await q.query(
      "insert into verification (id, identifier, value, expires_at) values ($1, $2, $3, now() + interval '1 hour')",
      [randomUUID(), key, userId],
    );
    return true;
  });
}

async function deliver(db: Db, config: AccountMail, kind: MailKind, userId: string, link: string) {
  // The address comes from the account itself. An address saved as a company contact is only
  // mailed once an admin has approved its account, so a stranger cannot sign up as a sponsor to mail them.
  const [user] = await db.query<{ email: string }>(
    `select u.email from "user" u
      where u.id = $1 and (u.status = 'approved' or not exists (select 1 from contacts c where c.email = lower(u.email)))`,
    [userId],
  );
  if (!user || !(await underLimit(db, kind, userId))) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "sponsorship-tracker",
    },
    body: JSON.stringify({ from: config.from, to: [user.email], subject: MESSAGES[kind].subject, text: MESSAGES[kind].text(link) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.error(`account email (${kind}) failed: Resend returned ${res.status}`);
}

/**
 * Sends after the response has gone out, so response time does not reveal whether an account exists.
 * Never throws.
 */
export function sendAccountMail(db: Db, config: AccountMail, kind: MailKind, userId: string, link: string): void {
  const task = () =>
    deliver(db, config, kind, userId, link).catch((e) => {
      console.error(`account email (${kind}) failed: ${(e as Error).name}`);
    });
  try {
    after(task);
  } catch {
    void task(); // outside a Next.js request
  }
}
