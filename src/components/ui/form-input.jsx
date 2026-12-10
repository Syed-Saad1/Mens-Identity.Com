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
          className={`min-h-11 w-full rounded-lg border
            bg-surface px-4 py-2 text-sm
            text-on-surface outline-none
            placeholder:text-on-surface-variant/70
            transition-colors duration-150
            disabled:cursor-not-allowed disabled:opacity-60
            ${
              error
                ? "border-error focus:ring-1 focus:ring-error"
                : "border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary"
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
            className="absolute right-4 flex items-center text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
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
