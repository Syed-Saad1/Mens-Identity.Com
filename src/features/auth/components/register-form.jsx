"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { useRegister } from "../hooks/use-auth";
import { FormInput } from "@/components/ui/form-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { getErrorMessage } from "@/utils/get-error-message";
import { registerFormSchema } from "@/features/schemas/auth.schema";
import { buildAuthUrl } from "@/utils/auth/return-url";
export function RegisterForm({ returnTo }) {
  const router = useRouter();

  const { mutate, isPending } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerFormSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values) {
    const { confirmPassword, ...payload } = values;

    mutate(payload, {
      onSuccess: (response) => {
        toast.success(response?.message || "Account created successfully");

        sessionStorage.setItem("product_verification_email", payload.email);

        router.replace(buildAuthUrl("/verify-email", returnTo));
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
          label="Name"
          placeholder="e.g. Hamza Tariq"
          autoComplete="name"
          registration={register("name")}
          error={errors.name?.message}
          readOnly={isPending}
        />

        <FormInput
          label="Email"
          type="email"
          placeholder="you@example.pk"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
          readOnly={isPending}
        />

        <FormInput
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="new-password"
          registration={register("password")}
          error={errors.password?.message}
          hint="Minimum 8 characters."
          readOnly={isPending}
        />

        <FormInput
          label="Confirm Password"
          type="password"
          placeholder="Confirm your password"
          autoComplete="new-password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
          readOnly={isPending}
        />

        <p className="text-xs font-medium leading-5 text-on-surface-variant">
          By creating an account, you agree to our{" "}
          <Link href="/contact#terms" className="underline underline-offset-2 hover:text-on-surface">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/contact#privacy" className="underline underline-offset-2 hover:text-on-surface">
            Privacy Policy
          </Link>.
        </p>

        <div className="mt-1">
          <SubmitButton isPending={isPending} loadingText="Creating account...">
            Create account
          </SubmitButton>
        </div>
      </form>

      <p className="text-center text-sm text-on-surface-variant">
        Already have an account?{" "}
        <Link
          href={buildAuthUrl("/login", returnTo)}
          className="text-xs font-semibold text-on-surface hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
