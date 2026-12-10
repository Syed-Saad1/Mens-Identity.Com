import "server-only";
import { authConfig } from "@/config/auth.config";

export function setSessionCookie(response, token, expiresAt) {
  response.cookies.set(authConfig.cookieName, token, {
    ...authConfig.cookieOptions,
    expires: expiresAt,
  });

  return response;
}
export function clearSessionCookie(response) {
  response.cookies.set(authConfig.cookieName, "", {
    ...authConfig.cookieOptions,
    maxAge: 0,
  });

  return response;
}
export function getSessionCookie(request) {
  return request.cookies.get(authConfig.cookieName)?.value;
}
