"use client";
// A form wired to a server action. Keeps what was typed when something needs fixing or confirming.
import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import styles from "./settings-ui.module.css";

export type FormResult = { error?: string; ok?: string } | undefined;
type FormAction = (state: FormResult, form: FormData) => Promise<FormResult>;

export function SettingsActionForm({
  action, children, submit, className, confirmText, tone, resetOnOk,
}: {
  action: FormAction;
  children?: ReactNode;
  submit: string;
  className?: string;
  /** Ask "are you sure?" before sending. */
  confirmText?: string;
  tone?: "quiet" | "danger";
  resetOnOk?: boolean;
}) {
  const [state, dispatch, pending] = useActionState<FormResult, FormData>(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);

  const toneClass = tone === "danger" ? styles.danger : tone === "quiet" ? styles.quiet : "";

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
      <button type="submit" className={`${styles.button} ${toneClass}`} disabled={pending}>
        {pending ? "Working…" : submit}
      </button>
      {state?.error && <p className={`${styles.message} ${styles.error}`} role="alert">{state.error}</p>}
      {state?.ok && <p className={`${styles.message} ${styles.ok}`} role="status">{state.ok}</p>}
    </form>
  );
}
