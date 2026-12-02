/**
 * "+ Submit a Grant" contract: one zod schema used by the form (client-side pre-check) and by
 * POST /api/grants (authoritative server-side validation). Client-safe.
 */
import { z } from "zod";
import { isValidIsoDate } from "./dates";
import { STATE_CODES } from "./labels";
import {
  FIRST_PROGRAMS,
  FREQUENCIES,
  FUNDING_CATEGORIES,
  NATIONAL,
  ORG_TYPES,
  SOURCE_CHANNELS,
  TEAM_STAGES,
} from "./types";

export const SUBMISSION_LIMITS = {
  title: { min: 3, max: 160 },
  organization: { min: 2, max: 120 },
  description: { min: 20, max: 2000 },
  amountDisplay: { min: 1, max: 80 },
  amount: { min: 0, max: 10_000_000 },
  listItems: 20,
  listItem: 300,
  url: 500,
  submitterName: 100,
  submitterEmail: 200,
} as const;

const L = SUBMISSION_LIMITS;

/** Rejects C0/DEL control characters (NUL breaks Postgres text; CR/LF enable line injection in .ics). */
const hasNoControlChars = (value: string): boolean => !/[\x00-\x1F\x7F]/.test(value);
const noControlChars = (label: string) => ({ message: `${label} cannot contain control characters.` });

const requiredText = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .refine(hasNoControlChars, noControlChars(label))
    .min(min, `${label} must be at least ${min} ${min === 1 ? "character" : "characters"}.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

/** Optional text: "", null and undefined all become null. */
const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .nullish()
    .transform((v) => (v ? v : null));

const httpUrl = (label: string) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .max(L.url, `${label} must be ${L.url} characters or fewer.`)
    .refine(hasNoControlChars, noControlChars(label))
    .refine((value) => {
      try {
        const url = new URL(value);
        return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
      } catch {
        return false;
      }
    }, `${label} must be a full web address starting with https://`)
    // Store the normalized WHATWG href so no raw control characters reach the database or .ics.
    .transform((value) => new URL(value).href)
    // Normalize to the WHATWG href so no raw whitespace/control characters are stored.
    .transform((value) => new URL(value).href);

/** "" / null / undefined → null; otherwise a real "YYYY-MM-DD" date. */
const optionalDate = (label: string) =>
  z
    .string()
    .trim()
    .nullish()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || isValidIsoDate(v), `${label} must be a valid date (YYYY-MM-DD).`);

const optionalAmount = (label: string) =>
  z
    .number({ error: `${label} must be a whole dollar amount.` })
    .int(`${label} must be a whole dollar amount.`)
    .min(L.amount.min, `${label} cannot be negative.`)
    .max(L.amount.max, `${label} looks too large.`)
    .nullish()
    .transform((v) => (v ?? null));

const stringList = (label: string) =>
  z
    .array(
      z
        .string()
        .trim()
        .max(L.listItem, `Each ${label} item must be ${L.listItem} characters or fewer.`),
    )
    .max(L.listItems, `List at most ${L.listItems} ${label} items.`)
    .default([])
    .transform((items) => items.filter((item) => item.length > 0));

const nonEmptyEnumList = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z
    .array(z.enum(values), { error: message })
    .min(1, message)
    .transform((items) => Array.from(new Set(items)));

export const grantSubmissionSchema = z
  .object({
    title: requiredText("Grant title", L.title.min, L.title.max),
    organization: requiredText("Sponsoring organization", L.organization.min, L.organization.max),
    description: requiredText("Description", L.description.min, L.description.max),
    sourceChannel: z.enum(SOURCE_CHANNELS, { error: "Choose where teams apply." }),
    amountDisplay: requiredText("Award amount", L.amountDisplay.min, L.amountDisplay.max),
    amountMin: optionalAmount("Minimum amount"),
    amountMax: optionalAmount("Maximum amount"),
    openDate: optionalDate("Open date"),
    dueDate: optionalDate("Due date"),
    frequency: z.enum(FREQUENCIES, { error: "Choose how often this grant runs." }),
    doNotPayRegistrationFirst: z.boolean().default(false),
    requiresNonprofit: z.boolean().default(false),
    eligiblePrograms: nonEmptyEnumList(FIRST_PROGRAMS, "Select at least one FIRST program."),
    eligibleOrgTypes: nonEmptyEnumList(ORG_TYPES, "Select at least one organization type."),
    eligibleTeamStages: nonEmptyEnumList(TEAM_STAGES, "Select at least one team stage."),
    eligibleStates: z
      .array(
        z
          .string()
          .trim()
          .transform((v) => v.toUpperCase())
          .refine((v) => v === NATIONAL || STATE_CODES.has(v), "Unknown state code."),
        { error: "Select National or at least one state." },
      )
      .min(1, "Select National or at least one state.")
      .transform((items) => Array.from(new Set(items))),
    fundingCategories: nonEmptyEnumList(FUNDING_CATEGORIES, "Select at least one funding type."),
    qualifications: stringList("qualification"),
    confirmationNeeded: stringList("verification"),
    allowedUses: stringList("allowed-use"),
    applicationUrl: httpUrl("Application link"),
    /** Optional; defaults to applicationUrl. */
    sourceUrl: z
      .string()
      .trim()
      .nullish()
      .transform((v) => (v ? v : null))
      .pipe(z.union([z.null(), httpUrl("Source link")])),
    submitterName: optionalText("Your name", L.submitterName),
    submitterEmail: optionalText("Email", L.submitterEmail).refine(
      (v) => v === null || z.email().safeParse(v).success,
      "Enter a valid email address or leave it blank.",
    ),
    /** Honeypot: real users never see or fill this field. */
    website: z.string().max(0, "Submission rejected.").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.amountMin !== null && data.amountMax !== null && data.amountMin > data.amountMax) {
      ctx.addIssue({
        code: "custom",
        path: ["amountMax"],
        message: "Maximum amount must be at least the minimum amount.",
      });
    }
    if (data.openDate && data.dueDate && data.openDate > data.dueDate) {
      ctx.addIssue({
        code: "custom",
        path: ["dueDate"],
        message: "Due date must be on or after the open date.",
      });
    }
    if (data.eligibleStates.includes(NATIONAL) && data.eligibleStates.length > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["eligibleStates"],
        message: "Choose either National or specific states, not both.",
      });
    }
  });

/** What the form sends (JSON body of POST /api/grants). */
export type GrantSubmissionInput = z.input<typeof grantSubmissionSchema>;
/** Validated, normalized submission. */
export type GrantSubmission = z.output<typeof grantSubmissionSchema>;
/** Field names that can carry an error message. */
export type GrantSubmissionField = keyof GrantSubmissionInput;

export type SubmissionValidationResult =
  | { success: true; data: GrantSubmission }
  | { success: false; fieldErrors: Partial<Record<GrantSubmissionField, string>> };

/** Validate unknown input; returns the first error message per top-level field. */
export function validateGrantSubmission(input: unknown): SubmissionValidationResult {
  const result = grantSubmissionSchema.safeParse(input);
  if (result.success) return { success: true, data: result.data };
  const fieldErrors: Partial<Record<GrantSubmissionField, string>> = {};
  for (const issue of result.error.issues) {
    const key = (issue.path[0] ?? "form") as GrantSubmissionField;
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { success: false, fieldErrors };
}
