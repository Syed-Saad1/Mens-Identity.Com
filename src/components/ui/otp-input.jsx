"use client";

import { useId } from "react";

export function OtpInput({
  value = "",
  onChange,
  onBlur,
  inputRef,
  error,
  disabled = false,
  length = 6,
}) {
  const id = useId();

  function handleChange(event) {
    const code = event.target.value.replace(/\D/g, "").slice(0, length);

    onChange(code);
  }

  return (
    <div className="space-y-2">
      <div className="relative rounded-md focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus">
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length }).map((_, index) => (
            <div
              key={index}
              className={`flex h-12 min-w-0 items-center
                justify-center rounded-md bg-surface
                font-mono text-lg font-medium
                text-on-surface tabular-nums
                transition-colors
                ${
                  error
                    ? "border-2 border-error"
                    : value[index]
                      ? "border-2 border-primary"
                      : index === value.length
                        ? "border-2 border-primary"
                        : "border border-outline"
                }
                ${disabled ? "opacity-60" : ""}
              `}
            >
              {value[index] || ""}
            </div>
          ))}
        </div>

        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          disabled={disabled}
          aria-label="Six-digit verification code"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="absolute inset-0 h-full w-full cursor-text opacity-0 disabled:cursor-not-allowed"
        />
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-left text-xs text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}
