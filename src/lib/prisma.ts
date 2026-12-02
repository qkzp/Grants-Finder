/**
 * Prisma client singleton (Prisma ORM 7 + node-postgres driver adapter).
 *
 * - Lazy: nothing connects (and DATABASE_URL is not required) until the first query, so
 *   `next build` succeeds without a database.
 * - Cached on globalThis so Next.js dev hot-reloads and warm serverless invocations reuse one
 *   pool instead of opening a new one per module evaluation.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as { __firstGrantFinderPrisma?: PrismaClient };

export function createPrismaClient(connectionString = process.env.DATABASE_URL): PrismaClient {
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and add your Neon connection string.",
    );
  }
  // Small pool: serverless functions run one request at a time; Neon's pooler handles fan-out.
  const adapter = new PrismaPg({ connectionString, max: 5 });
  return new PrismaClient({ adapter });
}

export function getPrisma(): PrismaClient {
  globalForPrisma.__firstGrantFinderPrisma ??= createPrismaClient();
  return globalForPrisma.__firstGrantFinderPrisma;
}
