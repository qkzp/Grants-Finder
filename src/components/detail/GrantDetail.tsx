"use client";

import { useState } from "react";
import { Overlay } from "@/components/shared/Overlay";
import { Button } from "@/components/shadcn/button";
import { formatDisplayDate } from "@/lib/grants/dates";
import { formatDueDate, formatOpenDate, isApplyable, listEligibleStates } from "@/lib/grants/format";
import {
  FREQUENCY_LABELS,
  FUNDING_SHORT_LABELS,
  ORG_TYPE_LABELS,
  PROGRAM_LABELS,
  SOURCE_CHANNEL_LABELS,
  STAGE_LABELS,
  STATUS_LABELS,
} from "@/lib/grants/labels";
import { describeDueIn } from "@/lib/grants/status";
import type { GrantDTO } from "@/lib/grants/types";
import { downloadGrantIcs } from "@/lib/ics";

export interface GrantDetailProps {
  /** Open when not null. Keep the last grant mounted so the panel can animate out. */
  grant: GrantDTO | null;
  onClose: () => void;
  tracked: boolean;
  onToggleTrack: (grant: GrantDTO) => void;
}

/** Red within a week, amber within a month; closed and undated grants stay neutral. */
function urgency(grant: GrantDTO): "now" | "soon" | undefined {
  const days = grant.daysUntilDue;
  if (grant.status === "CLOSED" || days === null) return undefined;
  if (days <= 7) return "now";
  return days <= 30 ? "soon" : undefined;
}

function ExternalLinkIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M11 4h5v5M16 4l-7 7M8 5H5.5A1.5 1.5 0 0 0 4 6.5v8A1.5 1.5 0 0 0 5.5 16h8a1.5 1.5 0 0 0 1.5-1.5V12" />
    </svg>
  );
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5.5 3.5h9v13L10 13.2l-4.5 3.3z" />
    </svg>
  );
}

type PanelProps = Omit<GrantDetailProps, "grant"> & { grant: GrantDTO; open: boolean };

function GrantPanel({ grant, open, onClose, tracked, onToggleTrack }: PanelProps) {
  const [calendar, setCalendar] = useState<{ ok: boolean; text: string } | null>(null);
  const [saveMessage, setSaveMessage] = useState("");

  const closed = grant.status === "CLOSED";
  const applyable = isApplyable(grant);
  const canAddToCalendar = grant.dueDate !== null && !closed;
  const dueIn = closed ? null : describeDueIn(grant.daysUntilDue);
  const opens = grant.status === "OPENS_SOON" && grant.openDate ? `Opens ${formatOpenDate(grant)}` : null;
  const timing = [opens ?? STATUS_LABELS[grant.status], dueIn].filter(Boolean).join(" · ");
  const verified = formatDisplayDate(grant.lastVerifiedAt);

  const audience: Array<[string, string]> = [];
  if (grant.eligiblePrograms.length > 0) {
    audience.push(["FIRST programs", grant.eligiblePrograms.map((p) => PROGRAM_LABELS[p]).join(", ")]);
  }
  if (grant.eligibleTeamStages.length > 0) {
    audience.push(["Team stages", grant.eligibleTeamStages.map((s) => STAGE_LABELS[s]).join(", ")]);
  }
  if (grant.eligibleOrgTypes.length > 0) {
    audience.push(["Organization types", grant.eligibleOrgTypes.map((o) => ORG_TYPE_LABELS[o]).join(", ")]);
  }
  audience.push(["Locations", listEligibleStates(grant.eligibleStates).join(", ")]);

  const requirements = [...grant.qualifications];
  if (grant.requiresNonprofit) requirements.push("Requires 501(c)(3) nonprofit status");
  if (grant.rookieOnly) requirements.push("First-year teams only");
  if (grant.siblingTeamEligible) requirements.push("Sibling teams (an organization adding another team) are eligible");

  function handleCalendar() {
    try {
      downloadGrantIcs(grant);
      setCalendar({ ok: true, text: "Calendar file downloaded" });
    } catch {
      setCalendar({ ok: false, text: "Couldn't create the calendar file. Please try again." });
    }
  }

  function handleSave() {
    onToggleTrack(grant);
    setSaveMessage(tracked ? "Removed from your shortlist" : "Saved to your shortlist");
  }

  return (
    <Overlay
      open={open}
      onClose={onClose}
      place="side"
      title={grant.title}
      eyebrow={<p className="dt-org">{grant.organization}</p>}
      footer={
        <div className="dt-actions">
          <p className="sr-only" role="status">
            {saveMessage}
          </p>
          <Button variant="secondary" className="dt-save" data-saved={tracked || undefined} onClick={handleSave}>
            <BookmarkIcon filled={tracked} />
            {tracked ? "Remove from shortlist" : "Save to shortlist"}
          </Button>
          <a
            className="btn btn-primary dt-apply"
            href={applyable ? grant.applicationUrl : grant.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {applyable ? "Apply on sponsor’s site" : "View sponsor information"}
            <span className="sr-only"> (opens in a new tab)</span>
            <ExternalLinkIcon />
          </a>
        </div>
      }
    >
      <dl className="dt-summary">
        <div>
          <dt>Deadline</dt>
          <dd className="dt-big num">{formatDueDate(grant)}</dd>
          <dd className="dt-timing num" data-urgency={urgency(grant)}>
            {timing}
          </dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd className="dt-big num">{grant.amountDisplay}</dd>
        </div>
      </dl>

      {closed ? <p className="dt-closed">This grant is closed. Check the sponsor’s site for the next cycle.</p> : null}

      {canAddToCalendar ? (
        <div className="dt-calendar">
          <Button variant="secondary" onClick={handleCalendar}>
            Add deadline to calendar (.ics)
          </Button>
          <p
            className={calendar ? "dt-status" : "sr-only"}
            data-error={calendar?.ok === false || undefined}
            role="status"
            aria-live="polite"
          >
            {calendar?.text}
          </p>
        </div>
      ) : null}

      {grant.doNotPayRegistrationFirst ? (
        <div className="dt-alert" role="note" aria-labelledby="dt-alert-title">
          <h3 id="dt-alert-title">Don’t pay FIRST registration yet</h3>
          <p>
            This grant can be forfeited if your team pays its FIRST registration invoice before the award is
            announced. Confirm the payment rule with the sponsor before paying.
          </p>
          <ol>
            <li>
              Register your team in the FIRST Dashboard to get a team number and invoice, but leave the invoice
              unpaid.
            </li>
            <li>Do not pay registration or check out in the FIRST Storefront until you receive an award decision.</li>
            <li>
              If awarded, FIRST applies the grant as a credit on your invoice (or, for some grants, issues a regrant
              check after a W-9 is on file). Then pay any remaining balance.
            </li>
          </ol>
        </div>
      ) : null}

      <p className="dt-about">{grant.description}</p>

      <section className="dt-section" aria-labelledby="dt-eligibility">
        <h3 id="dt-eligibility">Is your team eligible?</h3>
        <dl className="dt-facts">
          {audience.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          {requirements.length > 0 ? (
            <div>
              <dt>Requirements</dt>
              <dd>
                <ul className="dt-list">
                  {requirements.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
        {grant.confirmationNeeded.length > 0 ? (
          <div className="dt-verify" role="note" aria-labelledby="dt-verify-title">
            <p id="dt-verify-title" className="dt-verify-title">
              Verify before applying
            </p>
            <ul className="dt-list">
              {grant.confirmationNeeded.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <div className="dt-section">
        <dl className="dt-facts">
          <div>
            <dt>Allowed expenses</dt>
            <dd>
              {grant.allowedUses.length > 0 ? (
                <ul className="dt-list">
                  {grant.allowedUses.map((use, index) => (
                    <li key={index}>{use}</li>
                  ))}
                </ul>
              ) : (
                "See sponsor guidelines"
              )}
            </dd>
          </div>
          {grant.fundingCategories.length > 0 ? (
            <div>
              <dt>Funding types</dt>
              <dd>{grant.fundingCategories.map((c) => FUNDING_SHORT_LABELS[c]).join(", ")}</dd>
            </div>
          ) : null}
          <div>
            <dt>Funding frequency</dt>
            <dd>{FREQUENCY_LABELS[grant.frequency]}</dd>
          </div>
          <div>
            <dt>Open date</dt>
            <dd className="num">{formatOpenDate(grant)}</dd>
          </div>
          <div>
            <dt>Source channel</dt>
            <dd>{SOURCE_CHANNEL_LABELS[grant.sourceChannel]}</dd>
          </div>
          <div>
            <dt>Last verified</dt>
            <dd className="num">{verified ?? "Not yet verified"}</dd>
          </div>
        </dl>
        {grant.isCommunitySubmission ? (
          <p className="dt-community">
            Submitted by the FIRST community and approved by a moderator. Confirm details with the sponsor.
          </p>
        ) : null}
      </div>
    </Overlay>
  );
}

export function GrantDetail({ grant, ...rest }: GrantDetailProps) {
  const [shown, setShown] = useState(grant);
  if (grant && grant !== shown) setShown(grant);
  if (!shown) return null;
  // Keyed by id so inline confirmations reset when a different grant opens.
  return <GrantPanel {...rest} key={shown.id} grant={shown} open={grant !== null} />;
}
