import "server-only";
import { getDevelopmentOrigins } from "./development-origins.mjs";

const appOrigin = process.env.APP_ORIGIN?.trim();

if (!appOrigin) {
  throw new Error("APP_ORIGIN environment variable is required");
}

const parsedOrigin = new URL(appOrigin);

if (!["http:", "https:"].includes(parsedOrigin.protocol)) {
  throw new Error("APP_ORIGIN must use HTTP or HTTPS");
}

if (
  parsedOrigin.origin !== appOrigin ||
  parsedOrigin.username ||
  parsedOrigin.password
) {
  throw new Error(
    "APP_ORIGIN must be a valid origin without credentials, path, query, or hash",
  );
}

if (
  process.env.NODE_ENV === "production" &&
  parsedOrigin.protocol !== "https:"
) {
  throw new Error({ message: "Production APP_ORIGIN must use HTTPS" });
}

export const securityConfig = Object.freeze({
  appOrigin: parsedOrigin.origin,
  allowedOrigins: Object.freeze([
    parsedOrigin.origin,
    ...getDevelopmentOrigins(process.env.DEV_ALLOWED_ORIGINS, process.env.NODE_ENV),
  ]),
});
