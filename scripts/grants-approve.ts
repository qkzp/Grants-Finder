/**
 * Local moderation CLI for community grant submissions.
 *
 *   npm run grants:pending               list PENDING submissions
 *   npm run grants:approve -- <id>       publish a pending submission
 *   npm run grants:reject  -- <id>       delete a pending submission
 */
import "dotenv/config";
import { isoToDate, todayInNewYork } from "../src/lib/grants/dates";
import { createPrismaClient } from "../src/lib/prisma";

const USAGE = `FIRST Grant Finder - moderation CLI

Usage:
  npm run grants:pending                 List pending community submissions
  npm run grants:approve -- <id>         Publish a pending submission (sets lastVerifiedAt to today, America/New_York)
  npm run grants:reject  -- <id>         Delete a pending submission (refuses published or curated grants)
  tsx scripts/grants-approve.ts --help   Show this help

Direct form:
  tsx scripts/grants-approve.ts [--list]
  tsx scripts/grants-approve.ts <id>
  tsx scripts/grants-approve.ts --reject <id>`;

type Prisma = ReturnType<typeof createPrismaClient>;

function fmtDate(value: Date | null): string {
  return value ? value.toISOString().slice(0, 10) : "-";
}

async function listPending(prisma: Prisma): Promise<number> {
  const pending = await prisma.grant.findMany({
    where: { publishStatus: "PENDING" },
    orderBy: { createdAt: "asc" },
  });
  if (pending.length === 0) {
    console.log("No pending submissions.");
    return 0;
  }
  console.log(`${pending.length} pending submission${pending.length === 1 ? "" : "s"}:\n`);
  for (const g of pending) {
    console.log(`ID:           ${g.id}`);
    console.log(`Title:        ${g.title}`);
    console.log(`Organization: ${g.organization}`);
    console.log(`Programs:     ${g.eligiblePrograms.join(", ")}`);
    console.log(`States:       ${g.eligibleStates.join(", ")}`);
    console.log(`Amount:       ${g.amountDisplay}`);
    console.log(`Due date:     ${fmtDate(g.dueDate)}`);
    console.log(`Submitted:    ${g.createdAt.toISOString()}`);
    if (g.submitterName || g.submitterEmail) {
      const email = g.submitterEmail ? `<${g.submitterEmail}>` : "";
      console.log(`Submitter:    ${[g.submitterName, email].filter(Boolean).join(" ")}`);
    }
    console.log(`Apply link:   ${g.applicationUrl}`);
    console.log("");
  }
  console.log(
    "Approve with: npm run grants:approve -- <id>   Reject with: npm run grants:reject -- <id>",
  );
  return 0;
}

async function approve(prisma: Prisma, id: string): Promise<number> {
  const grant = await prisma.grant.findUnique({ where: { id } });
  if (!grant) {
    console.error(`No grant found with id "${id}".`);
    return 1;
  }
  if (grant.publishStatus === "PUBLISHED") {
    console.log(`"${grant.title}" (${id}) is already published. Nothing to do.`);
    return 0;
  }
  const today = todayInNewYork();
  await prisma.grant.update({
    where: { id },
    data: { publishStatus: "PUBLISHED", lastVerifiedAt: isoToDate(today) },
  });
  console.log(
    `Approved "${grant.title}" (${id}). It is now published; lastVerifiedAt set to ${today}.`,
  );
  return 0;
}

async function reject(prisma: Prisma, id: string): Promise<number> {
  const grant = await prisma.grant.findUnique({ where: { id } });
  if (!grant) {
    console.error(`No grant found with id "${id}".`);
    return 1;
  }
  if (grant.seedKey !== null) {
    console.error(
      `Refusing to delete "${grant.title}" (${id}): it is a curated grant (seedKey "${grant.seedKey}"). Edit prisma/seed-data.ts instead.`,
    );
    return 1;
  }
  if (grant.publishStatus !== "PENDING") {
    console.error(
      `Refusing to delete "${grant.title}" (${id}): it is already published. Only PENDING submissions can be rejected.`,
    );
    return 1;
  }
  // Re-check status in the delete itself so a concurrent approval is not deleted.
  const { count } = await prisma.grant.deleteMany({
    where: { id, publishStatus: "PENDING", seedKey: null },
  });
  if (count === 0) {
    console.error(
      `Grant ${id} changed while rejecting; nothing was deleted. Run grants:pending and retry.`,
    );
    return 1;
  }
  console.log(`Rejected and deleted pending submission "${grant.title}" (${id}).`);
  return 0;
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h")) {
    console.log(USAGE);
    return 0;
  }

  const isReject = args[0] === "--reject";
  const isList = args.length === 0 || (args.length === 1 && args[0] === "--list");
  const id = isReject ? args[1] : args[0];
  const maxArgs = isReject ? 2 : 1;

  if (!isList && (!id || id.startsWith("-") || args.length > maxArgs)) {
    console.error(
      isReject && !args[1] ? "Missing grant id for --reject." : `Unrecognized arguments: ${args.join(" ")}`,
    );
    console.error("");
    console.error(USAGE);
    return 1;
  }

  const prisma = createPrismaClient();
  try {
    if (isList) return await listPending(prisma);
    return isReject ? await reject(prisma, id) : await approve(prisma, id);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error("Error:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
