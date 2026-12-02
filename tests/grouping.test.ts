import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { describeWhen, groupGrants, groupIdOf, resultSetKey } from "../src/lib/grants/grouping";
import type { GrantDTO } from "../src/lib/grants/types";

type Fields = Pick<GrantDTO, "id" | "status" | "daysUntilDue" | "dueDate" | "openDate" | "frequency">;

const grant = (p: Partial<Fields> = {}): Fields => ({
  id: "g",
  status: "OPEN_NOW",
  daysUntilDue: null,
  dueDate: null,
  openDate: null,
  frequency: "ANNUAL",
  ...p,
});

describe("groupIdOf", () => {
  it("splits dated deadlines at 7 and 30 days, inclusive", () => {
    const of = (daysUntilDue: number) => groupIdOf({ status: "OPEN_NOW", daysUntilDue });
    assert.deepEqual([0, 7, 8, 30, 31, 400].map(of), ["week", "week", "month", "month", "later", "later"]);
  });
  it("puts anything open or upcoming without a due date under 'No deadline posted'", () => {
    for (const status of ["OPEN_NOW", "OPENS_SOON", "DATES_UNANNOUNCED"] as const) {
      assert.equal(groupIdOf({ status, daysUntilDue: null }), "undated");
    }
  });
  it("groups a not-yet-open grant by its due date", () => {
    assert.equal(groupIdOf({ status: "OPENS_SOON", daysUntilDue: 20 }), "month");
  });
  it("keeps closed and past-due grants in Closed", () => {
    assert.equal(groupIdOf({ status: "CLOSED", daysUntilDue: -3 }), "closed");
    assert.equal(groupIdOf({ status: "CLOSED", daysUntilDue: null }), "closed");
    assert.equal(groupIdOf({ status: "OPEN_NOW", daysUntilDue: -1 }), "closed");
  });
});

describe("groupGrants", () => {
  it("orders groups by deadline, drops empty ones and keeps input order inside a group", () => {
    const groups = groupGrants([
      grant({ id: "closed", status: "CLOSED", daysUntilDue: -1 }),
      grant({ id: "rolling" }),
      grant({ id: "w2", daysUntilDue: 6 }),
      grant({ id: "later", daysUntilDue: 90 }),
      grant({ id: "w1", daysUntilDue: 2 }),
    ]);
    assert.deepEqual(
      groups.map((g) => [g.label, g.grants.map((x) => x.id)]),
      [
        ["This week", ["w2", "w1"]],
        ["Later", ["later"]],
        ["No deadline posted", ["rolling"]],
        ["Closed", ["closed"]],
      ],
    );
  });
  it("returns nothing for no grants and loses none of a large set", () => {
    assert.deepEqual(groupGrants([]), []);
    const many = Array.from({ length: 250 }, (_, i) => grant({ id: String(i), daysUntilDue: i % 50 }));
    const total = groupGrants(many).reduce((n, g) => n + g.grants.length, 0);
    assert.equal(total, 250);
  });
});

describe("resultSetKey", () => {
  it("changes with membership, order and sort only", () => {
    const a = [{ id: "a" }, { id: "b" }];
    assert.equal(resultSetKey(a, "due"), resultSetKey([...a], "due"));
    assert.notEqual(resultSetKey(a, "due"), resultSetKey(a, "amount"));
    assert.notEqual(resultSetKey(a, "due"), resultSetKey([...a].reverse(), "due"));
    assert.notEqual(resultSetKey(a, "due"), resultSetKey(a.slice(1), "due"));
  });
});

describe("describeWhen", () => {
  it("counts down near deadlines with an urgency tone", () => {
    assert.deepEqual(describeWhen(grant({ daysUntilDue: 0, dueDate: "2026-11-29" })), {
      primary: "Due today",
      secondary: "Nov 29, 2026",
      tone: "urgent",
    });
    assert.equal(describeWhen(grant({ daysUntilDue: 20, dueDate: "2026-12-19" })).tone, "soon");
  });
  it("leads with the date for far-off deadlines", () => {
    assert.deepEqual(describeWhen(grant({ daysUntilDue: 106, dueDate: "2027-03-15" })), {
      primary: "Due Mar 15, 2027",
      secondary: "in 106 days",
      tone: "normal",
    });
  });
  it("says when a grant is not open yet", () => {
    const dated = describeWhen(
      grant({ status: "OPENS_SOON", daysUntilDue: 20, dueDate: "2026-12-19", openDate: "2026-12-01" }),
    );
    assert.equal(dated.secondary, "Dec 19, 2026 · Opens Dec 1, 2026");
    assert.equal(describeWhen(grant({ status: "OPENS_SOON", openDate: "2026-12-01" })).primary, "Opens Dec 1, 2026");
  });
  it("explains missing and passed deadlines", () => {
    assert.equal(describeWhen(grant({ frequency: "ROLLING" })).primary, "Rolling");
    assert.equal(describeWhen(grant()).primary, "Open now");
    assert.equal(describeWhen(grant({ status: "DATES_UNANNOUNCED" })).primary, "Dates not announced");
    assert.deepEqual(describeWhen(grant({ status: "CLOSED", daysUntilDue: -5, dueDate: "2026-11-24" })), {
      primary: "Closed",
      secondary: "Nov 24, 2026",
      tone: "muted",
    });
  });
});
