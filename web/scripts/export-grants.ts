/**
 * Writes the curated grants to public/grants.json. prisma/seed-data.ts stays the one source of
 * truth; every record is validated here so a bad edit fails the build.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { seedGrants } from "../../prisma/seed-data";
import { isValidIsoDate } from "../../src/lib/grants/dates";

const problems: string[] = [];
const seen = new Set<string>();
for (const g of seedGrants) {
  if (seen.has(g.seedKey)) problems.push(`${g.seedKey}: duplicate seedKey`);
  seen.add(g.seedKey);
  for (const date of [g.openDate, g.dueDate]) {
    if (date !== null && !isValidIsoDate(date)) problems.push(`${g.seedKey}: bad date ${date}`);
  }
  for (const url of [g.applicationUrl, g.sourceUrl]) {
    // Links are rendered as <a href>, so only web addresses are allowed.
    if (!url.startsWith("https://")) problems.push(`${g.seedKey}: link is not https`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const out = new URL("../public/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("grants.json", out), JSON.stringify(seedGrants));
console.log(`Wrote ${seedGrants.length} grants to public/grants.json`);
