-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SourceChannel" AS ENUM ('OFFICIAL_FIRST_PORTAL', 'EXTERNAL_SPONSOR');

-- CreateEnum
CREATE TYPE "Frequency" AS ENUM ('QUARTERLY', 'ANNUAL', 'ROLLING');

-- CreateEnum
CREATE TYPE "FirstProgram" AS ENUM ('FLL_EXPLORE', 'FLL_CHALLENGE', 'FTC', 'FRC');

-- CreateEnum
CREATE TYPE "OrgType" AS ENUM ('PUBLIC_CHARTER_SCHOOL', 'PRIVATE_SCHOOL', 'NONPROFIT_501C3', 'INDEPENDENT_COMMUNITY');

-- CreateEnum
CREATE TYPE "TeamStage" AS ENUM ('ROOKIE', 'SECOND_YEAR', 'VETERAN', 'SIBLING');

-- CreateEnum
CREATE TYPE "FundingCategory" AS ENUM ('FIRST_DASHBOARD_CREDIT', 'DIRECT_CASH', 'IN_KIND_HARDWARE', 'SOFTWARE_CAD');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('PUBLISHED', 'PENDING');

-- CreateTable
CREATE TABLE "Grant" (
    "id" TEXT NOT NULL,
    "seedKey" TEXT,
    "title" TEXT NOT NULL,
    "organization" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sourceChannel" "SourceChannel" NOT NULL,
    "amountMin" INTEGER,
    "amountMax" INTEGER,
    "amountDisplay" TEXT NOT NULL,
    "openDate" DATE,
    "dueDate" DATE,
    "frequency" "Frequency" NOT NULL,
    "doNotPayRegistrationFirst" BOOLEAN NOT NULL DEFAULT false,
    "requiresNonprofit" BOOLEAN NOT NULL DEFAULT false,
    "rookieOnly" BOOLEAN NOT NULL DEFAULT false,
    "siblingTeamEligible" BOOLEAN NOT NULL DEFAULT false,
    "eligiblePrograms" "FirstProgram"[],
    "eligibleOrgTypes" "OrgType"[],
    "eligibleTeamStages" "TeamStage"[],
    "eligibleStates" TEXT[],
    "fundingCategories" "FundingCategory"[],
    "qualifications" TEXT[],
    "confirmationNeeded" TEXT[],
    "allowedUses" TEXT[],
    "applicationUrl" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "publishStatus" "PublishStatus" NOT NULL DEFAULT 'PENDING',
    "submitterName" TEXT,
    "submitterEmail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastVerifiedAt" TIMESTAMP(3),

    CONSTRAINT "Grant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Grant_seedKey_key" ON "Grant"("seedKey");

-- CreateIndex
CREATE INDEX "Grant_publishStatus_idx" ON "Grant"("publishStatus");
