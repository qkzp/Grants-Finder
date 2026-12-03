// Ported from the tracker's tests/services.test.ts. Made-up fixtures only.
// Not ported here (owned by the intake and auth work): the spreadsheet import, signed inbound mail,
// and the sign-in rules.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import type { Actor } from "../../src/lib/sponsors/actor";
import { addPayment, addTier, createAward, updateAward, type AwardInput } from "../../src/lib/sponsors/awards";
import type { Db } from "../../src/lib/sponsors/db";
import { findDuplicates, parseSearch } from "../../src/lib/sponsors/duplicates";
import { deleteEmail, fileEmail, ingestEmail, parseEml } from "../../src/lib/sponsors/emails";
import { domainOf, normalizeName } from "../../src/lib/sponsors/match";
import { parseCents } from "../../src/lib/sponsors/money";
import { claimOrganization, createOrganization, deleteContact, deleteOrganization, logOutreach, releaseClaim } from "../../src/lib/sponsors/orgs";
import { dashboard, listOrganizations, organizationDetail } from "../../src/lib/sponsors/queries";
import { assertMatches, freshDb } from "./helpers";

const admin: Actor = { id: "u-admin", name: "Test Admin", email: "admin@test.example", role: "admin" };
const ann: Actor = { id: "u-ann", name: "Test Ann", email: "ann@test.example", role: "member" };
const bo: Actor = { id: "u-bo", name: "Test Bo", email: "bo@test.example", role: "member" };

let db: Db;
let close: () => Promise<void>;
before(async () => {
  ({ db, close } = await freshDb([admin, ann, bo]));
});
after(async () => {
  await close?.();
});

const noContact = { name: "", email: "", phone: "", title: "" };
const newOrg = (name: string, extra: Partial<Parameters<typeof createOrganization>[2]> = {}) => ({
  name, website: "", notes: "", claim: true, contact: noContact, ...extra,
});
async function mustCreate(actor: Actor, input: Parameters<typeof createOrganization>[2], confirm = false) {
  const result = await createOrganization(db, actor, input, confirm);
  if (!("id" in result)) throw new Error("blocked: " + result.duplicates.map((d) => d.name).join());
  return result.id;
}

describe("normalizing", () => {
  it("ignores case, accents, punctuation and company endings", () => {
    for (const v of ["Zephyr Widgets, Inc.", "ZEPHYR WIDGETS LLC", "The Zéphyr Widgets Company"]) {
      assert.equal(normalizeName(v), "zephyr widgets");
    }
    assert.equal(normalizeName("Smith & Co."), "smith");
    assert.equal(normalizeName("Co"), "co");
  });
  it("finds the company domain and ignores shared providers", () => {
    assert.equal(domainOf("https://www.zephyr.example.com/about?x=1"), "example.com");
    assert.equal(domainOf("Jane@Mail.Zephyrwidgets.com"), "zephyrwidgets.com");
    assert.equal(domainOf("someone@gmail.com"), null);
    assert.equal(domainOf("not a website"), null);
  });
  it("parses money strictly", () => {
    assert.equal(parseCents("$1,234.5"), 123450);
    assert.equal(parseCents("0.29"), 29);
    assert.equal(parseCents("12.345"), null);
    assert.equal(parseCents("-5"), null);
    assert.equal(parseCents("about 500"), null);
  });
});

describe("duplicates, claims and outreach", () => {
  let id: string;
  it("flags near-duplicates and shows who has it", async () => {
    id = await mustCreate(ann, newOrg("Zephyr Widgets, Inc.", {
      website: "https://zephyrwidgets.com",
      contact: { name: "Jane Quill", email: "jane@zephyrwidgets.com", phone: "", title: "" },
    }));
    for (const query of ["zephyr widgets llc", "ZephyrWidgets", "www.zephyrwidgets.com", "bob@zephyrwidgets.com", "Jane Quill", "zeph"]) {
      const found = await findDuplicates(db, parseSearch(query));
      assert.ok(found.map((f) => f.id).includes(id), query);
      assert.equal(found[0].claimedBy, "Test Ann");
    }
    assert.deepEqual(await findDuplicates(db, parseSearch("Orchard Dental")), []);
  });
  it("blocks adding a duplicate unless confirmed", async () => {
    const blocked = await createOrganization(db, bo, newOrg("zephyr widgets"), false);
    assert.ok("duplicates" in blocked);
    assert.equal(blocked.duplicates[0].level, "match");
  });
  it("lets only one of two simultaneous adds through", async () => {
    const results = await Promise.all([
      createOrganization(db, ann, newOrg("Marigold Foundry"), false),
      createOrganization(db, bo, newOrg("Marigold Foundry LLC"), false),
    ]);
    assert.equal(results.filter((r) => "id" in r).length, 1);
  });
  it("allows one active claim", async () => {
    await assert.rejects(claimOrganization(db, bo, id), /Test Ann already claimed/);
    await assert.rejects(releaseClaim(db, bo, id), /Only the person/);
  });
  it("warns before contacting someone else's company and keeps history", async () => {
    const entry = { contactId: null, channel: "phone", status: "contacted" as const, occurredOn: "2026-11-01", note: "", followUpOn: "2026-11-08" };
    assert.ok("claimedBy" in (await logOutreach(db, bo, id, entry, false)));
    assert.deepEqual(await logOutreach(db, bo, id, entry, true), { ok: true });
    await logOutreach(db, ann, id, { ...entry, status: "declined", occurredOn: "2026-10-01" }, false);
    const detail = await organizationDetail(db, id);
    assert.equal(detail?.org.status, "contacted"); // the back-dated entry did not overwrite it
    assert.equal(detail?.history.length, 2);
    await assert.rejects(db.query("update outreach set note = 'rewritten'"), /append-only/);
    await assert.rejects(db.query("delete from audit_log"), /append-only/);
  });
  it("searches the list safely", async () => {
    const f = { status: "", owner: "", userId: ann.id, page: 1 };
    assert.equal((await listOrganizations(db, { ...f, search: "jane@" })).total, 1);
    assert.equal((await listOrganizations(db, { ...f, search: "%" })).total, 0);
    assert.equal((await listOrganizations(db, { ...f, search: "'; drop table claims; --" })).total, 0);
  });
  it("deleting a contact keeps the history", async () => {
    const detail = await organizationDetail(db, id);
    await logOutreach(db, ann, id, { contactId: detail!.contacts[0].id, channel: "email", status: "contacted", occurredOn: "2026-11-02", note: "", followUpOn: null }, false);
    await assert.rejects(deleteContact(db, ann, detail!.contacts[0].id), /admin/);
    await deleteContact(db, admin, detail!.contacts[0].id);
    assert.equal((await organizationDetail(db, id))!.history.length, 3);
  });
});

describe("money", () => {
  const award: AwardInput = {
    kind: "sponsorship", title: "", season: "2026", stage: "proposed", pledgedCents: 100_000, inKind: "",
    tierOverrideId: null, applyBy: null, reportDue: null, notes: "",
  };
  it("keeps pledged and received separate and assigns tiers", async () => {
    const orgId = await mustCreate(ann, newOrg("Copper Kettle Works"));
    await assert.rejects(addTier(db, ann, "A", 0), /admin/);
    await addTier(db, admin, "Tier One", 50_000);
    await addTier(db, admin, "Tier Two", 200_000);
    const awardId = await createAward(db, ann, orgId, award);
    const payment = { amountCents: 25_000, receivedOn: "2026-11-05", method: "", note: "" };
    await assert.rejects(addPayment(db, admin, awardId, payment), /Committed/);
    await updateAward(db, ann, awardId, { ...award, stage: "committed" });
    await assert.rejects(addPayment(db, ann, awardId, payment), /admin/);
    await addPayment(db, admin, awardId, payment);
    await assert.rejects(updateAward(db, ann, awardId, { ...award, stage: "declined" }), /Committed/);

    const d = await dashboard(db, "");
    assertMatches(d.money, { pledged: 100_000, received: 25_000, outstanding: 75_000, asked: 0 });
    assert.equal(d.statusCounts.sponsored, 1);
    assert.equal(d.sponsors.find((g) => g.name === "Tier One")?.sponsors.length, 1);
    assert.equal((await dashboard(db, "1999")).money.pledged, 0);
    await assert.rejects(deleteOrganization(db, admin, orgId), /sponsorship or grant/);
  });
});

describe("email filing", () => {
  it("holds unmatched mail for review", async () => {
    const saved = await ingestEmail(db, bo.id, { source: "pasted", from: bo.email, to: ["x@unknown-place.com"], subject: "Hi", text: "Hi" });
    const emailId = (saved as { id: string }).id;
    assertMatches(saved, { organizationId: null });
    await assert.rejects(deleteEmail(db, ann, emailId), /Only the person/);
    const orgId = await mustCreate(bo, newOrg("Harbor Print Shop"));
    await fileEmail(db, bo, emailId, orgId, "contacted");
    await assert.rejects(fileEmail(db, bo, emailId, orgId, "contacted"), /already filed/);
    await deleteEmail(db, bo, emailId);
    assert.equal((await organizationDetail(db, orgId))!.history.length, 1);
  });
  it("reads a forwarded reply", async () => {
    const orgId = await mustCreate(ann, newOrg("Bluefin Optics", {
      website: "bluefinoptics.com",
      contact: { name: "Sam", email: "sam@bluefinoptics.com", phone: "", title: "" },
    }));
    const saved = await ingestEmail(db, ann.id, {
      source: "pasted", from: ann.email, to: [], subject: "Fwd: Re: Sponsorship",
      text: "---------- Forwarded message ----------\nFrom: Sam <sam@bluefinoptics.com>\nTo: ann@test.example\n\nSounds good.",
    });
    assert.ok(!("duplicate" in saved));
    assert.equal(saved.organizationId, orgId);
    assert.equal((await organizationDetail(db, orgId))?.org.status, "replied");
  });
  it("parses .eml files", async () => {
    const raw = "From: A <ann@test.example>\r\nTo: b@bluefinoptics.com\r\nSubject: Hello\r\nMessage-ID: <z@x>\r\n\r\nBody text";
    const mail = await parseEml(new TextEncoder().encode(raw).buffer as ArrayBuffer);
    assertMatches(mail, { from: "ann@test.example", to: ["b@bluefinoptics.com"], subject: "Hello", messageId: "<z@x>" });
  });
});
