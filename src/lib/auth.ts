import { randomBytes, randomUUID } from "node:crypto";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { verifyJWT } from "better-auth/crypto";
import { nextCookies } from "better-auth/next-js";
import type { PrismaClient } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { accountMail, accountMailOffReason, sendAccountMail, type AccountMail } from "./auth-mail";
import { hasAdmin } from "./auth-setup";

/** Sessions older than this are refused, even when better-auth still considers them valid. */
export const ABSOLUTE_SESSION_MS = 90 * 24 * 60 * 60 * 1000;

let devSecret: string | undefined;

/**
 * BETTER_AUTH_SECRET is required everywhere except local development. In development a random
 * secret is made per process, so no secret is ever written in the source.
 */
function secret(): string {
  if (process.env.BETTER_AUTH_SECRET) return process.env.BETTER_AUTH_SECRET;
  if (process.env.NODE_ENV !== "development") throw new Error("BETTER_AUTH_SECRET is not set");
  devSecret ??= randomBytes(32).toString("hex");
  return devSecret;
}

function baseURL(): string | undefined {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return undefined;
}

/** When account email was first used here. Accounts older than this are never asked to confirm. */
async function mailSince(prisma: PrismaClient): Promise<Date> {
  const key = "account-mail-since";
  const row = await prisma.verification.findFirst({ where: { identifier: key }, orderBy: { createdAt: "asc" } });
  if (row) return row.createdAt;
  const now = new Date();
  await prisma.verification.create({
    data: { id: randomUUID(), identifier: key, value: "on", expiresAt: new Date("9999-01-01T00:00:00Z"), createdAt: now },
  });
  return now;
}

/**
 * Only new, not yet approved accounts must confirm. Admin approval is still required either way.
 * Not enforced until an admin exists, so first-time setup cannot be blocked by mail problems.
 */
async function mustConfirm(prisma: PrismaClient, userId: string) {
  const since = await mailSince(prisma);
  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: { emailVerified: true, status: true, createdAt: true },
  });
  if (!u || u.emailVerified || u.status !== "pending" || u.createdAt < since) return false;
  return hasAdmin(prisma);
}

/** Reset links already sent must stop working once the password has been changed another way. */
const dropResetLinks = (prisma: PrismaClient, userId: string) =>
  prisma.verification.deleteMany({ where: { value: userId, identifier: { startsWith: "reset-password:" } } });

/**
 * Confirming takes both the emailed token and the password (sign-in has already checked it). So someone
 * who signs up with another person's address cannot get it confirmed by that person, or by a mail
 * scanner that opens every link.
 */
async function confirmedNow(prisma: PrismaClient, userId: string, token: string | null | undefined) {
  if (!token) return false;
  const claims = (await verifyJWT<{ userId?: string; email?: string }>(token, secret()).catch(() => null)) ?? null;
  if (!claims || claims.userId !== userId || !claims.email) return false;
  const res = await prisma.user.updateMany({
    where: { id: userId, email: { equals: claims.email, mode: "insensitive" } },
    data: { emailVerified: true },
  });
  return res.count > 0;
}

// Better Auth's own messages and error objects can carry addresses, password hashes and session
// tokens (for example inside a failed database query), so only a cleaned first line is logged.
const logger = {
  log: (level: string, message: string) => {
    const line = String(message).split("\n")[0].replace(/\S+@\S+/g, "[address]").replace(/https?:\/\/\S+/g, "[link]");
    (level === "error" ? console.error : console.warn)(`[auth] ${line}`);
  },
};

/**
 * With account email on, a used address must get the same answer as a new one. The new account's
 * answer shows the stored name, so the name is cleaned before Better Auth sees it.
 */
function cleanName(body: Record<string, unknown>): void {
  const raw = typeof body.name === "string" ? body.name : "";
  const name = Array.from(raw.replace(/[\p{Cc}\p{Cs}]/gu, "").trim()).slice(0, 100).join("").trim();
  if (!name) throw new APIError("BAD_REQUEST", { message: "Enter your name." });
  body.name = name;
  delete body.image; // not used by this app
}

/** Lowercase, trimmed, and the +tag removed from the local part. Null when there is no usable address. */
export function normalizeAddress(raw: string): { local: string; domain: string } | null {
  const at = raw.trim().toLowerCase().lastIndexOf("@");
  if (at <= 0 || at === raw.trim().length - 1) return null;
  const local = raw.trim().toLowerCase().slice(0, at).split("+")[0];
  const domain = raw.trim().toLowerCase().slice(at + 1);
  return local ? { local, domain } : null;
}

/** The domain itself and each parent domain: "a.b.example.com" gives ["a.b.example.com", "b.example.com", "example.com", "com"]. */
function domainAndParents(domain: string): string[] {
  const parts = domain.split(".");
  return parts.map((_, i) => parts.slice(i).join("."));
}

/** Same person as the stored address, also when the address is on a subdomain of the stored domain. */
function sameAddress(stored: string, input: { local: string; domain: string }): boolean {
  const s = normalizeAddress(stored);
  if (!s || s.local !== input.local) return false;
  return input.domain === s.domain || input.domain.endsWith(`.${s.domain}`);
}

/**
 * Security fix 2: with account email off nobody can confirm an address, so a sign-up for an address
 * that is a sponsor contact, or a member alias, is refused. An admin has to add that person instead.
 * Tags (name+tag@domain) and subdomains of a contact's domain are treated as the same address.
 */
export async function blocksPreRegistration(prisma: PrismaClient, email: string): Promise<boolean> {
  const input = normalizeAddress(email);
  if (!input) return false;
  const candidates = domainAndParents(input.domain).map((d) => ({ email: { endsWith: `@${d}`, mode: "insensitive" as const } }));
  const [contacts, aliases] = await Promise.all([
    prisma.contact.findMany({ where: { email: { not: null }, OR: candidates }, select: { email: true } }),
    prisma.memberAlias.findMany({ where: { OR: candidates }, select: { email: true } }),
  ]);
  return (
    contacts.some((c) => c.email !== null && sameAddress(c.email, input)) ||
    aliases.some((a) => sameAddress(a.email, input))
  );
}

/** Runs before every auth request. Only sign-up is inspected. */
const beforeAuth = (prisma: PrismaClient, mail: AccountMail | null) =>
  createAuthMiddleware(async (ctx) => {
    if (ctx.path !== "/sign-up/email" || !ctx.body) return;
    cleanName(ctx.body);
    if (!mail && typeof ctx.body.email === "string" && (await blocksPreRegistration(prisma, ctx.body.email.trim()))) {
      throw new APIError("BAD_REQUEST", { message: "Ask an admin to add your account." });
    }
  });

// Everything that changes when account email is on. When it is off, none of this is configured.
function mailOptions(prisma: PrismaClient, mail: AccountMail) {
  return {
    emailAndPassword: {
      // No session at sign-up, which also makes an already-used address look the same as a new one.
      autoSignIn: false,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }: { user: { id: string }; token: string }) => {
        // The token goes after "#", which browsers do not send to servers, so it stays out of request logs.
        sendAccountMail(prisma, mail, "reset", user.id, `${mail.origin}/reset-password#token=${encodeURIComponent(token)}`);
      },
      onPasswordReset: async ({ user }: { user: { id: string } }) => {
        // Using the link proves the address is theirs. Any other reset links stop working.
        await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } });
        await dropResetLinks(prisma, user.id);
        await prisma.auditLog.create({
          data: { userId: user.id, action: "reset-own-password", entity: "user", entityId: user.id, detail: {} },
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      expiresIn: 60 * 60 * 24,
      sendVerificationEmail: async ({ user, token }: { user: { id: string }; token: string }) => {
        // Opens the sign-in page, not an address that confirms by itself. The token goes after "#"
        // so it stays out of request logs. Nothing in the request decides where this points.
        sendAccountMail(prisma, mail, "confirm", user.id, `${mail.origin}/sign-in#confirm=${encodeURIComponent(token)}`);
      },
    },
  };
}

export function createAuth(prisma: PrismaClient) {
  const mail = accountMail();
  // Once per process (createAuth is cached). Without this, "Forgot your password?" just answers
  // "Reset password isn't enabled" and nothing shows why in the server log.
  if (!mail) {
    console.warn(`[auth] Account email is off (${accountMailOffReason()}): password reset is disabled and new accounts are not asked to confirm their address.`);
  }
  const extra = mail ? mailOptions(prisma, mail) : undefined;
  return betterAuth({
    secret: secret(),
    baseURL: mail?.origin ?? baseURL(),
    trustedOrigins: process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [],
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    emailAndPassword: { enabled: true, minPasswordLength: 10, maxPasswordLength: 128, ...extra?.emailAndPassword },
    ...(extra && { emailVerification: extra.emailVerification }),
    logger,
    hooks: { before: beforeAuth(prisma, mail) },
    user: {
      additionalFields: {
        // input: false stops anyone choosing their own role or approving themselves.
        role: { type: "string", input: false, defaultValue: "member" },
        status: { type: "string", input: false, defaultValue: "pending" },
      },
    },
    // Names are what history is attributed to, so people cannot change them after signing up.
    // "/verify-email" would confirm an address for anyone holding the link; see confirmedNow.
    disabledPaths: ["/update-user", "/verify-email"],
    databaseHooks: {
      user: {
        create: {
          before: async (u) => {
            if (!mail) return;
            await mailSince(prisma);
            const now = new Date(); // never older than the marker; equal, as in the answer for a used address
            return { data: { ...u, createdAt: now, updatedAt: now } };
          },
        },
      },
      account: {
        update: {
          after: async (a) => {
            if (a?.userId) await dropResetLinks(prisma, a.userId);
          },
        },
      },
      session: {
        create: {
          before: async (s, ctx) => {
            if (!mail || !(await mustConfirm(prisma, s.userId))) return;
            const token = ctx?.path === "/sign-in/email" ? ctx.headers?.get("x-confirm-token") : null;
            if (!(await confirmedNow(prisma, s.userId, token))) {
              throw new APIError("FORBIDDEN", { code: "EMAIL_NOT_VERIFIED", message: "Confirm your email address first." });
            }
          },
        },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24 },
    // Asking for a reset or confirmation link is already limited to 3 a minute per network by Better Auth.
    // Needs a RateLimit model in the Prisma schema (see the report).
    rateLimit: { enabled: true, storage: "database", ...(mail && { customRules: { "/reset-password": { window: 60, max: 10 } } }) },
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const cache = globalThis as unknown as { __auth?: Auth };

export function getAuth(): Auth {
  cache.__auth ??= createAuth(getPrisma());
  return cache.__auth;
}

/**
 * The one session check. Refuses sessions older than the 90-day limit and deletes them, so they
 * stay dead even if something else still holds the token.
 */
export async function readSession(requestHeaders: Headers) {
  const auth = getAuth();
  const result = await auth.api.getSession({ headers: requestHeaders });
  if (!result) return null;
  if (Date.now() - new Date(result.session.createdAt).getTime() > ABSOLUTE_SESSION_MS) {
    await getPrisma().session.deleteMany({ where: { id: result.session.id } });
    return null;
  }
  return result;
}
