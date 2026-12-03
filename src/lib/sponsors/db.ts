// Query interface for the sponsorship tracker, backed by the shared Prisma client.
//
// The tracker's logic is SQL (with row locks, advisory locks, lateral joins and triggers), so it
// runs as raw SQL through Prisma. Table and column names are the physical names in the tracker's
// original migration (db/migrations/001_init.sql): the Prisma schema maps each model to them with
// @@map and @map.
import type { PrismaClient } from "../../generated/prisma/client";
import { getPrisma } from "../prisma";

export type Row = Record<string, unknown>;

export interface Queryable {
  query<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
}

export interface Db extends Queryable {
  tx<T>(fn: (q: Queryable) => Promise<T>): Promise<T>;
}

type RawClient = Pick<PrismaClient, "$queryRawUnsafe" | "$executeRawUnsafe">;

/** Statements that hand rows back. Everything else runs with execute, so nothing needs a dummy result. */
const RETURNS_ROWS = /^\s*(select|with|values|show)\b|\breturning\b/i;

function wrap(client: RawClient): Queryable {
  return {
    async query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
      if (RETURNS_ROWS.test(text)) return (await client.$queryRawUnsafe(text, ...params)) as T[];
      await client.$executeRawUnsafe(text, ...params);
      return [] as T[];
    },
  };
}

/** Takes a transaction-scoped advisory lock. Void-returning functions cannot be selected, so use DO. */
export const advisoryLock = (q: Queryable, key: number) => q.query(`do $$ begin perform pg_advisory_xact_lock(${Number(key)}); end $$`);

export function sponsorDb(prisma: PrismaClient = getPrisma()): Db {
  return {
    ...wrap(prisma),
    tx: <T>(fn: (q: Queryable) => Promise<T>) => prisma.$transaction((t) => fn(wrap(t))),
  };
}
