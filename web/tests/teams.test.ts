import assert from "node:assert/strict";
import { test } from "node:test";
import { memberSchema, parseTeamCode, teamName } from "../src/teams/schemas";

const CODE = "Ab3dEf6hIj9kLm2nOp5q";

test("a team code can be typed or taken from an invite link", () => {
  assert.equal(parseTeamCode(` ${CODE} `), CODE);
  assert.equal(parseTeamCode(`https://x.github.io/Grants-Finder/#/teams/join/${CODE}`), CODE);
  assert.equal(parseTeamCode(`https://x.github.io/Grants-Finder/#/teams/join/${CODE}/`), CODE);
  for (const bad of ["", "abc", `${CODE}x`, "a/../b", "https://x.github.io/"]) assert.equal(parseTeamCode(bad), null, bad);
});

test("team names and member records are checked", () => {
  assert.equal(teamName.parse("  Gear Heads  "), "Gear Heads");
  assert.equal(teamName.safeParse("   ").success, false);
  assert.equal(teamName.safeParse("x".repeat(81)).success, false);
  assert.equal(memberSchema.safeParse({ name: "A", email: "a@x.test", role: "admin", status: "approved" }).success, false);
});
