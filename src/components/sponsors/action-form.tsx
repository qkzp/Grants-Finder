"use client";
// A form wired to a server action. Keeps what was typed when something needs fixing or confirming.
import { useActionState, useEffect, useRef, startTransition } from "react";
import type { FormState } from "@/app/sponsors/actions";
import { DuplicateList } from "./duplicate-list";

export function ActionForm({
  action, children, submit, className, confirmText, tone, resetOnOk,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children?: React.ReactNode;
  submit: string;
  className?: string;
  /** Ask "are you sure?" before sending. */
  confirmText?: string;
  tone?: "quiet" | "danger";
  resetOnOk?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (confirmText && !window.confirm(confirmText)) return;
        const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        startTransition(() => dispatch(data));
      }}
    >
      {children}
      {state.warning ? (
        <div className="message warn" role="alert">
          <strong>{state.warning.message}</strong>
          {state.warning.duplicates && <DuplicateList items={state.warning.duplicates} />}
          <button type="submit" name="confirm" value="yes" className="quiet" disabled={pending}>
            {state.warning.confirmLabel}
          </button>
        </div>
      ) : null}
      <button type="submit" className={tone} disabled={pending}>
        {pending ? "Working…" : submit}
      </button>
      {state.error && <p className="message error" role="alert">{state.error}</p>}
      {state.ok && <p className="message ok" role="status">{state.ok}</p>}
    </form>
  );
}
