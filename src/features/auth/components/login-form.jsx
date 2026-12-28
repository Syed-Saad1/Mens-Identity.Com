"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { getSafeReturnUrl, buildAuthUrl } from "@/utils/auth/return-url";
import { useLogin } from "../hooks/use-auth";
import { loginFormSchema } from "@/features/schemas/auth.schema";

import { FormInput } from "@/components/ui/form-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { getErrorMessage } from "@/utils/get-error-message";
import { ROLES } from "@/constants/roles";

export function LoginForm({ returnTo }) {
  const router = useRouter();

  const { mutate, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginFormSchema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values) {
    mutate(values, {
      onSuccess: (response) => {
        toast.success(response.message);

        const user = response.data;

        if (user.role === ROLES.ADMIN) {
          router.replace("/admin");
        } else {
          router.replace(getSafeReturnUrl(returnTo) || "/");
        }

        router.refresh();
      },

      onError: (error) => {
        const code = error.response?.data?.code;

        if (code === "EMAIL_NOT_VERIFIED") {
          sessionStorage.setItem("product_verification_email", values.email);

          toast.error("Please verify your email.");

          router.replace(buildAuthUrl("/verify-email", returnTo));

          return;
        }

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

        <FormInput
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          registration={register("password")}
          error={errors.password?.message}
          readOnly={isPending}
          labelAction={
            <Link
              href={buildAuthUrl("/forgot-password", returnTo)}
              className="text-[11px] font-semibold text-on-accent-container hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        <div className="mt-1">
          <SubmitButton isPending={isPending} loadingText="Signing in...">
            Sign In
          </SubmitButton>
        </div>
      </form>

      <p className="border-t border-outline-variant pt-2 text-center text-sm text-on-surface-variant">
        New to Men’s Identity?{" "}
        <Link
          href={buildAuthUrl("/register", returnTo)}
          className="text-xs font-semibold text-on-surface hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
