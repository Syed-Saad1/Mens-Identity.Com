import "server-only";

import { ApiResponse } from "@/utils/api/api-response";
import { validateBody } from "@/utils/api/validate-request";
import {
  enforceAccountRateLimit,
  enforceRateLimit,
} from "@/utils/security/rate-limit";
import { newsletterService } from "@/services/newsletter.service";
import {
  newsletterConfirmSchema,
  newsletterSubscribeSchema,
} from "@/validators/newsletter.validator";

export const newsletterController = {
  async subscribe(request) {
    const blocked = await enforceRateLimit(request, "newsletterSubscribe");
    if (blocked) return blocked;

    const { email } = await validateBody(request, newsletterSubscribeSchema);
    const addressBlocked = await enforceAccountRateLimit(
      email,
      "newsletterAddress",
    );
    if (addressBlocked) return addressBlocked;

    await newsletterService.subscribe(email);

    const response = ApiResponse.success({
      message: "If this address can subscribe, check your email for a confirmation link.",
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  },

  async confirm(request) {
    const blocked = await enforceRateLimit(request, "newsletterConfirm");
    if (blocked) return blocked;

    const { token } = await validateBody(request, newsletterConfirmSchema);
    await newsletterService.confirm(token);

    const response = ApiResponse.success({
      message: "Your newsletter subscription is confirmed.",
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  },
};
