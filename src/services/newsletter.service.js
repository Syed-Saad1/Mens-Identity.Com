import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { emailConfig } from "@/config/email.config";
import { securityConfig } from "@/config/security.config";
import { transporter } from "@/lib/mailer";
import { newsletterRepository } from "@/repositories/newsletter.repository";
import { ApiError } from "@/utils/api/api-error";

const confirmationLifetimeMs = 24 * 60 * 60 * 1000;

export const newsletterService = {
  async subscribe(email) {
    const existing = await newsletterRepository.findByEmail(email);
    if (existing?.confirmedAt) return;

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const tokenExpiresAt = new Date(Date.now() + confirmationLifetimeMs);

    await newsletterRepository.savePending(email, tokenHash, tokenExpiresAt);

    const confirmationUrl = new URL("/newsletter/confirm", securityConfig.appOrigin);
    confirmationUrl.searchParams.set("token", token);

    try {
      await transporter.sendMail({
        from: emailConfig.from,
        to: email,
        subject: "Confirm your Men’s Identity newsletter subscription",
        text: `Confirm your newsletter subscription by opening this link: ${confirmationUrl.toString()}\n\nThis link expires in 24 hours. If you did not request this, you can ignore this email.`,
      });
    } catch {
      throw new ApiError({
        message: "We couldn’t send a confirmation email. Please try again.",
        code: "NEWSLETTER_EMAIL_FAILED",
        status: 503,
      });
    }
  },

  async confirm(token) {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const result = await newsletterRepository.confirm(tokenHash, new Date());

    if (result.count !== 1) {
      throw new ApiError({
        message: "This confirmation link is invalid or has expired.",
        code: "INVALID_NEWSLETTER_TOKEN",
        status: 400,
      });
    }
  },
};
