import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildGrantIcs, icsFileName } from "../src/lib/ics";

const NOW = new Date("2026-11-29T15:04:05.000Z");

const base = {
  id: "gene-haas",
  title: "Gene Haas Foundation Grant",
  organization: "Gene Haas Foundation",
  dueDate: "2027-03-15" as string | null,
  amountDisplay: "$500 – $1,500",
  applicationUrl: "https://example.org/apply",
};

function unfold(ics: string): string {
  return ics.replace(/\r\n[ \t]/g, "");
}

describe("buildGrantIcs", () => {
  const ics = buildGrantIcs(base, { now: NOW });

  it("has a balanced calendar/event structure", () => {
    const lines = ics.split("\r\n");
    assert.equal(lines[0], "BEGIN:VCALENDAR");
    assert.equal(lines[lines.length - 1], "");
    assert.equal(lines[lines.length - 2], "END:VCALENDAR");
    assert.equal(lines.filter((l) => l === "BEGIN:VEVENT").length, 1);
    assert.equal(lines.filter((l) => l === "END:VEVENT").length, 1);
    assert.ok(ics.includes("VERSION:2.0\r\n"));
    assert.ok(ics.includes("PRODID:-//FIRST Grant Finder//Deadline Export//EN\r\n"));
    assert.ok(ics.includes("CALSCALE:GREGORIAN\r\n"));
    assert.ok(ics.includes("METHOD:PUBLISH\r\n"));
    assert.ok(ics.includes("UID:gene-haas-deadline@first-grant-finder\r\n"));
    assert.ok(ics.includes("TRANSP:TRANSPARENT\r\n"));
    assert.ok(ics.includes("URL:https://example.org/apply\r\n"));
  });

  it("uses CRLF only", () => {
    assert.equal(ics.replace(/\r\n/g, "").match(/[\r\n]/), null);
  });

  it("writes DTSTAMP, DTSTART and DTEND", () => {
    assert.ok(ics.includes("DTSTAMP:20261129T150405Z\r\n"));
    assert.ok(ics.includes("DTSTART;VALUE=DATE:20270315\r\n"));
    assert.ok(ics.includes("DTEND;VALUE=DATE:20270316\r\n"));
  });

  it("rolls DTEND across the year boundary", () => {
    const out = buildGrantIcs({ ...base, dueDate: "2026-12-31" }, { now: NOW });
    assert.ok(out.includes("DTSTART;VALUE=DATE:20261231\r\n"));
    assert.ok(out.includes("DTEND;VALUE=DATE:20270101\r\n"));
  });

  it("includes two display alarms", () => {
    assert.equal(ics.match(/BEGIN:VALARM/g)?.length, 2);
    assert.equal(ics.match(/ACTION:DISPLAY/g)?.length, 2);
    assert.ok(ics.includes("TRIGGER:-P14D\r\n"));
    assert.ok(ics.includes("TRIGGER:-P3D\r\n"));
    assert.ok(ics.includes("DESCRIPTION:Gene Haas Foundation Grant is due in 14 days\r\n"));
    assert.ok(ics.includes("DESCRIPTION:Gene Haas Foundation Grant is due in 3 days\r\n"));
  });

  it("escapes commas, semicolons, backslashes and newlines in text", () => {
    const out = unfold(
      buildGrantIcs(
        { ...base, title: "A, B; C\\D\nE", organization: "Org, Inc; Co", amountDisplay: "$1,000" },
        { now: NOW },
      ),
    );
    assert.ok(out.includes("SUMMARY:Grant deadline: A\\, B\\; C\\\\D\\nE\r\n"));
    assert.ok(out.includes("Organization: Org\\, Inc\\; Co\\n"));
    assert.ok(out.includes("Award: $1\\,000\\n"));
  });

  it("folds lines to at most 75 octets and unfolding restores the original", () => {
    const title = "Ünïcödé Robotics Grant for Ñoño Teams 🤖🚀 ".repeat(6).trim();
    const out = buildGrantIcs({ ...base, title }, { now: NOW });
    for (const line of out.split("\r\n")) {
      assert.ok(Buffer.byteLength(line, "utf8") <= 75, `line too long: ${line}`);
    }
    const unfolded = unfold(out);
    assert.ok(unfolded.includes(`SUMMARY:Grant deadline: ${title}\r\n`));
    assert.ok(out.split("\r\n").some((l) => l.startsWith(" ")));
    // No replacement characters: multi-byte characters were never split.
    assert.ok(!out.includes("�"));
  });

  it("throws without a due date", () => {
    assert.throws(() => buildGrantIcs({ ...base, dueDate: null }), /due date/i);
  });
});

describe("icsFileName", () => {
  it("slugifies the title", () => {
    assert.equal(
      icsFileName({ title: "Gene Haas Foundation" }),
      "gene-haas-foundation-grant-deadline.ics",
    );
    assert.equal(icsFileName({ title: "Café & Co. (FTC)!" }), "cafe-co-ftc-grant-deadline.ics");
    assert.equal(icsFileName({ title: "🤖" }), "grant-grant-deadline.ics");
  });
});
