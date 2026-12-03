-- Sponsorship Tracker tables (merge plan: schema agent). Generated DDL from prisma/schema.prisma, then hand-written raw SQL.

-- CreateEnum
CREATE TYPE "org_status" AS ENUM ('planned', 'contacted', 'replied', 'declined', 'sponsored');

-- CreateEnum
CREATE TYPE "outreach_channel" AS ENUM ('email', 'phone', 'in_person', 'web_form', 'other');

-- CreateEnum
CREATE TYPE "email_source" AS ENUM ('forwarded', 'pasted');

-- CreateEnum
CREATE TYPE "award_kind" AS ENUM ('sponsorship', 'grant');

-- CreateEnum
CREATE TYPE "award_stage" AS ENUM ('proposed', 'committed', 'declined');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" TEXT NOT NULL DEFAULT 'member',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "id_token" TEXT,
    "access_token_expires_at" TIMESTAMPTZ(6),
    "refresh_token_expires_at" TIMESTAMPTZ(6),
    "scope" TEXT,
    "password" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "last_request" BIGINT NOT NULL,

CONSTRAINT "rate_limit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "id" BOOLEAN NOT NULL DEFAULT true,
    "group_name" TEXT NOT NULL DEFAULT 'Sponsorship Tracker',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "time_zone" TEXT NOT NULL DEFAULT 'America/New_York',

CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "member_aliases" (
    "email" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "member_aliases_pkey" PRIMARY KEY ("email")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "name_key" TEXT NOT NULL,
    "website" TEXT NOT NULL DEFAULT '',
    "domain" TEXT,
    "notes" TEXT NOT NULL DEFAULT '',
    "status" "org_status" NOT NULL DEFAULT 'planned',
    "follow_up_on" DATE,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claims" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "user_id" TEXT NOT NULL,
    "claimed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "released_at" TIMESTAMPTZ(6),

CONSTRAINT "claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "name_key" TEXT NOT NULL DEFAULT '',
    "email" TEXT,
    "email_domain" TEXT,
    "phone" TEXT NOT NULL DEFAULT '',
    "title" TEXT NOT NULL DEFAULT '',
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "emails" (
    "id" UUID NOT NULL,
    "message_id" TEXT NOT NULL,
    "source" "email_source" NOT NULL,
    "from_address" TEXT NOT NULL DEFAULT '',
    "to_addresses" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "subject" TEXT NOT NULL DEFAULT '',
    "body_text" TEXT NOT NULL DEFAULT '',
    "sent_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "organization_id" UUID,
    "submitted_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "emails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outreach" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "contact_id" UUID,
    "email_id" UUID,
    "recorded_by" TEXT NOT NULL,
    "contacted_by_name" TEXT,
    "occurred_on" DATE,
    "channel" "outreach_channel" NOT NULL DEFAULT 'email',
    "status" "org_status" NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "outreach_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tiers" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "min_amount_cents" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "tiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "awards" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "kind" "award_kind" NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "season" TEXT NOT NULL DEFAULT '',
    "stage" "award_stage" NOT NULL DEFAULT 'proposed',
    "pledged_cents" BIGINT NOT NULL DEFAULT 0,
    "in_kind" TEXT NOT NULL DEFAULT '',
    "tier_override_id" UUID,
    "apply_by" DATE,
    "report_due" DATE,
    "notes" TEXT NOT NULL DEFAULT '',
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" TEXT NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

CONSTRAINT "awards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "award_id" UUID NOT NULL,
    "amount_cents" BIGINT NOT NULL,
    "received_on" DATE,
    "method" TEXT NOT NULL DEFAULT '',
    "note" TEXT NOT NULL DEFAULT '',
    "recorded_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" BIGSERIAL NOT NULL,
    "at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL DEFAULT '',
    "detail" JSONB NOT NULL DEFAULT '{}',

CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app_version" (
    "id" BOOLEAN NOT NULL DEFAULT true,
    "version" BIGINT NOT NULL DEFAULT 0,

CONSTRAINT "app_version_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_user_idx" ON "session"("user_id");

-- CreateIndex
CREATE INDEX "account_user_idx" ON "account"("user_id");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "rate_limit_key_key" ON "rate_limit"("key");

-- CreateIndex
CREATE INDEX "member_aliases_user_idx" ON "member_aliases"("user_id");

-- CreateIndex
CREATE INDEX "organizations_name_key_idx" ON "organizations"("name_key");

-- CreateIndex
CREATE INDEX "organizations_domain_idx" ON "organizations"("domain");

-- CreateIndex
CREATE INDEX "organizations_status_idx" ON "organizations"("status");

-- CreateIndex
CREATE INDEX "organizations_created_by_idx" ON "organizations"("created_by");

-- CreateIndex
CREATE INDEX "organizations_updated_by_idx" ON "organizations"("updated_by");

-- CreateIndex
CREATE INDEX "claims_org_idx" ON "claims"("organization_id");

-- CreateIndex
CREATE INDEX "claims_user_idx" ON "claims"("user_id");

-- CreateIndex
CREATE INDEX "contacts_org_idx" ON "contacts"("organization_id");

-- CreateIndex
CREATE INDEX "contacts_email_idx" ON "contacts"("email");

-- CreateIndex
CREATE INDEX "contacts_email_domain_idx" ON "contacts"("email_domain");

-- CreateIndex
CREATE INDEX "contacts_created_by_idx" ON "contacts"("created_by");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_id_organization_id_key" ON "contacts"("id", "organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_org_email_idx" ON "contacts"("organization_id", "email");

-- CreateIndex
CREATE UNIQUE INDEX "emails_message_id_key" ON "emails"("message_id");

-- CreateIndex
CREATE INDEX "emails_org_idx" ON "emails"("organization_id", "sent_at" DESC);

-- CreateIndex
CREATE INDEX "emails_submitted_by_idx" ON "emails"("submitted_by");

-- CreateIndex
CREATE UNIQUE INDEX "outreach_email_id_key" ON "outreach"("email_id");

-- CreateIndex
CREATE INDEX "outreach_org_idx" ON "outreach"("organization_id", "occurred_on" DESC, "created_at" DESC);

-- CreateIndex
CREATE INDEX "outreach_contact_idx" ON "outreach"("contact_id");

-- CreateIndex
CREATE INDEX "outreach_recorded_by_idx" ON "outreach"("recorded_by");

-- CreateIndex
CREATE UNIQUE INDEX "tiers_min_amount_cents_key" ON "tiers"("min_amount_cents");

-- CreateIndex
CREATE INDEX "awards_org_idx" ON "awards"("organization_id");

-- CreateIndex
CREATE INDEX "awards_stage_idx" ON "awards"("stage", "kind");

-- CreateIndex
CREATE INDEX "awards_tier_idx" ON "awards"("tier_override_id");

-- CreateIndex
CREATE INDEX "awards_created_by_idx" ON "awards"("created_by");

-- CreateIndex
CREATE INDEX "awards_updated_by_idx" ON "awards"("updated_by");

-- CreateIndex
CREATE INDEX "payments_award_idx" ON "payments"("award_id");

-- CreateIndex
CREATE INDEX "payments_recorded_by_idx" ON "payments"("recorded_by");

-- CreateIndex
CREATE INDEX "audit_log_entity_idx" ON "audit_log"("entity", "entity_id");

-- CreateIndex
CREATE INDEX "audit_log_user_idx" ON "audit_log"("user_id");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "member_aliases" ADD CONSTRAINT "member_aliases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emails" ADD CONSTRAINT "emails_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emails" ADD CONSTRAINT "emails_submitted_by_fkey" FOREIGN KEY ("submitted_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outreach" ADD CONSTRAINT "outreach_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outreach" ADD CONSTRAINT "outreach_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outreach" ADD CONSTRAINT "outreach_email_id_fkey" FOREIGN KEY ("email_id") REFERENCES "emails"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outreach" ADD CONSTRAINT "outreach_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "awards" ADD CONSTRAINT "awards_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "awards" ADD CONSTRAINT "awards_tier_override_id_fkey" FOREIGN KEY ("tier_override_id") REFERENCES "tiers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "awards" ADD CONSTRAINT "awards_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "awards" ADD CONSTRAINT "awards_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_award_id_fkey" FOREIGN KEY ("award_id") REFERENCES "awards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================================
-- Raw SQL: constraints, indexes, functions and triggers that Prisma's schema
-- language cannot express. Ported from the tracker's db/migrations/001_init.sql.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Column defaults the tracker had and Prisma's @updatedAt does not emit.
ALTER TABLE "user"          ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "session"       ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "account"       ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "verification"  ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "organizations" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "contacts"      ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "awards"        ALTER COLUMN "updated_at" SET DEFAULT now();

-- Check constraints ------------------------------------------------------------
ALTER TABLE "user"
  ADD CONSTRAINT "user_name_check" CHECK (length(trim(name)) > 0),
  ADD CONSTRAINT "user_role_check" CHECK (role IN ('admin', 'member')),
  ADD CONSTRAINT "user_status_check" CHECK (status IN ('pending', 'approved', 'disabled'));

ALTER TABLE "member_aliases"
  ADD CONSTRAINT "member_aliases_email_lower_check" CHECK (email = lower(email));

ALTER TABLE "settings"
  ADD CONSTRAINT "settings_id_check" CHECK (id),
  ADD CONSTRAINT "settings_group_name_check" CHECK (length(trim(group_name)) > 0),
  ADD CONSTRAINT "settings_currency_check" CHECK (currency ~ '^[A-Z]{3}$');

ALTER TABLE "app_version"
  ADD CONSTRAINT "app_version_id_check" CHECK (id);

ALTER TABLE "organizations"
  ADD CONSTRAINT "organizations_name_check" CHECK (length(trim(name)) > 0),
  ADD CONSTRAINT "organizations_domain_lower_check" CHECK (domain = lower(domain));

ALTER TABLE "claims"
  ADD CONSTRAINT "claims_released_after_claimed_check" CHECK (released_at >= claimed_at);

ALTER TABLE "contacts"
  ADD CONSTRAINT "contacts_name_or_email_check" CHECK (length(trim(name)) > 0 OR email IS NOT NULL),
  ADD CONSTRAINT "contacts_email_lower_check" CHECK (email = lower(email));

ALTER TABLE "tiers"
  ADD CONSTRAINT "tiers_name_check" CHECK (length(trim(name)) > 0),
  ADD CONSTRAINT "tiers_min_amount_cents_check" CHECK (min_amount_cents >= 0);

ALTER TABLE "awards"
  ADD CONSTRAINT "awards_pledged_cents_check" CHECK (pledged_cents BETWEEN 0 AND 100000000000);

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_amount_cents_check" CHECK (amount_cents BETWEEN 1 AND 100000000000);

-- Partial, expression and trigram indexes ---------------------------------------
CREATE UNIQUE INDEX "tiers_name_idx" ON "tiers" (lower(name));
CREATE UNIQUE INDEX "claims_one_active_idx" ON "claims" ("organization_id") WHERE "released_at" IS NULL;
CREATE INDEX "organizations_name_trgm_idx" ON "organizations" USING gin ("name_key" gin_trgm_ops);
CREATE INDEX "organizations_compact_key_idx" ON "organizations" (replace("name_key", ' ', ''));
CREATE INDEX "organizations_follow_up_idx" ON "organizations" ("follow_up_on") WHERE "follow_up_on" IS NOT NULL;
CREATE INDEX "contacts_name_trgm_idx" ON "contacts" USING gin ("name_key" gin_trgm_ops);
CREATE INDEX "emails_unfiled_idx" ON "emails" ("sent_at" DESC) WHERE "organization_id" IS NULL;

-- Composite FK: an outreach row's contact must belong to the same organization.
-- ON DELETE SET NULL (contact_id) clears only the contact, never organization_id (Postgres 15+).
ALTER TABLE "outreach"
  ADD CONSTRAINT "outreach_contact_org_fkey"
  FOREIGN KEY ("contact_id", "organization_id") REFERENCES "contacts" ("id", "organization_id")
  ON DELETE SET NULL ("contact_id") ON UPDATE NO ACTION;

-- Seed rows (single-row tables) ----------------------------------------------
INSERT INTO "settings" ("id") VALUES (true) ON CONFLICT DO NOTHING;
INSERT INTO "app_version" ("id") VALUES (true) ON CONFLICT DO NOTHING;

-- Functions ----------------------------------------------------------------------
-- A moment as a calendar date in the group's time zone.
CREATE FUNCTION local_date(t timestamptz) RETURNS date LANGUAGE sql STABLE AS $$
  SELECT (t AT TIME ZONE time_zone)::date FROM settings
$$;

CREATE FUNCTION forbid_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END $$;

CREATE FUNCTION guard_outreach() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW.organization_id, NEW.recorded_by, NEW.contacted_by_name, NEW.occurred_on, NEW.channel, NEW.status, NEW.note, NEW.created_at)
     IS DISTINCT FROM
     (OLD.organization_id, OLD.recorded_by, OLD.contacted_by_name, OLD.occurred_on, OLD.channel, OLD.status, OLD.note, OLD.created_at)
  THEN
    RAISE EXCEPTION 'outreach history is append-only';
  END IF;
  RETURN NEW;
END $$;

CREATE FUNCTION guard_payment() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM awards WHERE id = NEW.award_id AND stage = 'committed' FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'payments can only be recorded on a committed award';
  END IF;
  RETURN NEW;
END $$;

CREATE FUNCTION guard_award_stage() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.stage <> 'committed' AND EXISTS (SELECT 1 FROM payments WHERE award_id = NEW.id) THEN
    RAISE EXCEPTION 'an award with payments must stay committed';
  END IF;
  RETURN NEW;
END $$;

CREATE FUNCTION bump_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE app_version SET version = version + 1;
  RETURN NULL;
END $$;

-- Triggers -----------------------------------------------------------------------
CREATE TRIGGER audit_log_append_only BEFORE UPDATE OR DELETE ON "audit_log"
  FOR EACH ROW EXECUTE FUNCTION forbid_change();

CREATE TRIGGER outreach_append_only BEFORE UPDATE ON "outreach"
  FOR EACH ROW EXECUTE FUNCTION guard_outreach();

CREATE TRIGGER payments_need_commitment BEFORE INSERT OR UPDATE ON "payments"
  FOR EACH ROW EXECUTE FUNCTION guard_payment();

CREATE TRIGGER awards_keep_committed BEFORE UPDATE ON "awards"
  FOR EACH ROW EXECUTE FUNCTION guard_award_stage();

-- Live-update version bumps (statement-level, one per table, as in the tracker).
CREATE TRIGGER "user_bump" AFTER INSERT OR UPDATE OR DELETE ON "user" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "settings_bump" AFTER INSERT OR UPDATE OR DELETE ON "settings" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "member_aliases_bump" AFTER INSERT OR UPDATE OR DELETE ON "member_aliases" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "organizations_bump" AFTER INSERT OR UPDATE OR DELETE ON "organizations" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "claims_bump" AFTER INSERT OR UPDATE OR DELETE ON "claims" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "contacts_bump" AFTER INSERT OR UPDATE OR DELETE ON "contacts" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "emails_bump" AFTER INSERT OR UPDATE OR DELETE ON "emails" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "outreach_bump" AFTER INSERT OR UPDATE OR DELETE ON "outreach" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "tiers_bump" AFTER INSERT OR UPDATE OR DELETE ON "tiers" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "awards_bump" AFTER INSERT OR UPDATE OR DELETE ON "awards" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
CREATE TRIGGER "payments_bump" AFTER INSERT OR UPDATE OR DELETE ON "payments" FOR EACH STATEMENT EXECUTE FUNCTION bump_version();
