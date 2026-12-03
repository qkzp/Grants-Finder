-- Adds the homeschool org type used by two grants in prisma/verified-grants.ts.
ALTER TYPE "OrgType" ADD VALUE IF NOT EXISTS 'HOMESCHOOL';

-- Raw SQL inserts in src/lib/sponsors do not supply ids, so the database fills them in.
-- Text-typed id columns get the text form; uuid-typed ones get the uuid form.
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;
ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;
ALTER TABLE "rate_limit" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()::text;

ALTER TABLE "organizations" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "claims" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "contacts" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "emails" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "outreach" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "tiers" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "awards" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "payments" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
