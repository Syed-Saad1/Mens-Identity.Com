"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { buildAuthUrl } from "@/utils/auth/return-url";
import { useVerifyEmail, useResendOtp } from "../hooks/use-auth";

import { useCountdown } from "../hooks/use-countdown";
import { verifyEmailFormSchema } from "@/features/schemas/auth.schema";

import { OtpInput } from "@/components/ui/otp-input";
import { FormInput } from "@/components/ui/form-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { getErrorMessage } from "@/utils/get-error-message";
import { useStoredValue } from "@/hooks/use-stored-value";
const STORAGE_KEY = "product_verification_email";

export function VerifyEmailForm({ returnTo }) {
  const router = useRouter();

  const [isReady, setIsReady] = useState(false);
  const storedEmail = useStoredValue("verifyEmail");
  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendOtp();

  const { formattedTime, isRunning, start } = useCountdown(60);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    clearErrors,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(verifyEmailFormSchema),

    defaultValues: {
      email: "",
      code: "",
    },
  });
  useEffect(() => {
    if (storedEmail) {
      setValue("email", storedEmail);
    }
  }, [storedEmail, setValue]);
  // useEffect(() => {
  //   const email = sessionStorage.getItem(STORAGE_KEY);

  //   if (email) {
  //     setStoredEmail(email);
  //     setValue("email", email);
  //   }

  //   setIsReady(true);
  // }, [setValue]);

  const isBusy = verifyMutation.isPending || resendMutation.isPending;

  function onSubmit(data) {
    if (isBusy) return;

    verifyMutation.mutate(data, {
      onSuccess: (response) => {
        toast.success(response.message);

        sessionStorage.removeItem(STORAGE_KEY);

        router.replace(buildAuthUrl("/login", returnTo));
      },

      onError: (error) => {
        const message = getErrorMessage(error);

        setError("code", {
          type: "server",
          message,
        });

        toast.error(message);
      },
    });
  }

  async function handleResend() {
    if (isRunning || isBusy) return;

    const isValid = await trigger("email");

    if (!isValid) return;

    const email = getValues("email").trim().toLowerCase();

    resendMutation.mutate(
      { email },
      {
        onSuccess: (response) => {
          toast.success(response.message);

          sessionStorage.setItem(STORAGE_KEY, email);

          setStoredEmail(email);

          setValue("email", email);
          setValue("code", "");
          clearErrors("code");

          start(60);
        },

        onError: (error) => {
          const code = error.response?.data?.code;

          if (code === "OTP_COOLDOWN") {
            start(60);
          }

          toast.error(getErrorMessage(error));
        },
      },
    );
  }

  function handleChangeEmail() {
    sessionStorage.removeItem(STORAGE_KEY);

    setStoredEmail("");
    setValue("email", "");
    setValue("code", "");
    clearErrors();
  }

  if (!isReady) {
    return (
      <section className="rounded-2xl border border-outline-variant bg-surface p-8 text-center shadow-sm">
        <p className="text-sm text-on-surface-variant">
          Loading verification form...
        </p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface p-6 text-center shadow-sm sm:p-8">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
        <MailCheck size={24} aria-hidden="true" />
      </div>

      <div>
        <h1 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-on-surface">
          Verify your email
        </h1>

        <p className="mt-1 text-sm leading-5 text-on-surface-variant">
          {storedEmail ? (
            <>
              Enter the 6-digit code sent to{" "}
              <span className="font-semibold break-all text-on-surface">
                {storedEmail}
              </span>
            </>
          ) : (
            "Enter your email and verification code."
          )}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-6"
        noValidate
      >
        {storedEmail ? (
          <input type="hidden" {...register("email")} />
        ) : (
          <div className="text-left">
            <FormInput
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.pk"
              registration={register("email")}
              error={errors.email?.message}
              readOnly={isBusy}
            />
          </div>
        )}

        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <OtpInput
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={errors.code?.message}
              disabled={isBusy}
            />
          )}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-on-surface-variant">
            {isRunning ? (
              <>
                Resend available in{" "}
                <span className="font-mono tabular-nums text-on-surface">
                  {formattedTime}
                </span>
              </>
            ) : (
              "Code valid for 5 minutes"
            )}
          </span>

          <button
            type="button"
            onClick={handleResend}
            disabled={isRunning || isBusy}
            className="font-semibold text-on-accent-container hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resendMutation.isPending ? "Sending..." : "Resend code"}
          </button>
        </div>

        <SubmitButton
          isPending={verifyMutation.isPending}
          disabled={resendMutation.isPending}
          loadingText="Verifying..."
        >
          Verify & Continue
        </SubmitButton>
      </form>

      {storedEmail && (
        <button
          type="button"
          onClick={handleChangeEmail}
          disabled={isBusy}
          className="mx-auto text-xs font-semibold text-on-surface-variant hover:text-primary hover:underline disabled:opacity-50"
        >
          Change email address
        </button>
      )}
    </section>
  );
}
