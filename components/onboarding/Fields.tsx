"use client";

import { useId, type ReactNode } from "react";

export function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="ob-field">
      <label htmlFor={name}>{label}</label>
      {hint && (
        <p id={`${name}-hint`} className="ob-hint">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${name}-error`} className="ob-error">
          {error}
        </p>
      )}
    </div>
  );
}
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  multiple = false,
  days = false,
  name,
}: {
  label: string;
  options: readonly { value: T; label: string; detail?: string }[];
  value: string | string[];
  onChange: (value: T) => void;
  error?: string;
  multiple?: boolean;
  days?: boolean;
  name?: string;
}) {
  const id = useId();
  return (
    <fieldset
      className={`ob-choices${days ? " ob-days" : ""}`}
      aria-describedby={error ? `${id}-error` : undefined}
      aria-invalid={!!error}
    >
      <legend>{label}</legend>
      <div
        className={
          options.some((o) => o.detail)
            ? "ob-options ob-options-detailed"
            : "ob-options"
        }
      >
        {options.map((option) => (
          <label key={option.value} className="ob-option">
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name ?? id}
              checked={
                Array.isArray(value)
                  ? value.includes(option.value)
                  : value === option.value
              }
              onChange={() => onChange(option.value)}
            />
            <span>
              <strong>{option.label}</strong>
              {option.detail && <small>{option.detail}</small>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p className="ob-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
export function toggle<T>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];
}
