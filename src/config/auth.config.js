import "server-only";

export const authConfig = Object.freeze({
  cookieName: "product_session",

  saltRounds: 12,

  sessionExpiresIn: 7 * 24 * 60 * 60,

  otpExpiresIn: 5 * 60,

  otpMaxAttempts: 5,

  otpLength: 6,
  otpResendCooldown: 60,
  otpMaxRequestsPerHour: 5,
  cookieOptions: Object.freeze({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  }),
});
