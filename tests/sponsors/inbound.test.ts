// Tests for the Resend inbound webhook (handleInbound). Runs against the disposable database in
// SPONSORS_TEST_DATABASE_URL. Signatures are made with the svix package and a test-only secret.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Webhook } from "svix";
import type { Actor } from "../../src/lib/sponsors/actor";
import type { Db } from "../../src/lib/sponsors/db";
import { handleInbound, type FetchEmail, type ReceivedEmail } from "../../src/lib/sponsors/inbound";
import { freshDb, TEST_DATABASE_URL } from "./helpers";

const SECRET = "whsec_" + Buffer.from("inbound-test-secret-only").toString("base64");
const ann: Actor = { id: "u-ann", name: "Test Ann", email: "ann@test.example", role: "member" };
const admin: Actor = { id: "u-admin", name: "Test Admin", email: "admin@test.example", role: "admin" };

let db: Db;
let close: () => Promise<void>;
let previousSecret: string | undefined;

before(async () => {
  previousSecret = process.env.RESEND_WEBHOOK_SECRET;
  process.env.RESEND_WEBHOOK_SECRET = SECRET;
  ({ db, close } = await freshDb([admin, ann]));
});
after(async () => {
  await close?.();
  if (previousSecret === undefined) delete process.env.RESEND_WEBHOOK_SECRET;
  else process.env.RESEND_WEBHOOK_SECRET = previousSecret;
});

function payload(from: string, emailId = "em_1") {
  return JSON.stringify({ type: "email.received", data: { email_id: emailId, from } });
}

/** Signs a body the way Resend (svix) does. */
function signedHeaders(body: string, secret = SECRET, msgId = "msg_1", ts = new Date()) {
  const timestamp = Math.floor(ts.getTime() / 1000).toString();
  const signature = new Webhook(secret).sign(msgId, ts, body);
  return new Headers({ "svix-id": msgId, "svix-timestamp": timestamp, "svix-signature": signature });
}

function mail(overrides: Partial<ReceivedEmail> = {}): ReceivedEmail {
  return {
    from: "ann@test.example",
    to: ["inbox@tracker.example"],
    subject: "Sponsorship follow-up",
    text: "Thanks for the call.",
    message_id: `<${Math.random().toString(36).slice(2)}@test.example>`,
    created_at: new Date().toISOString(),
    authentication: { dmarc: "pass" },
    ...overrides,
  };
}

/** A fake Resend fetch that records how often it was called. */
function fakeFetch(email: ReceivedEmail) {
  const calls: string[] = [];
  const fetchEmail: FetchEmail = async (id) => {
    calls.push(id);
    return email;
  };
  return { fetchEmail, calls };
}

async function run(body: string, headers: Headers, email: ReceivedEmail = mail()) {
  const { fetchEmail, calls } = fakeFetch(email);
  const out = await handleInbound(db, body, headers, process.env.RESEND_WEBHOOK_SECRET!, fetchEmail);
  return { ...out, fetchCalls: calls.length };
}

describe("inbound webhook signature", { skip: TEST_DATABASE_URL ? false : "SPONSORS_TEST_DATABASE_URL is not set" }, () => {
  it("rejects a request with no svix signature headers", async () => {
    const body = payload("Ann <ann@test.example>");
    const out = await run(body, new Headers());
    assert.equal(out.status, 401);
    assert.equal(out.result, "bad signature");
    assert.equal(out.fetchCalls, 0);
  });

  it("rejects a signature made with a different secret", async () => {
    const body = payload("Ann <ann@test.example>");
    const wrong = "whsec_" + Buffer.from("some-other-secret").toString("base64");
    const out = await run(body, signedHeaders(body, wrong));
    assert.equal(out.status, 401);
    assert.equal(out.result, "bad signature");
    assert.equal(out.fetchCalls, 0);
  });

  it("rejects a valid signature over a body that was changed afterwards", async () => {
    const signed = payload("Ann <ann@test.example>");
    const headers = signedHeaders(signed);
    const out = await run(payload("Ann <ann@test.example>", "em_other"), headers);
    assert.equal(out.status, 401);
    assert.equal(out.fetchCalls, 0);
  });

  it("rejects a stale timestamp", async () => {
    const body = payload("Ann <ann@test.example>");
    const old = new Date(Date.now() - 60 * 60 * 1000);
    const out = await run(body, signedHeaders(body, SECRET, "msg_old", old));
    assert.equal(out.status, 401);
  });
});

describe("inbound sender checks", { skip: TEST_DATABASE_URL ? false : "SPONSORS_TEST_DATABASE_URL is not set" }, () => {
  it("refuses a display name that contains an @ address", async () => {
    const body = payload('"ann@test.example" <attacker@evil.example>');
    const out = await run(body, signedHeaders(body));
    assert.equal(out.status, 200);
    assert.equal(out.result, "rejected");
    assert.equal(out.fetchCalls, 0);
  });

  it("refuses a display name that contains angle brackets", async () => {
    const body = payload('"<ann>" <ann@test.example>');
    const out = await run(body, signedHeaders(body));
    assert.equal(out.status, 200);
    assert.equal(out.result, "rejected");
    assert.equal(out.fetchCalls, 0);
  });

  it("refuses an empty From", async () => {
    const body = payload("");
    const out = await run(body, signedHeaders(body));
    assert.equal(out.status, 200);
    assert.equal(out.result, "rejected");
    assert.equal(out.fetchCalls, 0);
  });

  it("refuses when the message's own From is empty, even if the event names a member", async () => {
    const body = payload("ann@test.example");
    const out = await run(body, signedHeaders(body), mail({ from: "" }));
    assert.equal(out.status, 200);
    assert.equal(out.result, "rejected");
    assert.equal(out.fetchCalls, 1);
  });
});

describe("inbound DMARC", { skip: TEST_DATABASE_URL ? false : "SPONSORS_TEST_DATABASE_URL is not set" }, () => {
  const cases: [string, Partial<ReceivedEmail>][] = [
    ["dmarc fail", { authentication: { dmarc: "fail" } }],
    ["dmarc none", { authentication: { dmarc: "none" } }],
    ["dmarc missing", { authentication: {} }],
    ["authentication missing", { authentication: null }],
    ["dmarc pass as a non-string", { authentication: { dmarc: true } }],
    ["dmarc PASS in another case", { authentication: { dmarc: "PASS" } }],
  ];
  for (const [name, overrides] of cases) {
    it(`refuses ${name}`, async () => {
      const body = payload("ann@test.example");
      const out = await run(body, signedHeaders(body), mail(overrides));
      assert.equal(out.status, 200);
      assert.equal(out.result, "rejected");
      assert.equal(out.fetchCalls, 1);
    });
  }
});

describe("inbound accepted message", { skip: TEST_DATABASE_URL ? false : "SPONSORS_TEST_DATABASE_URL is not set" }, () => {
  it("accepts a validly signed message from a known member with DMARC pass", async () => {
    const body = payload("Test Ann <ann@test.example>", "em_ok");
    const out = await run(body, signedHeaders(body, SECRET, "msg_ok"), mail());
    assert.equal(out.status, 200);
    assert.notEqual(out.result, "rejected");
    assert.notEqual(out.result, "bad signature");
    assert.ok(["filed", "unfiled", "duplicate"].includes(out.result), `unexpected result ${out.result}`);
    assert.equal(out.fetchCalls, 1);
  });
});
