/** Form state, field metadata and the POST /api/grants payload for the "Add a grant" dialog. */
import type { GrantSubmissionInput } from "@/lib/grants/submission";
import {
  NATIONAL,
  type FirstProgram,
  type Frequency,
  type FundingCategory,
  type OrgType,
  type SourceChannel,
  type TeamStage,
} from "@/lib/grants/types";

export interface FormState {
  title: string;
  organization: string;
  description: string;
  sourceChannel: SourceChannel | "";
  applicationUrl: string;
  sourceUrl: string;
  amountDisplay: string;
  amountMin: string;
  amountMax: string;
  frequency: Frequency | "";
  openDate: string;
  dueDate: string;
  doNotPayRegistrationFirst: boolean;
  eligiblePrograms: FirstProgram[];
  eligibleTeamStages: TeamStage[];
  eligibleOrgTypes: OrgType[];
  fundingCategories: FundingCategory[];
  requiresNonprofit: boolean;
  nationwide: boolean;
  states: string[];
  qualifications: string;
  confirmationNeeded: string;
  allowedUses: string;
  submitterName: string;
  submitterEmail: string;
  website: string;
}

export const INITIAL_FORM: FormState = {
  title: "",
  organization: "",
  description: "",
  sourceChannel: "",
  applicationUrl: "",
  sourceUrl: "",
  amountDisplay: "",
  amountMin: "",
  amountMax: "",
  frequency: "",
  openDate: "",
  dueDate: "",
  doNotPayRegistrationFirst: false,
  eligiblePrograms: [],
  eligibleTeamStages: [],
  eligibleOrgTypes: [],
  fundingCategories: [],
  requiresNonprofit: false,
  nationwide: true,
  states: [],
  qualifications: "",
  confirmationNeeded: "",
  allowedUses: "",
  submitterName: "",
  submitterEmail: "",
  website: "",
};

/** Keys of FormState holding free text. */
export type TextKey = {
  [K in keyof FormState]: string extends FormState[K] ? K : never;
}[keyof FormState];

/** Visible fields and their labels, in on-screen order (orders the error summary and picks the first invalid one). */
export const FIELD_LABELS = {
  title: "Grant title",
  organization: "Sponsoring organization",
  description: "Description",
  sourceChannel: "Where teams apply",
  applicationUrl: "Application link",
  sourceUrl: "Source link",
  amountDisplay: "Award amount",
  amountMin: "Minimum amount",
  amountMax: "Maximum amount",
  frequency: "Frequency",
  openDate: "Open date",
  dueDate: "Due date",
  eligiblePrograms: "FIRST programs",
  eligibleTeamStages: "Team stages",
  eligibleOrgTypes: "Organization types",
  fundingCategories: "Funding types",
  eligibleStates: "Locations",
  qualifications: "Qualifications",
  confirmationNeeded: "Conditions teams must verify",
  allowedUses: "Allowed expenses",
  submitterName: "Your name",
  submitterEmail: "Your email",
} as const;

export type VisibleField = keyof typeof FIELD_LABELS;
export type FieldErrors = Partial<Record<string, string>>;

export const FIELD_ORDER = Object.keys(FIELD_LABELS) as VisibleField[];

export function isVisibleField(key: string): key is VisibleField {
  return Object.hasOwn(FIELD_LABELS, key);
}

function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function parseAmount(value: string): number | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : Number(trimmed);
}

export function buildPayload(form: FormState): GrantSubmissionInput {
  return {
    title: form.title,
    organization: form.organization,
    description: form.description,
    sourceChannel: form.sourceChannel as SourceChannel,
    amountDisplay: form.amountDisplay,
    amountMin: parseAmount(form.amountMin),
    amountMax: parseAmount(form.amountMax),
    openDate: form.openDate,
    dueDate: form.dueDate,
    frequency: form.frequency as Frequency,
    doNotPayRegistrationFirst: form.doNotPayRegistrationFirst,
    requiresNonprofit: form.requiresNonprofit,
    eligiblePrograms: form.eligiblePrograms,
    eligibleOrgTypes: form.eligibleOrgTypes,
    eligibleTeamStages: form.eligibleTeamStages,
    eligibleStates: form.nationwide ? [NATIONAL] : form.states,
    fundingCategories: form.fundingCategories,
    qualifications: splitLines(form.qualifications),
    confirmationNeeded: splitLines(form.confirmationNeeded),
    allowedUses: splitLines(form.allowedUses),
    applicationUrl: form.applicationUrl,
    sourceUrl: form.sourceUrl,
    submitterName: form.submitterName,
    submitterEmail: form.submitterEmail,
    website: form.website,
  };
}
