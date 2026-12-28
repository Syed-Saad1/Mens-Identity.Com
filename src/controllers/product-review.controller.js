import "server-only";
import { ApiResponse } from "@/utils/api/api-response";
import { ApiError } from "@/utils/api/api-error";
import { validateBody } from "@/utils/api/validate-request";
import { enforceRateLimit } from "@/utils/security/rate-limit";
import { validateObjectId } from "@/utils/validate-object-id";
import { productReviewService } from "@/services/product-review.service";
import { reviewSlugSchema, reviewInputSchema, reviewPageSchema, reviewStatusSchema, reviewModerationSchema } from "@/validators/product-review.validator";

function requireCustomer(session) {
  if (session.user.role !== "CUSTOMER") {
    throw new ApiError({ status: 403, code: "CUSTOMER_ACCESS_REQUIRED", message: "A customer account is required." });
  }
  return session.user.id;
}
function slugFrom(params) {
  return reviewSlugSchema.parse(params.slug);
}
function response(data, status = 200) {
  const result = ApiResponse.success({ data, status });
  result.headers.set("Cache-Control", "no-store");
  return result;
}
function pageFrom(request) {
  return reviewPageSchema.parse(new URL(request.url).searchParams.get("page") ?? undefined);
}

export const productReviewController = {
  async list(request, params) {
    return response(await productReviewService.list(slugFrom(params), pageFrom(request)));
  },
  async mine(params, session) {
    return response(await productReviewService.mine(slugFrom(params), requireCustomer(session)));
  },
  async write(request, params, session, method) {
    const userId = requireCustomer(session);
    const blocked = await enforceRateLimit(request, "reviewWrite");
    if (blocked) return blocked;
    const slug = slugFrom(params);
    if (method === "DELETE") {
      await productReviewService.remove(slug, userId);
      return response(null);
    }
    const data = await validateBody(request, reviewInputSchema);
    const review = method === "POST"
      ? await productReviewService.create(slug, userId, data)
      : await productReviewService.update(slug, userId, data);
    return response(review, method === "POST" ? 201 : 200);
  },
  async pending(request) {
    const status = reviewStatusSchema.parse(new URL(request.url).searchParams.get("status") ?? undefined);
    return response(await productReviewService.moderationList(status, pageFrom(request)));
  },
  async moderate(request, params) {
    const id = validateObjectId(params.id, "review ID");
    const data = await validateBody(request, reviewModerationSchema);
    await productReviewService.moderate(id, data);
    return response(null);
  },
};
