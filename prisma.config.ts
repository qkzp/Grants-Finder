// Prisma ORM 7 configuration. Prisma does not load .env automatically, so dotenv does it here.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // One required variable: DATABASE_URL. DIRECT_URL is an optional override for
    // running migrations over Neon's non-pooled connection string.
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
