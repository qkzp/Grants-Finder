import { KIND_LABEL, KINDS, STAGE_LABEL, STAGES } from "@/lib/sponsors/labels";
import type { AwardRow } from "@/lib/sponsors/queries";
import styles from "./award-fields.module.css";

/** Wording that follows the Type choice. */
function ByKind({ sponsorship, grant }: { sponsorship: string; grant: string }) {
  return (
    <>
      <span className={styles.sponsorshipText}>{sponsorship}</span>
      <span className={styles.grantText}>{grant}</span>
    </>
  );
}

/** Shared by the company page and the money screens. Fields for the other type are hidden, never removed. */
export function AwardFields({ award, tiers, admin }: { award?: AwardRow; tiers: { id: string; name: string }[]; admin: boolean }) {
  // Anything already filled in stays in view, whichever type is chosen.
  const only = (className: string, saved: string | null | undefined) => (saved ? undefined : className);
  return (
    <div className={`fields ${styles.form}`}>
      <label>Type
        <select name="kind" defaultValue={award?.kind ?? "sponsorship"}>
          {KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
        </select>
      </label>
      <label><ByKind sponsorship="Name of program (optional)" grant="Name of grant program" />
        <input name="title" defaultValue={award?.title} maxLength={200} />
      </label>
      <label>Where it stands
        <select name="stage" defaultValue={award?.stage ?? "proposed"}>
          {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
        </select>
      </label>
      <label><ByKind sponsorship="Amount asked or pledged" grant="Amount asked or awarded" />
        <input name="pledged" inputMode="decimal" defaultValue={award ? String(award.pledged / 100) : ""} placeholder="0" />
      </label>
      <label>Season or year<input name="season" defaultValue={award?.season} maxLength={40} /></label>
      <label className={only(styles.grantOnly, award?.apply_by)}>Apply by
        <input name="applyBy" type="date" defaultValue={award?.apply_by ?? ""} />
      </label>
      <label className={only(styles.grantOnly, award?.report_due)}>Report due
        <input name="reportDue" type="date" defaultValue={award?.report_due ?? ""} />
      </label>
      <label className={only(styles.sponsorshipOnly, award?.in_kind)}>Goods or services given
        <input name="inKind" defaultValue={award?.in_kind} maxLength={1000} />
      </label>
      {admin && tiers.length > 0 && (
        <label className={only(styles.sponsorshipOnly, award?.tier_override_id)}>Tier
          <select name="tierOverrideId" defaultValue={award?.tier_override_id ?? ""}>
            <option value="">Set by amount</option>
            {tiers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      )}
      <p className={`wide muted small ${styles.grantOnly}`}>
        The apply-by date is tracked while this is “{STAGE_LABEL.proposed}”. The report date is tracked once it is “{STAGE_LABEL.committed}”.
      </p>
      <label className="wide">Notes<textarea name="notes" defaultValue={award?.notes} /></label>
    </div>
  );
}
