// Integration tests for sign-in, confirmation and reset mail. Needs a Postgres database with the Prisma
// schema applied: set TEST_DATABASE_URL (never point it at real data). Skipped when it is not set.
// All names below are made-up test fixtures. Nothing is really sent: fetch is stubbed.
import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it, mock } from "node:test";
import { createPrismaClient } from "../src/lib/prisma";
import type { PrismaClient } from "../src/generated/prisma/client";
import { createAuth } from "../src/lib/auth";
import { accountMail, flushAccountMail } from "../src/lib/auth-mail";
import { claimAdmin } from "../src/lib/auth-setup";

// Table names as Prisma creates them. Adjust here if the schema uses @@map.
const TBL = { user: '"user"', account: 'account', verification: 'verification', rateLimit: 'rate_limit', contact: 'contact' };

const TEST_DB = process.env.TEST_DATABASE_URL;
const ORIGIN = "https://tracker.test.example";
const PASSWORD = "test-password-123";
type Sent = { to: string[]; from: string; subject: string; text: string };

let sent: Sent[] = [];
let resendStatus = 200;
const logged: string[] = [];

function env(on: boolean) {
  const set = (k: string, v: string) => (process.env[k] = v);
  set("BETTER_AUTH_URL", ORIGIN);
  set("BETTER_AUTH_SECRET", "test-only-secret-not-used-anywhere-else-0123456789");
  set("VERCEL_URL", "");
  set("VERCEL_PROJECT_PRODUCTION_URL", "");
  set("RESEND_API_KEY", on ? "re_test_key" : "");
  set("ACCOUNT_EMAIL_FROM", on ? "Tracker <accounts@test.example>" : "");
}

const fetchStub = async (url: string | URL | Request, init?: RequestInit) => {
  assert.equal(String(url), "https://api.resend.com/emails");
  assert.ok(init?.signal instanceof AbortSignal);
  assert.equal((init.headers as Record<string, string>).Authorization, "Bearer re_test_key");
  if (resendStatus === 0) throw new DOMException("timed out", "TimeoutError");
  sent.push(JSON.parse(init.body as string));
  return new Response(JSON.stringify({ id: "x" }), { status: resendStatus });
};

const cookieOf = (res: Response) => res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
const linkIn = (mail: Sent) => new URL(mail.text.match(/https?:\/\/\S+/)![0]);
const tokenIn = (mail: Sent) => new URLSearchParams(linkIn(mail).hash.slice(1)).get("token")!;

function client(prisma: PrismaClient) {
  const auth = createAuth(prisma);
  async function request(method: string, url: string, body?: object, headers: Record<string, string> = {}) {
    const res = await auth.handler(
      new Request(url, {
        method,
        headers: { "Content-Type": "application/json", Origin: ORIGIN, ...headers },
        body: body ? JSON.stringify(body) : undefined,
      }),
    );
    await flushAccountMail();
    return res;
  }
  /** Rate limits are tested on their own; other tests start from a clean count. */
  async function post(path: string, body: object, headers?: Record<string, string>) {
    await prisma.$executeRawUnsafe(`delete from ${TBL.rateLimit}`);
    return request("POST", `${ORIGIN}/api/auth${path}`, body, headers);
  }
  return {
    request,
    post,
    signUp: (email: string, extra: object = {}) =>
      post("/sign-up/email", { name: "Test Person", email, password: PASSWORD, ...extra }),
    signIn: (email: string, password = PASSWORD) => post("/sign-in/email", { email, password }),
    askReset: (email: string) => post("/request-password-reset", { email }),
  };
}

const sql = <T = Record<string, unknown>>(prisma: PrismaClient, text: string, ...params: unknown[]) =>
  prisma.$queryRawUnsafe<T[]>(text, ...params);

const userRow = async (prisma: PrismaClient, email: string) =>
  (await sql<{ id: string; emailVerified: boolean; status: string }>(
    prisma, `select id, email_verified as "emailVerified", status from ${TBL.user} where email = $1`, email,
  ))[0];

describe("account email", { skip: TEST_DB ? false : "TEST_DATABASE_URL is not set" }, () => {
  let prisma: PrismaClient;
  let c: ReturnType<typeof client>;

  async function insertAccount(id: string, email: string, role: string, status: string) {
    const hash = await (await createAuth(prisma).$context).password.hash(PASSWORD);
    await sql(prisma, `insert into ${TBL.user} (id, name, email, role, status, created_at, updated_at) values ($1, $1, $2, $3, $4, now() - interval '1 day', now())`, id, email, role, status);
    await sql(prisma, `insert into ${TBL.account} (id, user_id, account_id, provider_id, password, created_at, updated_at) values ($1, $2, $2, 'credential', $3, now(), now())`, `acc-${id}`, id, hash);
  }

  before(async () => {
    globalThis.fetch = fetchStub as unknown as typeof fetch;
    mock.method(console, "log", (...a: unknown[]) => void logged.push(a.map(String).join(" ")));
    mock.method(console, "warn", (...a: unknown[]) => void logged.push(a.map(String).join(" ")));
    mock.method(console, "error", (...a: unknown[]) => void logged.push(a.map(String).join(" ")));
    prisma = createPrismaClient(TEST_DB);
    // Refuses a database that holds the app's grants. Some local Postgres servers ignore the database
    // name in the URL, so a "test" URL can still be the real one. This test empties every table.
    const [{ n }] = await sql<{ n: number }>(prisma, `select count(*)::int as n from "Grant"`);
    if (n > 0) throw new Error("TEST_DATABASE_URL points at a database with grants. Use an empty, disposable server.");
    // Disposable test database, as in tests/sponsors/helpers.ts: start from empty tables, because
    // these tests need "no approved admin yet" and fixed fixtures.
    const tables = await sql<{ tablename: string }>(prisma, `select tablename from pg_tables where schemaname = 'public' and tablename <> '_prisma_migrations'`);
    if (tables.length) await prisma.$executeRawUnsafe(`truncate table ${tables.map((t) => `"${t.tablename}"`).join(", ")} cascade`);
    // The app needs these singleton rows (the migration inserts them); restore them after clearing.
    await prisma.$executeRawUnsafe(`insert into settings (id) values (true) on conflict do nothing`);
    await prisma.$executeRawUnsafe(`insert into app_version (id) values (true) on conflict do nothing`);
    env(true);
    c = client(prisma);
  });

  after(async () => {
    await prisma.$disconnect();
    mock.restoreAll();
  });

  beforeEach(async () => {
    await flushAccountMail();
    sent = [];
    resendStatus = 200;
    logged.length = 0;
  });

  it("needs both settings and a configured address", () => {
    env(false);
    assert.equal(accountMail(), null);
    process.env.RESEND_API_KEY = "re_test_key"; // the shared-address feature alone
    assert.equal(accountMail(), null);
    env(true);
    process.env.BETTER_AUTH_URL = "";
    assert.equal(accountMail(), null);
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "prod.test.example";
    assert.equal(accountMail()?.origin, "https://prod.test.example");
    env(true);
  });

  it("does not block first-time setup, even if mail is broken", async () => {
    resendStatus = 403;
    const res = await c.signUp("first@test.example");
    assert.equal(res.status, 200);
    assert.ok(!cookieOf(res).includes("session_token"));
    assert.equal((await c.signIn("first@test.example")).status, 200);
    assert.ok(logged.join("\n").includes("Resend returned 403"));
    await sql(prisma, `update ${TBL.user} set role = 'admin', status = 'approved' where email = 'first@test.example'`);
  });

  it("never locks out accounts that existed before", async () => {
    await insertAccount("old-admin", "oldadmin@test.example", "admin", "approved");
    await insertAccount("old-member", "oldmember@test.example", "member", "approved");
    await insertAccount("old-pending", "oldpending@test.example", "member", "pending");
    for (const email of ["oldadmin@test.example", "oldmember@test.example", "oldpending@test.example", "first@test.example"]) {
      assert.equal((await c.signIn(email)).status, 200, email);
    }
    assert.deepEqual(sent, []);
  });

  it("asks a new account to confirm, with a link to the configured address only", async () => {
    const res = await c.request(
      "POST",
      "https://evil.example/api/auth/sign-up/email",
      { name: "Visit evil.example now", email: "new@test.example", password: PASSWORD, callbackURL: "/elsewhere" },
      { Host: "evil.example", "X-Forwarded-Host": "evil.example", "X-Forwarded-Proto": "https" },
    );
    assert.equal(res.status, 200);
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].to, ["new@test.example"]);
    assert.ok(!sent[0].text.includes("evil.example"));
    const link = linkIn(sent[0]);
    assert.equal(link.origin, ORIGIN);
    assert.equal(link.pathname, "/sign-in");

    const blocked = await c.signIn("new@test.example");
    assert.equal(blocked.status, 403);
    assert.equal((await blocked.json()).code, "EMAIL_NOT_VERIFIED");
    assert.equal((await c.signIn("new@test.example", "wrong-password-1")).status, 401);

    assert.equal((await c.post("/send-verification-email", { email: "new@test.example" })).status, 200);
    assert.equal(sent.length, 2);

    const token = new URLSearchParams(link.hash.slice(1)).get("confirm")!;
    assert.equal(link.search, "");
    assert.equal((await c.request("GET", `${ORIGIN}/api/auth/verify-email?token=${token}`)).status, 404);
    const confirm = (email: string, password: string, value = token) =>
      c.post("/sign-in/email", { email, password }, { "x-confirm-token": value });
    assert.equal((await confirm("new@test.example", "wrong-password-1")).status, 401);
    assert.equal((await confirm("new@test.example", PASSWORD, `${token.slice(0, -3)}abc`)).status, 403);
    await c.signUp("other-new@test.example");
    assert.equal((await confirm("other-new@test.example", PASSWORD)).status, 403);
    assert.equal((await userRow(prisma, "new@test.example")).emailVerified, false);

    assert.equal((await confirm("new@test.example", PASSWORD)).status, 200);
    assert.deepEqual(
      { v: (await userRow(prisma, "new@test.example")).emailVerified, s: (await userRow(prisma, "new@test.example")).status },
      { v: true, s: "pending" },
    );
    assert.equal((await c.signIn("new@test.example")).status, 200);
  });

  it("answers the same for a used address, and sends nothing", async () => {
    const fresh = await (await c.signUp("another@test.example")).json();
    sent = [];
    const again = await c.signUp("new@test.example");
    assert.equal(again.status, 200);
    assert.deepEqual(Object.keys((await again.json()).user).sort(), Object.keys(fresh.user).sort());
    assert.deepEqual(sent, []);
  });

  it("ignores attempts to choose role, status, verification or id", async () => {
    await c.signUp("mass@test.example", { role: "admin", status: "approved", emailVerified: true, id: "chosen-id" });
    const row = await userRow(prisma, "mass@test.example");
    assert.equal(row.emailVerified, false);
    assert.equal(row.status, "pending");
    assert.equal((await sql<{ role: string }>(prisma, `select role from ${TBL.user} where email = 'mass@test.example'`))[0].role, "member");
    assert.notEqual(row.id, "chosen-id");
  });

  it("caps confirmation mail in total", async () => {
    await sql(prisma, `delete from ${TBL.verification} where identifier like 'account-mail:%'`);
    await sql(
      prisma,
      `insert into ${TBL.verification} (id, identifier, value, expires_at, created_at, updated_at)
       select 'cap' || n, 'account-mail:confirm:cap' || n, 'x', now() + interval '1 hour', now(), now() from generate_series(1, 60) n`,
    );
    await c.signUp("overcap@test.example");
    assert.deepEqual(sent, []);
    await sql(prisma, `delete from ${TBL.verification} where identifier like 'account-mail:%'`);
  });

  it("resets a password once, signing out everywhere", async () => {
    const session = cookieOf(await c.signIn("oldmember@test.example"));
    const known = await c.askReset("oldmember@test.example");
    await c.askReset("oldmember@test.example");
    assert.equal(sent.length, 2);
    const unknown = await c.askReset("nobody@test.example");
    assert.equal(unknown.status, known.status);
    assert.deepEqual(await unknown.json(), await known.json());
    assert.equal(sent.length, 2);

    const link = linkIn(sent[0]);
    assert.equal(link.origin, ORIGIN);
    assert.equal(link.pathname, "/reset-password");
    assert.equal(link.search, "");
    const [token, other] = sent.map(tokenIn);

    const newPassword = "another-password-456";
    assert.equal((await c.post("/reset-password", { token, newPassword: "short" })).status, 400);
    assert.equal((await c.post("/reset-password", { token, newPassword })).status, 200);
    assert.equal((await c.post("/reset-password", { token, newPassword })).status, 400);
    assert.equal((await c.post("/reset-password", { token: other, newPassword })).status, 400);

    const old = await c.request("GET", `${ORIGIN}/api/auth/get-session`, undefined, { Cookie: session });
    assert.equal(await old.json(), null);
    assert.equal((await c.signIn("oldmember@test.example")).status, 401);
    assert.equal((await c.signIn("oldmember@test.example", newPassword)).status, 200);
    const row = await userRow(prisma, "oldmember@test.example");
    assert.equal(row.emailVerified, true);
    assert.equal(row.status, "approved");
  });

  it("does not mail a sponsor contact who has not been approved", async () => {
    const org = await prisma.organization.create({ data: { name: "Test Org", nameKey: "test org", createdById: "old-admin", updatedById: "old-admin" } });
    await prisma.contact.create({ data: { organizationId: org.id, name: "Sam", email: "sam@sponsor.test.example", createdById: "old-admin" } });
    assert.equal((await c.signUp("Sam@sponsor.test.example")).status, 200);
    await c.askReset("sam@sponsor.test.example");
    await c.post("/send-verification-email", { email: "sam@sponsor.test.example" });
    assert.deepEqual(sent, []);
  });

  it("survives mail failures without logging addresses, tokens or links", async () => {
    for (const status of [500, 0]) {
      resendStatus = status;
      assert.equal((await c.askReset("oldpending@test.example")).status, 200);
    }
    await c.askReset("nobody@test.example");
    await c.signUp("oldpending@test.example");
    const output = logged.join("\n");
    assert.ok(output.includes("Resend returned 500"));
    assert.ok(output.includes("TimeoutError"));
    assert.doesNotMatch(output, /@|https?:\/\/|token=/);
    for (const mail of sent) assert.ok(!output.includes(tokenIn(mail)));
  });

  it("limits the first-admin setup code to 10 wrong tries an hour", async () => {
    process.env.ADMIN_SETUP_CODE = "correct-setup-code-1";
    await sql(prisma, `delete from ${TBL.verification} where identifier = 'admin-setup-attempt'`);
    await insertAccount("would-be-admin", "wouldbe@test.example", "member", "pending");
    await sql(prisma, `update ${TBL.user} set role = 'member', status = 'pending'`);
    for (let i = 0; i < 10; i++) {
      await assert.rejects(claimAdmin(prisma, "would-be-admin", "wrong-setup-code-x"), /not valid/);
    }
    await assert.rejects(claimAdmin(prisma, "would-be-admin", "correct-setup-code-1"), /Too many tries/);
    assert.equal((await userRow(prisma, "wouldbe@test.example")).status, "pending");
    delete process.env.ADMIN_SETUP_CODE;
  });
});

describe("account email switched off", { skip: TEST_DB ? false : "TEST_DATABASE_URL is not set" }, () => {
  it("behaves as before and never sends", async () => {
    const prisma = createPrismaClient(TEST_DB);
    try {
      env(false);
      sent = [];
      const c = client(prisma);
      const first = await c.signUp("off@test.example");
      assert.equal(first.status, 200);
      assert.ok(cookieOf(first).includes("session_token"));
      assert.equal((await c.signUp("off@test.example")).status, 422);
      assert.equal((await c.signIn("off@test.example")).status, 200);
      assert.equal((await c.askReset("off@test.example")).status, 400);
      assert.equal((await c.post("/send-verification-email", { email: "off@test.example" })).status, 400);
      assert.deepEqual(sent, []);
    } finally {
      await prisma.$disconnect();
    }
  });

  it("blocks sign-up for a sponsor contact address when account email is off", async () => {
    const prisma = createPrismaClient(TEST_DB);
    try {
      env(false);
      const c = client(prisma);
      await prisma.user.create({ data: { id: "off-admin", name: "Off Admin", email: "off-admin@test.example", role: "admin", status: "approved" } });
      const org = await prisma.organization.create({ data: { name: "Off Org", nameKey: "off org", createdById: "off-admin", updatedById: "off-admin" } });
      await prisma.contact.create({ data: { organizationId: org.id, name: "Pat", email: "pat@off.test.example", createdById: "off-admin" } });
      const res = await c.signUp("pat@off.test.example");
      assert.equal(res.status, 400);
    } finally {
      await prisma.$disconnect();
    }
  });
});
