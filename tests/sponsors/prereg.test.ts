// Sign-up block with account email off: sponsor contacts and member aliases cannot self-register.
// Runs against the disposable PostgreSQL database in SPONSORS_TEST_DATABASE_URL (truncated on every run).
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createPrismaClient } from "../../src/lib/prisma";
import type { PrismaClient } from "../../src/generated/prisma/client";
import { blocksPreRegistration, normalizeAddress } from "../../src/lib/auth";
import { freshDb, TEST_DATABASE_URL } from "./helpers";

const ADMIN = { id: "admin-prereg", name: "Test Admin", email: "admin-prereg@test.example", role: "admin" } as const;

describe("normalizeAddress", () => {
  it("lowercases, trims and strips a +tag from the local part", () => {
    assert.deepEqual(normalizeAddress("  Jane.Doe+news@Example.COM "), { local: "jane.doe", domain: "example.com" });
  });

  it("returns null for text that is not an address", () => {
    assert.equal(normalizeAddress("no-at-sign"), null);
    assert.equal(normalizeAddress("@example.com"), null);
    assert.equal(normalizeAddress("jane@"), null);
  });
});

describe("blocksPreRegistration", { skip: TEST_DATABASE_URL ? false : "SPONSORS_TEST_DATABASE_URL is not set" }, () => {
  let prisma: PrismaClient;
  let close: () => Promise<void>;
  let db: Awaited<ReturnType<typeof freshDb>>["db"];

  before(async () => {
    const fixture = await freshDb([ADMIN]);
    db = fixture.db;
    close = fixture.close;
    prisma = createPrismaClient(TEST_DATABASE_URL!);
    await db.query(
      `insert into organizations (id, name, name_key, created_by, updated_by) values ($1, 'Acme', 'acme', $2, $2)`,
      ["00000000-0000-4000-8000-000000000001", ADMIN.id],
    );
    const addContact = (email: string) =>
      db.query(
        `insert into contacts (organization_id, name, name_key, email, email_domain, created_by)
         values ($1, 'Sponsor', 'sponsor', $2, split_part($2, '@', 2), $3)`,
        ["00000000-0000-4000-8000-000000000001", email, ADMIN.id],
      );
    await addContact("pat.sponsor@acme.example");
    await addContact("tagged+billing@globex.example");
    await db.query(
      `insert into member_aliases (email, user_id) values ($1, $2)`,
      ["alias.member@members.example", ADMIN.id],
    );
  });

  after(async () => {
    await prisma?.$disconnect();
    await close?.();
  });

  const blocked = (email: string) => blocksPreRegistration(prisma, email);

  it("blocks the exact contact address", async () => {
    assert.equal(await blocked("pat.sponsor@acme.example"), true);
  });

  it("blocks a contact address that differs only in case or surrounding spaces", async () => {
    assert.equal(await blocked("  PAT.SPONSOR@ACME.EXAMPLE "), true);
  });

  it("blocks a +tag variant of a contact address", async () => {
    assert.equal(await blocked("pat.sponsor+signup@acme.example"), true);
  });

  it("blocks a contact address stored with a +tag when the plain address signs up", async () => {
    assert.equal(await blocked("tagged@globex.example"), true);
  });

  it("blocks a subdomain address of the contact's domain", async () => {
    assert.equal(await blocked("pat.sponsor@mail.acme.example"), true);
    assert.equal(await blocked("Pat.Sponsor+x@deep.mail.acme.example"), true);
  });

  it("does not block a parent domain of the contact's domain", async () => {
    assert.equal(await blocked("pat.sponsor@example"), false);
  });

  it("does not block a look-alike domain", async () => {
    assert.equal(await blocked("pat.sponsor@notacme.example"), false);
    assert.equal(await blocked("pat.sponsor@acme.example.org"), false);
  });

  it("does not block a different local part on the contact's domain", async () => {
    assert.equal(await blocked("someone.else@acme.example"), false);
  });

  it("blocks a member alias address, with or without a +tag", async () => {
    assert.equal(await blocked("alias.member@members.example"), true);
    assert.equal(await blocked("Alias.Member+tools@members.example"), true);
  });

  it("blocks a subdomain address of a member alias domain", async () => {
    assert.equal(await blocked("alias.member@x.members.example"), true);
  });

  it("allows an unrelated address", async () => {
    assert.equal(await blocked("new.person@unrelated.example"), false);
  });

  it("allows input that is not an address", async () => {
    assert.equal(await blocked("not-an-address"), false);
  });
});
