"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { useForgotPassword } from "../hooks/use-auth";

import { forgotPasswordFormSchema } from "@/features/schemas/auth.schema";

import { FormInput } from "@/components/ui/form-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { getErrorMessage } from "@/utils/get-error-message";
import { buildAuthUrl } from "@/utils/auth/return-url";
export function ForgotPasswordForm({ returnTo }) {
  const router = useRouter();

  const { mutate, isPending } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordFormSchema),

    defaultValues: {
      email: "",
    },
  });

  function onSubmit(data) {
    mutate(data, {
      onSuccess: (response) => {
        toast.success(response.message);

        sessionStorage.setItem("product_recovery_email", data.email);

        router.replace(buildAuthUrl("/reset-password", returnTo));
      },

      onError: (error) => {
        toast.error(getErrorMessage(error));
      },
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <FormInput
          label="Email address"
          type="email"
          placeholder="you@example.pk"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
          readOnly={isPending}
        />

        <div className="mt-1">
          <SubmitButton
            isPending={isPending}
            loadingText="Sending recovery OTP..."
          >
            Send Recovery OTP
          </SubmitButton>
        </div>
      </form>

      <p className="border-t border-outline-variant pt-2 text-center text-sm text-on-surface-variant">
        Remembered your password?{" "}
        <Link
          href={buildAuthUrl("/login", returnTo)}
          className="text-xs font-semibold text-on-surface hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
