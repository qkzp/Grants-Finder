import { memo, useId } from "react";
import { Bookmark, TriangleAlert } from "lucide-react";
import { describeWhen } from "@/lib/grants/grouping";
import type { GrantDTO } from "@/lib/grants/types";

export interface GrantRowProps {
  grant: GrantDTO;
  tracked: boolean;
  onOpen: (grant: GrantDTO) => void;
  onToggleTrack: (grant: GrantDTO) => void;
}

/** One result: when, what, who, how much, the pay-first warning and a save toggle. */
export const GrantRow = memo(function GrantRow({ grant, tracked, onOpen, onToggleTrack }: GrantRowProps) {
  const titleId = useId();
  const when = describeWhen(grant);

  return (
    <article className="rs-row" aria-labelledby={titleId}>
      <p className="rs-when num" data-tone={when.tone}>
        <span className="rs-when-main">{when.primary}</span>
        {when.secondary ? <span className="rs-when-sub">{when.secondary}</span> : null}
      </p>

      <div className="rs-main">
        <h3 className="rs-title" id={titleId}>
          {/* The button's ::after stretches over the whole row. */}
          <button type="button" className="rs-title-btn" aria-haspopup="dialog" onClick={() => onOpen(grant)}>
            {grant.title}
          </button>
        </h3>
        <p className="rs-org">
          {grant.organization}
          {grant.isCommunitySubmission ? <span className="rs-community"> · Community submitted</span> : null}
        </p>
      </div>

      <p className="rs-amount num">
        <span className="sr-only">Amount: </span>
        {grant.amountDisplay}
      </p>

      {grant.doNotPayRegistrationFirst ? (
        <p className="rs-pay">
          <TriangleAlert size={16} aria-hidden="true" />
          <span>Don&apos;t pay FIRST registration yet</span>
        </p>
      ) : null}

      <button
        type="button"
        className="rs-save"
        aria-pressed={tracked}
        aria-label={`Save grant: ${grant.title}`}
        onClick={() => onToggleTrack(grant)}
      >
        <Bookmark size={18} aria-hidden="true" fill={tracked ? "currentColor" : "none"} />
        <span aria-hidden="true">Save</span>
      </button>
    </article>
  );
});
