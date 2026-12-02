"use client";

/** Field building blocks: label, hint, control and error, wired together for assistive tech. */
import type { ComponentProps, ReactNode } from "react";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import { Textarea } from "@/components/shadcn/textarea";
import type { FieldErrors, FormState, TextKey } from "./form";

export interface FormApi {
  form: FormState;
  errors: FieldErrors;
  /** DOM id for a field. */
  fid: (field: string) => string;
  set: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

/** aria-describedby / aria-invalid for a control that belongs to `name`. */
export function ariaFor(api: FormApi, name: string, hint = false) {
  const invalid = Boolean(api.errors[name]);
  const describedBy = [hint ? api.fid(`${name}-hint`) : null, invalid ? api.fid(`${name}-error`) : null]
    .filter(Boolean)
    .join(" ");
  return { "aria-invalid": invalid || undefined, "aria-describedby": describedBy || undefined };
}

function FieldError({ api, name }: { api: FormApi; name: string }) {
  return api.errors[name] ? (
    <p id={api.fid(`${name}-error`)} className="sf-error">
      {api.errors[name]}
    </p>
  ) : null;
}

interface FieldProps {
  api: FormApi;
  name: string;
  label: string;
  optional?: boolean;
  hint?: string;
  children: ReactNode;
}

export function Field({ api, name, label, optional, hint, children }: FieldProps) {
  return (
    <div className="sf-field">
      <label className="sf-label" htmlFor={api.fid(name)}>
        {label}
        {optional ? <span className="sf-optional"> (optional)</span> : null}
      </label>
      {hint ? (
        <p id={api.fid(`${name}-hint`)} className="sf-hint">
          {hint}
        </p>
      ) : null}
      {children}
      <FieldError api={api} name={name} />
    </div>
  );
}

type TextFieldProps = Omit<FieldProps, "children" | "name"> & { name: TextKey };

type ExtraInput = Pick<ComponentProps<"input">, "type" | "inputMode" | "autoComplete" | "placeholder" | "min" | "step">;

/** Props shared by text inputs and textareas. */
function textProps(api: FormApi, name: TextKey, optional?: boolean, hint?: string) {
  return {
    id: api.fid(name),
    name,
    value: api.form[name],
    "aria-required": !optional || undefined,
    ...ariaFor(api, name, Boolean(hint)),
  };
}

export function TextField({ api, name, label, optional, hint, ...input }: TextFieldProps & ExtraInput) {
  return (
    <Field api={api} name={name} label={label} optional={optional} hint={hint}>
      <Input
        className="control num"
        type="text"
        autoComplete="off"
        {...input}
        {...textProps(api, name, optional, hint)}
        onChange={(event) => api.set(name, event.target.value)}
      />
    </Field>
  );
}

export function TextAreaField({ api, name, label, optional, hint }: TextFieldProps) {
  return (
    <Field api={api} name={name} label={label} optional={optional} hint={hint}>
      <Textarea
        className="control sf-textarea"
        rows={3}
        {...textProps(api, name, optional, hint)}
        onChange={(event) => api.set(name, event.target.value)}
      />
    </Field>
  );
}

export function CheckRow({ label, ...props }: { label: string } & ComponentProps<typeof Checkbox>) {
  return (
    <label className="sf-choice">
      <Checkbox className="check" {...props} />
      <span>{label}</span>
    </label>
  );
}

interface GroupProps<T extends string> {
  api: FormApi;
  name: string;
  legend: string;
  options: ReadonlyArray<{ value: T; label: string }>;
}

export function CheckboxGroup<T extends string>({
  api,
  name,
  legend,
  options,
  selected,
  onChange,
}: GroupProps<T> & { selected: readonly T[]; onChange: (next: T[]) => void }) {
  const aria = ariaFor(api, name);
  return (
    <fieldset id={api.fid(name)} className="sf-group" aria-describedby={aria["aria-describedby"]}>
      <legend className="sf-label">{legend}</legend>
      <div className="sf-options">
        {options.map((option) => (
          <CheckRow
            key={option.value}
            label={option.label}
            name={name}
            value={option.value}
            checked={selected.includes(option.value)}
            onCheckedChange={(state) => {
              const rest = selected.filter((item) => item !== option.value);
              onChange(state === true ? [...rest, option.value] : rest);
            }}
            {...aria}
          />
        ))}
      </div>
      <FieldError api={api} name={name} />
    </fieldset>
  );
}

export function RadioField<T extends string>({
  api,
  name,
  legend,
  options,
  value,
  onChange,
  children,
}: GroupProps<T> & { value: T | ""; onChange: (next: T) => void; children?: ReactNode }) {
  const aria = ariaFor(api, name);
  return (
    <fieldset id={api.fid(name)} className="sf-group" aria-describedby={aria["aria-describedby"]}>
      <legend className="sf-label">{legend}</legend>
      <RadioGroup
        className="sf-options"
        aria-label={legend}
        {...aria}
        value={value}
        onValueChange={(next) => {
          const match = options.find((option) => option.value === next);
          if (match) onChange(match.value);
        }}
      >
        {options.map((option) => (
          <label key={option.value} className="sf-choice">
            <RadioGroupItem className="check" value={option.value} aria-describedby={aria["aria-describedby"]} />
            <span>{option.label}</span>
          </label>
        ))}
      </RadioGroup>
      {children}
      <FieldError api={api} name={name} />
    </fieldset>
  );
}
