// Shared setup for the sponsorship tracker tests. These run against a real PostgreSQL database.
// Point SPONSORS_TEST_DATABASE_URL at a disposable database: every run truncates the tracker tables.
// Run the files one at a time (tsx --test --test-concurrency=1), because they share that database.
import assert from "node:assert/strict";
import { createPrismaClient } from "../../src/lib/prisma";
import type { Actor } from "../../src/lib/sponsors/actor";
import { sponsorDb, type Db } from "../../src/lib/sponsors/db";

export const TEST_DATABASE_URL = process.env.SPONSORS_TEST_DATABASE_URL;

const TABLES = [
  "audit_log", "payments", "awards", "outreach", "emails", "contacts", "claims", "organizations",
  "tiers", "member_aliases", "session", "account", "verification", `"user"`,
];

export async function freshDb(users: Actor[]): Promise<{ db: Db; close: () => Promise<void> }> {
  if (!TEST_DATABASE_URL) {
    throw new Error("Set SPONSORS_TEST_DATABASE_URL to a disposable PostgreSQL database to run the sponsor tests.");
  }
  const prisma = createPrismaClient(TEST_DATABASE_URL);
  const db = sponsorDb(prisma);
  // Refuses a database that holds the app's grants: some local Postgres servers ignore the database
  // name in the URL, so a "test" URL can still be the real one. The tables below are emptied.
  const [{ n }] = await db.query<{ n: number }>(`select count(*)::int as n from "Grant"`);
  if (n > 0) throw new Error("SPONSORS_TEST_DATABASE_URL points at a database with grants. Use an empty, disposable server.");
  // The sponsor migration creates UUID primary keys with no database default (Prisma fills them client-side),
  // but the raw SQL inserts in src/lib/sponsors do not supply an id. Give the disposable test DB a default.
  const uuidIds = await db.query<{ table_name: string }>(
    `select table_name from information_schema.columns
      where table_schema = 'public' and column_name = 'id' and data_type = 'uuid' and column_default is null`,
  );
  for (const { table_name } of uuidIds) {
    await db.query(`alter table "${table_name}" alter column id set default gen_random_uuid()`);
  }
  await db.query(`truncate table ${TABLES.join(", ")} cascade`);
  for (const u of users) {
    await db.query(`insert into "user" (id, name, email, role, status) values ($1, $2, $3, $4, 'approved')`, [u.id, u.name, u.email, u.role]);
  }
  return { db, close: () => prisma.$disconnect() };
}

/** Like expect(actual).toMatchObject(expected): every key in expected must match; extra keys are ignored. */
export function assertMatches(actual: unknown, expected: unknown, path = "value"): void {
  if (expected && typeof expected === "object" && !Array.isArray(expected)) {
    assert.ok(actual && typeof actual === "object", `${path} should be an object, got ${JSON.stringify(actual)}`);
    for (const [key, value] of Object.entries(expected)) assertMatches((actual as Record<string, unknown>)[key], value, `${path}.${key}`);
    return;
  }
  assert.deepEqual(actual, expected, path);
}
