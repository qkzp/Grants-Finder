// The only mail this app sends: "confirm your address" and "reset your password", to the account holder.
// Off unless RESEND_API_KEY and ACCOUNT_EMAIL_FROM are both set. Never log addresses, tokens or links.
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import type { PrismaClient } from "@/generated/prisma/client";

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

/** Names the settings that are missing, never their values. Used for the log line when account email is off. */
export function accountMailOffReason(): string {
  const missing = ["RESEND_API_KEY", "ACCOUNT_EMAIL_FROM"].filter((name) => !process.env[name]?.trim());
  if (missing.length === 2) return "RESEND_API_KEY and ACCOUNT_EMAIL_FROM are not set";
  if (missing.length === 1) return `${missing[0]} is not set`;
  return "BETTER_AUTH_URL is missing or not a web address";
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
const HOUR = 60 * 60 * 1000;

/** Caps what one account can be sent, whoever is asking. Kept in the Verification table. */
async function underLimit(prisma: PrismaClient, kind: MailKind, userId: string) {
  const key = `account-mail:${kind}:${userId}`;
  // One at a time, so requests arriving together cannot all pass the count.
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`select pg_advisory_xact_lock(727277)`;
    await tx.verification.deleteMany({ where: { identifier: { startsWith: "account-mail:" }, expiresAt: { lt: new Date() } } });
    const n = await tx.verification.count({ where: { identifier: key } });
    const confirms = await tx.verification.count({ where: { identifier: { startsWith: "account-mail:confirm:" } } });
    if (n >= PER_HOUR || (kind === "confirm" && confirms >= CONFIRMS_PER_HOUR)) return false;
    await tx.verification.create({
      data: { id: randomUUID(), identifier: key, value: userId, expiresAt: new Date(Date.now() + HOUR) },
    });
    return true;
  });
}

async function deliver(prisma: PrismaClient, config: AccountMail, kind: MailKind, userId: string, link: string) {
  // The address comes from the account itself. An address saved as a company contact is only
  // mailed once an admin has approved its account, so a stranger cannot sign up as a sponsor to mail them.
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, status: true } });
  if (!user) return;
  if (user.status !== "approved") {
    const contact = await prisma.contact.findFirst({
      where: { email: { equals: user.email, mode: "insensitive" } },
      select: { id: true },
    });
    if (contact) return;
  }
  if (!(await underLimit(prisma, kind, userId))) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "grants-finder-accounts",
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
export function sendAccountMail(prisma: PrismaClient, config: AccountMail, kind: MailKind, userId: string, link: string): void {
  const task = () =>
    deliver(prisma, config, kind, userId, link).catch((e) => {
      console.error(`account email (${kind}) failed: ${(e as Error).name}`);
    });
  try {
    after(task);
  } catch {
    // Outside a Next.js request (tests, scripts): run now and remember it so tests can wait for it.
    const running = task().finally(() => pendingMail.delete(running));
    pendingMail.add(running);
  }
}

const pendingMail = new Set<Promise<void>>();

/** Waits for mail started outside a request. Used by tests. */
export async function flushAccountMail(): Promise<void> {
  await Promise.all([...pendingMail]);
}
