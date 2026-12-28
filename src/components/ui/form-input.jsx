"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function FormInput({
  label,
  type = "text",
  error,
  registration,
  hint,
  labelAction,
  ...props
}) {
  const id = useId();

  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs leading-4 font-semibold text-on-surface"
        >
          {label}
        </label>

        {labelAction}
      </div>

      <div className="relative flex items-center">
        <input
          {...props}
          {...registration}
          id={id}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={`min-h-11 w-full rounded-md border
            border-input-border bg-surface px-control-x py-control-y text-sm
            text-on-surface outline-none
            placeholder:text-text-muted
            transition-colors duration-150
            disabled:cursor-not-allowed disabled:border-outline-variant disabled:bg-disabled-surface disabled:text-disabled-text
            ${
              error
                ? "border-error focus-visible:outline-error"
                : "focus-visible:outline-focus"
            }
            ${isPassword ? "pr-12" : ""}
          `}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((previous) => !previous)}
            className="absolute right-1 inline-flex size-11 items-center justify-center text-on-surface-variant hover:text-on-surface focus-visible:outline-focus"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs leading-4 text-error"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="text-xs leading-4 text-on-surface-variant"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
