"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { useResetPassword, useForgotPassword } from "../hooks/use-auth";

import { useCountdown } from "../hooks/use-countdown";

import { resetPasswordFormSchema } from "@/features/schemas/auth.schema";

import { FormInput } from "@/components/ui/form-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { getErrorMessage } from "@/utils/get-error-message";
import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";
import { buildAuthUrl } from "@/utils/auth/return-url";
import { useStoredValue } from "@/hooks/use-stored-value";
const STORAGE_KEY = "product_recovery_email";

export function ResetPasswordForm({ returnTo }) {
  const router = useRouter();
  const email = useStoredValue("resetEmail");
  const isReady = typeof email === "string" && !!email;
  const resetMutation = useResetPassword();
  const resendMutation = useForgotPassword();

  const { formattedTime, isRunning, start } = useCountdown(60);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordFormSchema),

    defaultValues: {
      email: "",
      code: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (email === undefined) {
      return;
    }

    if (!email) {
      router.replace(buildAuthUrl("/forgot-password", returnTo));
      return;
    }

    setValue("email", email);
  }, [email, router, setValue, returnTo]);
  const isBusy = resetMutation.isPending || resendMutation.isPending;

  function onSubmit(values) {
    if (isBusy) return;

    const { confirmPassword, ...payload } = values;

    resetMutation.mutate(payload, {
      onSuccess: (response) => {
        toast.success(response.message);

        sessionStorage.removeItem(STORAGE_KEY);

        router.replace(buildAuthUrl("/login", returnTo));
      },

      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  }

  function handleResend() {
    if (isRunning || isBusy || !email) return;

    resendMutation.mutate(
      { email },
      {
        onSuccess: (response) => {
          toast.success(response.message);

          setValue("code", "");
          clearErrors("code");

          start(60);
        },

        onError: (error) => {
          toast.error(getErrorMessage(error));
        },
      },
    );
  }

  if (!isReady) {
    return (
      <SkeletonStatus label="Loading password recovery form" className="w-full max-w-80 space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full rounded-md" />
        <Skeleton className="h-11 w-full rounded-md" />
        <Skeleton className="h-11 w-full" />
      </SkeletonStatus>
    );
  }

  return (
    <section aria-label="Reset your password" className="w-full max-w-80">
      <p className="mb-5 text-sm leading-6 text-on-surface-variant">
        Enter the six-digit code sent to{" "}
        <span className="break-all font-semibold text-on-surface">{email}</span>{" "}
        and choose a new password.
      </p>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <input type="hidden" {...register("email")} />

        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <FormInput
              label="Recovery code"
              type="text"
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              registration={{
                ...field,
                onChange: (event) =>
                  field.onChange(
                    event.target.value.replace(/\D/g, "").slice(0, 6),
                  ),
              }}
              error={errors.code?.message}
              readOnly={isBusy}
            />
          )}
        />

        <FormInput
          label="New password"
          type="password"
          placeholder="Enter new password"
          autoComplete="new-password"
          registration={register("newPassword")}
          error={errors.newPassword?.message}
          hint="Minimum 8 characters."
          readOnly={isBusy}
        />

        <FormInput
          label="Confirm password"
          type="password"
          placeholder="Confirm new password"
          autoComplete="new-password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
          readOnly={isBusy}
        />

        <div className="mt-1">
          <SubmitButton
            isPending={resetMutation.isPending}
            disabled={resendMutation.isPending}
            loadingText="Resetting password..."
          >
            Reset password
          </SubmitButton>
        </div>
      </form>

      <div className="mt-5 flex flex-col gap-3 text-center">
        <p className="text-xs leading-5 text-on-surface-variant">
          Didn&apos;t receive the recovery code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={isRunning || isBusy}
            className="font-semibold text-on-surface hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resendMutation.isPending
              ? "Sending..."
              : isRunning
                ? `Resend in ${formattedTime}`
                : "Resend OTP"}
          </button>
        </p>

        <Link
          href={buildAuthUrl("/forgot-password", returnTo)}
          className="text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:underline"
        >
          Change email address
        </Link>
      </div>
    </section>
  );
}
