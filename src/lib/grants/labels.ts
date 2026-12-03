/** Human-readable labels for every controlled value. Client-safe. */
import type {
  FirstProgram,
  Frequency,
  FundingCategory,
  GrantStatus,
  OrgType,
  SortOption,
  SourceChannel,
  TeamStage,
} from "./types";

export const PROGRAM_LABELS: Record<FirstProgram, string> = {
  FLL_EXPLORE: "FLL Explore",
  FLL_CHALLENGE: "FLL Challenge",
  FTC: "FTC (FIRST Tech Challenge)",
  FRC: "FRC (FIRST Robotics Competition)",
};

/** Compact program labels for chips/tags. */
export const PROGRAM_SHORT_LABELS: Record<FirstProgram, string> = {
  FLL_EXPLORE: "FLL Explore",
  FLL_CHALLENGE: "FLL Challenge",
  FTC: "FTC",
  FRC: "FRC",
};

export const STAGE_LABELS: Record<TeamStage, string> = {
  ROOKIE: "Rookie (1st Year)",
  SECOND_YEAR: "2nd Year",
  VETERAN: "Veteran (3+ Years)",
  SIBLING: "Sibling Team",
};

export const STAGE_DESCRIPTIONS: Record<TeamStage, string> = {
  ROOKIE: "Brand-new team in its first season",
  SECOND_YEAR: "Team in its second season",
  VETERAN: "Team with three or more seasons",
  SIBLING: "An existing school/organization launching an additional team",
};

export const ORG_TYPE_LABELS: Record<OrgType, string> = {
  PUBLIC_CHARTER_SCHOOL: "Public / Charter School",
  PRIVATE_SCHOOL: "Private School",
  NONPROFIT_501C3: "501(c)(3) Nonprofit",
  INDEPENDENT_COMMUNITY: "Independent / Community Team",
  HOMESCHOOL: "Homeschool group",
};

export const FUNDING_LABELS: Record<FundingCategory, string> = {
  FIRST_DASHBOARD_CREDIT: "FIRST Dashboard Credit (Registration / Storefront)",
  DIRECT_CASH: "Direct Cash / Regrant Check",
  IN_KIND_HARDWARE: "In-Kind Hardware / Parts / Filament",
  SOFTWARE_CAD: "Software / CAD Licenses",
};

export const FUNDING_SHORT_LABELS: Record<FundingCategory, string> = {
  FIRST_DASHBOARD_CREDIT: "Dashboard Credit",
  DIRECT_CASH: "Cash / Regrant",
  IN_KIND_HARDWARE: "In-Kind Hardware",
  SOFTWARE_CAD: "Software / CAD",
};

export const SOURCE_CHANNEL_LABELS: Record<SourceChannel, string> = {
  OFFICIAL_FIRST_PORTAL: "Official FIRST Portal",
  EXTERNAL_SPONSOR: "External Sponsor",
};

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  QUARTERLY: "Quarterly",
  ANNUAL: "Annual",
  ROLLING: "Rolling",
};

export const STATUS_LABELS: Record<GrantStatus, string> = {
  CLOSING_SOON: "Closing Soon",
  OPEN_NOW: "Open Now",
  OPENS_SOON: "Opens Soon",
  DATES_UNANNOUNCED: "Dates Unannounced",
  CLOSED: "Closed",
};

export const SORT_LABELS: Record<SortOption, string> = {
  due: "Closest Due Date",
  amount: "Highest Amount",
  recent: "Recently Opened",
};

export const NATIONAL_ONLY_LABEL = "National Opportunities Only";

/** 50 states + D.C., alphabetical by name. */
export const US_STATES: ReadonlyArray<{ code: string; name: string }> = [
  { code: "AL", name: "Alabama" },
  { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" },
  { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" },
  { code: "DE", name: "Delaware" },
  { code: "DC", name: "District of Columbia" },
  { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" },
  { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" },
  { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" },
  { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" },
  { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" },
  { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" },
  { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" },
  { code: "WY", name: "Wyoming" },
];

export const STATE_CODES: ReadonlySet<string> = new Set(US_STATES.map((s) => s.code));

export function stateName(code: string): string {
  if (code === "NATIONAL") return "Nationwide";
  return US_STATES.find((s) => s.code === code)?.name ?? code;
}
