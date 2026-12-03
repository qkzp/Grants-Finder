// Ported from the tracker's tests/security-data.test.ts. Made-up fixtures only.
// Not ported here (owned by the intake and UI work): the signed inbound-mail cases, the spreadsheet
// import checks, and the per-page "checks the caller" scan (the page layout is the UI agent's).
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import type { Actor } from "../../src/lib/sponsors/actor";
import * as admin from "../../src/lib/sponsors/admin";
import * as awards from "../../src/lib/sponsors/awards";
import type { Db } from "../../src/lib/sponsors/db";
import { fileEmail, htmlToText, ingestEmail } from "../../src/lib/sponsors/emails";
import { exportSpreadsheet } from "../../src/lib/sponsors/exporter";
import { mailtoHref, normalizeEmail } from "../../src/lib/sponsors/match";
import { activeClaim, createOrganization, deleteContact, deleteOrganization } from "../../src/lib/sponsors/orgs";
import { freshDb } from "./helpers";

const root = path.resolve(process.cwd());
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const files = (dir: string) =>
  readdirSync(path.join(root, dir), { recursive: true, encoding: "utf8" })
    .map((f) => path.posix.join(dir, f.replaceAll("\\", "/")))
    .filter((f) => /\.tsx?$/.test(f));

describe("admin rules hold in the data layer", () => {
  const member: Actor = { id: "m", name: "M", email: "m@test.example", role: "member" };
  const untouchable = new Proxy({}, { get: () => { throw new Error("database touched"); } }) as Db;
  const id = "00000000-0000-0000-0000-000000000000";

  const cases: Record<string, () => Promise<unknown>> = {
    setMember: () => admin.setMember(untouchable, member, "x", "make-admin"),
    resetPassword: () => admin.resetPassword(untouchable, member, "x", "hash"),
    addAlias: () => admin.addAlias(untouchable, member, "x", "a@b.example"),
    removeAlias: () => admin.removeAlias(untouchable, member, "a@b.example"),
    saveSettings: () => admin.saveSettings(untouchable, member, { groupName: "x", currency: "USD", timeZone: "UTC" }),
    deleteOrganization: () => deleteOrganization(untouchable, member, id),
    deleteContact: () => deleteContact(untouchable, member, id),
    deleteAward: () => awards.deleteAward(untouchable, member, id),
    addPayment: () => awards.addPayment(untouchable, member, id, { amountCents: 1, receivedOn: "2026-01-01", method: "", note: "" }),
    deletePayment: () => awards.deletePayment(untouchable, member, id),
    addTier: () => awards.addTier(untouchable, member, "x", 1),
    deleteTier: () => awards.deleteTier(untouchable, member, id),
    exportSpreadsheet: () => exportSpreadsheet(untouchable, member, "csv", false),
  };
  for (const [name, call] of Object.entries(cases)) {
    it(`${name} refuses a member`, async () => {
      await assert.rejects(call(), /Only an admin/);
    });
  }
});

describe("client code", () => {
  it("never pulls server modules into the browser", () => {
    const resolve = (from: string, spec: string) => {
      const base = spec.startsWith("@/") ? `src/${spec.slice(2)}` : spec.startsWith(".") ? path.posix.join(path.posix.dirname(from), spec) : null;
      if (!base) return null;
      return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((f) => existsSync(path.join(root, f)) && statSync(path.join(root, f)).isFile()) ?? null;
    };
    const queue = [...files("src/app"), ...files("src/components")].filter((f) => read(f).startsWith('"use client"'));
    const seen = new Set<string>();
    while (queue.length) {
      const file = queue.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      // Type-only imports are erased at build time, so they cannot pull server code into the bundle.
      const source = read(file).replace(/^﻿/, "").replace(/^import type\b[^;]*;/gm, "");
      if (source.startsWith('"use server"')) continue; // becomes a remote call, not bundled code
      assert.doesNotMatch(
        source,
        /process\.env|from "node:|@\/lib\/prisma"|@\/lib\/sponsors\/(db|admin|emails|exporter|orgs|awards|queries|importer|inbound|mail)"|\/(db|admin|mail|inbound|importer)"/,
        file,
      );
      for (const m of source.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?from\s+"([^"]+)"/gm)) {
        const next = resolve(file, m[1]);
        if (next) queue.push(next);
      }
    }
    assert.ok(seen.size > 0, "no client components were found to check");
  });
});

describe("hostile text", () => {
  const quickly = (work: () => unknown) => {
    const start = performance.now();
    work();
    assert.ok(performance.now() - start < 1500);
  };
  const N = 200_000;

  it("does not stall on long runs without an address", () => {
    quickly(() => normalizeEmail("a".repeat(N)));
    quickly(() => normalizeEmail("a@" + "a.".repeat(N / 2) + "1"));
    assert.equal(normalizeEmail('"Pat" <Pat.Doe@Example.com>'), "pat.doe@example.com");
  });

  it("does not stall turning broken HTML into text", () => {
    for (const piece of ["<", "<br", "<script", "<style>"]) quickly(() => htmlToText(piece.repeat(N / piece.length)));
    assert.equal(htmlToText("<style>x{}</style><p>Hello</p><script>bad()</script> there"), "Hello\n there");
  });

  it("does not let a contact address add recipients to a mail link", () => {
    const stored = normalizeEmail("hi?bcc=thief@evil.example")!;
    assert.ok(!mailtoHref(stored).includes("?"));
    assert.equal(mailtoHref("pat@example.com"), "mailto:pat@example.com");
  });
});

describe("email filing with the database", () => {
  let db: Db;
  let close: () => Promise<void>;
  const owner: Actor = { id: "u-own", name: "Test Owner", email: "owner@team.example", role: "admin" };
  const gone: Actor = { id: "u-gone", name: "Gone", email: "gone@team.example", role: "member" };

  before(async () => {
    ({ db, close } = await freshDb([owner, gone]));
  });
  after(async () => {
    await close?.();
  });

  it("forwarded headers do not stall on blank lines", async () => {
    const start = performance.now();
    await ingestEmail(db, owner.id, { source: "pasted", from: "", to: [], subject: "x", text: "\n".repeat(99_000) + "end" });
    assert.ok(performance.now() - start < 3000);
  });

  it("filing mail from someone turned off does not give them the company", async () => {
    const saved = await ingestEmail(db, gone.id, { source: "pasted", from: "x@nowhere.example", to: [], subject: "Later", text: "Body" });
    if ("duplicate" in saved) throw new Error("unexpected");
    await admin.setMember(db, owner, gone.id, "disable");
    const org = await createOrganization(db, owner, {
      name: "Quill Test Works", website: "", notes: "", claim: false, contact: { name: "", email: "", phone: "", title: "" },
    }, false);
    if (!("id" in org)) throw new Error("unexpected");
    await fileEmail(db, owner, saved.id, org.id, "replied");
    assert.equal(await activeClaim(db, org.id), undefined);
  });
});
