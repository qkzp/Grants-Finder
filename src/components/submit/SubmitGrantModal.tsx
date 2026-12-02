"use client";

/**
 * "Add a grant" dialog. State lives here, and the component stays mounted while the dialog is
 * closed, so a draft survives close and reopen.
 */
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/shadcn/button";
import { Overlay } from "@/components/shared/Overlay";
import { validateGrantSubmission } from "@/lib/grants/submission";
import type { ApiErrorResponse } from "@/lib/grants/types";
import type { FormApi } from "./fields";
import {
  FIELD_LABELS,
  FIELD_ORDER,
  INITIAL_FORM,
  buildPayload,
  isVisibleField,
  type FieldErrors,
  type FormState,
  type VisibleField,
} from "./form";
import { GrantSections } from "./sections";

export interface SubmitGrantModalProps {
  open: boolean;
  onClose: () => void;
}

const GENERIC_ERROR = "Something went wrong submitting your grant. Please try again.";
const NETWORK_ERROR = "Network error — check your connection and try again.";

/** Focuses the control for a field; groups hand focus to their first radio or checkbox. */
function focusField(formId: string, field: VisibleField) {
  // With "Specific states" chosen, the problem is in the state list, not the radios.
  const states = field === "eligibleStates" ? document.getElementById(`${formId}-stateList`) : null;
  const el = states ?? document.getElementById(`${formId}-${field}`);
  if (!el) return;
  if (states || el instanceof HTMLFieldSetElement) {
    el.querySelector<HTMLElement>("[role='radio'], [role='checkbox']")?.focus();
  } else {
    el.focus();
  }
}

export function SubmitGrantModal({ open, onClose }: SubmitGrantModalProps) {
  const formId = useId();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  /** Focus to apply after the next render; a new object each time so repeats still fire. */
  const [focusRequest, setFocusRequest] = useState<{ target: VisibleField | "banner" } | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const fid = (field: string) => `${formId}-${field}`;
  const api: FormApi = {
    form,
    errors,
    fid,
    set: (key, value) => setForm((current) => ({ ...current, [key]: value })),
  };

  useEffect(() => {
    if (!focusRequest) return;
    if (focusRequest.target === "banner") bannerRef.current?.focus();
    else focusField(formId, focusRequest.target);
  }, [focusRequest, formId]);

  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  /** Shows field errors, a banner for unmapped ones, and focuses the first invalid field. */
  function showErrors(fieldErrors: FieldErrors, fallback?: string) {
    const visible: FieldErrors = {};
    const other: string[] = [];
    for (const [key, message] of Object.entries(fieldErrors)) {
      if (!message) continue;
      if (isVisibleField(key)) visible[key] = message;
      else other.push(message);
    }
    setErrors(visible);
    const firstInvalid = FIELD_ORDER.find((field) => visible[field]);
    const message = other.length > 0 ? other.join(" ") : !firstInvalid && fallback ? fallback : null;
    setBanner(message);
    if (firstInvalid) setFocusRequest({ target: firstInvalid });
    else if (message) setFocusRequest({ target: "banner" });
  }

  function showBanner(message: string) {
    setBanner(message);
    setFocusRequest({ target: "banner" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const payload = buildPayload(form);
    const check = validateGrantSubmission(payload);
    if (!check.success) {
      showErrors(check.fieldErrors);
      return;
    }

    setErrors({});
    setBanner(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/grants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 201) {
        setForm(INITIAL_FORM);
        setSubmitted(true);
        return;
      }
      const body = (await response.json().catch(() => null)) as ApiErrorResponse | null;
      if (response.status === 400 && body?.fieldErrors && Object.keys(body.fieldErrors).length > 0) {
        showErrors(body.fieldErrors, body.error);
      } else {
        showBanner(body?.error || GENERIC_ERROR);
      }
    } catch {
      showBanner(NETWORK_ERROR);
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    setForm(INITIAL_FORM);
    setErrors({});
    setBanner(null);
    setFocusRequest(null);
    setSubmitted(false);
  }

  function handleClose() {
    if (submitted) resetAll();
    onClose();
  }

  function handleSubmitAnother() {
    resetAll();
    setFocusRequest({ target: "title" });
  }

  const invalidFields = FIELD_ORDER.filter((field) => errors[field]);

  const footer = submitted ? undefined : (
    <>
      <Button variant="secondary" onClick={handleClose}>
        Cancel
      </Button>
      <Button type="submit" form={formId} disabled={submitting}>
        {submitting ? "Submitting…" : "Submit for review"}
      </Button>
    </>
  );

  return (
    <Overlay open={open} onClose={handleClose} title="Add a grant" place="center" footer={footer}>
      {submitted ? (
        <div ref={successRef} tabIndex={-1} className="sf-success">
          <h3 className="sf-success-title">Thanks! Your grant was submitted for review.</h3>
          <p>A moderator will verify it before it appears in the directory.</p>
          <div className="sf-success-actions">
            <Button onClick={handleClose}>Close</Button>
            <Button variant="secondary" onClick={handleSubmitAnother}>
              Submit another
            </Button>
          </div>
        </div>
      ) : (
        <form id={formId} noValidate onSubmit={handleSubmit} className="sf-form">
          <p className="sf-intro">
            Know a FIRST grant or sponsorship we&rsquo;re missing? A moderator checks it before it appears. Fill in
            everything not marked optional.
          </p>

          {banner ? (
            <div ref={bannerRef} tabIndex={-1} role="alert" className="sf-alert">
              {banner}
            </div>
          ) : null}

          {invalidFields.length > 0 ? (
            <div className="sf-alert">
              <h3 className="sf-alert-title">Please fix the following</h3>
              <ul className="sf-alert-list">
                {invalidFields.map((field) => (
                  <li key={field}>
                    <a
                      href={`#${fid(field)}`}
                      className="sf-alert-link"
                      onClick={(event) => {
                        event.preventDefault();
                        focusField(formId, field);
                      }}
                    >
                      <span>
                        <strong>{FIELD_LABELS[field]}:</strong> {errors[field]}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <GrantSections api={api} />

          {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={fid("website")}>Website (leave blank)</label>
            <input
              type="text"
              id={fid("website")}
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(event) => api.set("website", event.target.value)}
            />
          </div>
        </form>
      )}
    </Overlay>
  );
}
