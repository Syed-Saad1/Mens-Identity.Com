import { asyncHandler } from "@/utils/api/async-handler";
import { registerController } from "@/controllers/auth.controller";
import { enforceRateLimit } from "@/utils/security/rate-limit";

export const POST = asyncHandler(async (request) => {
  const blocked = await enforceRateLimit(request, "register");
  if (blocked) return blocked;
  return registerController(request);
});
