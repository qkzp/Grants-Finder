/**
 * Idempotent seed for curated grants: `npm run db:seed` (or `npx prisma db seed`).
 *
 * - Validates all of seed-data.ts before writing anything.
 * - Upserts curated grants by seedKey and removes curated grants dropped from seed-data.
 * - Never touches community submissions (rows with seedKey = null).
 */
import "dotenv/config";
import { isValidIsoDate } from "../src/lib/grants/dates";
import { STATE_CODES } from "../src/lib/grants/labels";
import { toGrantWriteData } from "../src/lib/grants/serialize";
import { NATIONAL, type SeedGrant } from "../src/lib/grants/types";
import { createPrismaClient } from "../src/lib/prisma";
import { schoolGrants } from "./school-grants";
import { seedGrants as allGrants } from "./seed-data";

const seedGrants = schoolGrants(allGrants);

const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isHttpsUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/** Returns a flat list of "[seedKey] problem" messages (empty when the data is valid). */
function validateSeedGrants(grants: readonly SeedGrant[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  grants.forEach((g, index) => {
    const label = g.seedKey ? `[${g.seedKey}]` : `[#${index}]`;
    const fail = (message: string) => problems.push(`${label} ${message}`);

    if (typeof g.seedKey !== "string" || !KEBAB_RE.test(g.seedKey)) {
      fail(`seedKey must be kebab-case (got ${JSON.stringify(g.seedKey)}).`);
    } else if (seen.has(g.seedKey)) {
      fail("duplicate seedKey.");
    } else {
      seen.add(g.seedKey);
    }

    for (const field of ["title", "organization", "description", "amountDisplay"] as const) {
      if (typeof g[field] !== "string" || g[field].trim() === "") fail(`${field} is required.`);
    }

    for (const field of ["openDate", "dueDate"] as const) {
      const value = g[field];
      if (value !== null && !isValidIsoDate(value)) {
        fail(`${field} must be null or a valid YYYY-MM-DD date (got ${JSON.stringify(value)}).`);
      }
    }
    if (g.openDate && g.dueDate && isValidIsoDate(g.openDate) && isValidIsoDate(g.dueDate)) {
      if (g.openDate > g.dueDate) fail(`openDate (${g.openDate}) is after dueDate (${g.dueDate}).`);
    }
    if (!isValidIsoDate(g.lastVerifiedAt)) {
      fail(`lastVerifiedAt must be a valid YYYY-MM-DD date (got ${JSON.stringify(g.lastVerifiedAt)}).`);
    }

    for (const field of [
      "eligiblePrograms",
      "eligibleOrgTypes",
      "eligibleTeamStages",
      "eligibleStates",
      "fundingCategories",
    ] as const) {
      if (!Array.isArray(g[field]) || g[field].length === 0) fail(`${field} must be non-empty.`);
    }

    if (Array.isArray(g.eligibleStates)) {
      const bad = g.eligibleStates.filter((s) => s !== NATIONAL && !STATE_CODES.has(s));
      if (bad.length > 0) fail(`eligibleStates has unknown entries: ${bad.join(", ")}.`);
      if (g.eligibleStates.includes(NATIONAL) && g.eligibleStates.length > 1) {
        fail("eligibleStates mixes NATIONAL with specific states.");
      }
    }

    if (!isHttpsUrl(g.applicationUrl)) {
      fail(`applicationUrl must be an https URL (got ${JSON.stringify(g.applicationUrl)}).`);
    }
    if (!isHttpsUrl(g.sourceUrl)) {
      fail(`sourceUrl must be an https URL (got ${JSON.stringify(g.sourceUrl)}).`);
    }

    if (g.amountMin !== null && g.amountMax !== null && g.amountMin > g.amountMax) {
      fail(`amountMin (${g.amountMin}) is greater than amountMax (${g.amountMax}).`);
    }

    if (g.requiresNonprofit) {
      const types = g.eligibleOrgTypes;
      if (!Array.isArray(types) || types.length !== 1 || types[0] !== "NONPROFIT_501C3") {
        fail('requiresNonprofit is true, so eligibleOrgTypes must be exactly ["NONPROFIT_501C3"].');
      }
    }
  });

  return problems;
}

async function main() {
  const problems = validateSeedGrants(seedGrants);
  if (problems.length > 0) {
    console.error(
      `Seed data failed validation (${problems.length} problem${problems.length === 1 ? "" : "s"}):`,
    );
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exit(1);
  }

  const prisma = createPrismaClient();
  try {
    const keys = seedGrants.map((g) => g.seedKey);

    const upserts = seedGrants.map((g) => {
      const data = toGrantWriteData(g, "PUBLISHED");
      return prisma.grant.upsert({
        where: { seedKey: g.seedKey },
        create: { ...data, seedKey: g.seedKey },
        update: data,
        select: { id: true },
      });
    });

    // Upserts and stale cleanup commit together; only rows with a non-null seedKey are ever touched.
    const results = await prisma.$transaction([
      ...upserts,
      prisma.grant.deleteMany({ where: { seedKey: { not: null, notIn: keys } } }),
    ]);
    const removed = (results[results.length - 1] as { count: number }).count;

    const community = await prisma.grant.count({ where: { seedKey: null } });

    console.log(`Upserted ${seedGrants.length} curated grants.`);
    console.log(`Removed ${removed} stale curated grants.`);
    console.log(`Community submissions untouched: ${community}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Seeding failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
