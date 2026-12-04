import "server-only";
import { ApiError } from "./api-error";
import { HTTP_STATUS } from "@/constants/http-status";
export async function validateBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    throw new ApiError({
      message: "Invalid JSON request body",
      status: HTTP_STATUS.BAD_REQUEST,
      code: "INVALID_JSON",
    });
  }
  return schema.parse(body);
}
export async function validateParams(context, schema) {
  const params = await context.params;

  return schema.parse(params);
}
export function validateQuery(request, schema) {
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());

  return schema.parse(query);
}
