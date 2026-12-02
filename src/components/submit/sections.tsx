"use client";

/** The form body, in five titled sections. */
import { useId, type ReactNode } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import {
  FREQUENCY_LABELS,
  FUNDING_LABELS,
  ORG_TYPE_LABELS,
  PROGRAM_LABELS,
  SOURCE_CHANNEL_LABELS,
  STAGE_LABELS,
  US_STATES,
} from "@/lib/grants/labels";
import {
  FIRST_PROGRAMS,
  FREQUENCIES,
  FUNDING_CATEGORIES,
  ORG_TYPES,
  SOURCE_CHANNELS,
  TEAM_STAGES,
} from "@/lib/grants/types";
import {
  CheckRow,
  CheckboxGroup,
  Field,
  RadioField,
  TextAreaField,
  TextField,
  ariaFor,
  type FormApi,
} from "./fields";

const CHANNEL_OPTIONS = SOURCE_CHANNELS.map((value) => ({ value, label: SOURCE_CHANNEL_LABELS[value] }));
const PROGRAM_OPTIONS = FIRST_PROGRAMS.map((value) => ({ value, label: PROGRAM_LABELS[value] }));
const STAGE_OPTIONS = TEAM_STAGES.map((value) => ({ value, label: STAGE_LABELS[value] }));
const ORG_OPTIONS = ORG_TYPES.map((value) => ({ value, label: ORG_TYPE_LABELS[value] }));
const FUNDING_OPTIONS = FUNDING_CATEGORIES.map((value) => ({ value, label: FUNDING_LABELS[value] }));
const LOCATION_OPTIONS = [
  { value: "all", label: "Nationwide" },
  { value: "states", label: "Specific states" },
] as const;

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <section className="sf-section" aria-labelledby={headingId}>
      <div>
        <h3 id={headingId} className="sf-heading">
          {title}
        </h3>
        {note ? <p className="sf-hint">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function GrantSections({ api }: { api: FormApi }) {
  const { form, set, fid } = api;
  return (
    <>
      <Section title="The grant">
        <TextField api={api} name="title" label="Grant title" />
        <TextField api={api} name="organization" label="Sponsoring organization" />
        <TextAreaField api={api} name="description" label="Description" />
        <RadioField
          api={api}
          name="sourceChannel"
          legend="Where do teams apply?"
          options={CHANNEL_OPTIONS}
          value={form.sourceChannel}
          onChange={(value) => set("sourceChannel", value)}
        />
        <TextField
          api={api}
          name="applicationUrl"
          label="Application link"
          type="url"
          inputMode="url"
          placeholder="https://"
        />
        <TextField
          api={api}
          name="sourceUrl"
          label="Source link"
          optional
          hint="Where did you find this? Defaults to the application link."
          type="url"
          inputMode="url"
          placeholder="https://"
        />
      </Section>

      <Section title="Money and dates">
        <TextField
          api={api}
          name="amountDisplay"
          label="Award amount"
          hint="For example “$500 – $1,500” or “In-kind parts”."
        />
        <div className="sf-pair">
          <TextField
            api={api}
            name="amountMin"
            label="Minimum, $"
            optional
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
          />
          <TextField
            api={api}
            name="amountMax"
            label="Maximum, $"
            optional
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
          />
        </div>
        <Field api={api} name="frequency" label="How often does this grant run?">
          <Select
            name="frequency"
            value={form.frequency}
            onValueChange={(value) => {
              // Ignore anything unknown (Radix can emit "" while remounting in a form) so the draft is kept.
              const next = FREQUENCIES.find((item) => item === value);
              if (next) set("frequency", next);
            }}
          >
            <SelectTrigger id={fid("frequency")} className="control" aria-required {...ariaFor(api, "frequency")}>
              <SelectValue placeholder="Choose…" />
            </SelectTrigger>
            <SelectContent className="menu" position="popper" align="start">
              {FREQUENCIES.map((frequency) => (
                <SelectItem key={frequency} value={frequency}>
                  {FREQUENCY_LABELS[frequency]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="sf-pair">
          <TextField api={api} name="openDate" label="Open date" optional type="date" />
          <TextField api={api} name="dueDate" label="Due date" optional type="date" />
        </div>
        <CheckRow
          label="Award is forfeited if FIRST registration is paid before notification"
          name="doNotPayRegistrationFirst"
          checked={form.doNotPayRegistrationFirst}
          onCheckedChange={(state) => set("doNotPayRegistrationFirst", state === true)}
        />
      </Section>

      <Section title="Who can apply" note="Choose every option that qualifies.">
        <CheckboxGroup
          api={api}
          name="eligiblePrograms"
          legend="FIRST programs"
          options={PROGRAM_OPTIONS}
          selected={form.eligiblePrograms}
          onChange={(next) => set("eligiblePrograms", next)}
        />
        <CheckboxGroup
          api={api}
          name="eligibleTeamStages"
          legend="Team stages"
          options={STAGE_OPTIONS}
          selected={form.eligibleTeamStages}
          onChange={(next) => set("eligibleTeamStages", next)}
        />
        <CheckboxGroup
          api={api}
          name="eligibleOrgTypes"
          legend="Organization types"
          options={ORG_OPTIONS}
          selected={form.eligibleOrgTypes}
          onChange={(next) => set("eligibleOrgTypes", next)}
        />
        <CheckboxGroup
          api={api}
          name="fundingCategories"
          legend="Funding types"
          options={FUNDING_OPTIONS}
          selected={form.fundingCategories}
          onChange={(next) => set("fundingCategories", next)}
        />
        <CheckRow
          label="Requires 501(c)(3) nonprofit status"
          name="requiresNonprofit"
          checked={form.requiresNonprofit}
          onCheckedChange={(state) => set("requiresNonprofit", state === true)}
        />
        <RadioField
          api={api}
          name="eligibleStates"
          legend="Locations"
          options={LOCATION_OPTIONS}
          value={form.nationwide ? "all" : "states"}
          onChange={(value) => set("nationwide", value === "all")}
        >
          {form.nationwide ? null : (
            <>
              <p className="sf-hint num" aria-live="polite">
                {form.states.length} selected
              </p>
              <div id={fid("stateList")} className="sf-states" role="group" aria-label="Eligible states">
                {US_STATES.map((state) => (
                  <CheckRow
                    key={state.code}
                    label={state.name}
                    name="eligibleStates"
                    value={state.code}
                    checked={form.states.includes(state.code)}
                    onCheckedChange={(next) => {
                      const rest = form.states.filter((code) => code !== state.code);
                      set("states", next === true ? [...rest, state.code] : rest);
                    }}
                    {...ariaFor(api, "eligibleStates")}
                  />
                ))}
              </div>
            </>
          )}
        </RadioField>
      </Section>

      <Section title="Details" note="All optional.">
        <TextAreaField api={api} name="qualifications" label="Qualifications" optional hint="One item on each line." />
        <TextAreaField
          api={api}
          name="confirmationNeeded"
          label="Conditions teams must verify"
          optional
          hint="One item on each line. For example: team must be within 50 miles of a sponsor site."
        />
        <TextAreaField api={api} name="allowedUses" label="Allowed expenses" optional hint="One item on each line." />
      </Section>

      <Section title="About you" note="Only used if a moderator has a question. Never shown publicly.">
        <div className="sf-pair">
          <TextField api={api} name="submitterName" label="Your name" optional autoComplete="name" />
          <TextField
            api={api}
            name="submitterEmail"
            label="Your email"
            optional
            type="email"
            autoComplete="email"
          />
        </div>
      </Section>
    </>
  );
}
