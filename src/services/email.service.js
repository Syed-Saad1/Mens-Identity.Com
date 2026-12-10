import "server-only";
import nodemailer from "nodemailer";
import { emailConfig } from "@/config/email.config";

export const transporter = nodemailer.createTransport({
  host: emailConfig.host,
  port: emailConfig.port,

  secure: emailConfig.port === 465,
  requireTLS: emailConfig.port !== 465,

  auth: {
    user: emailConfig.user,
    pass: emailConfig.password,
  },

  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});
try {
  await transporter.verify();
} catch (error) {
  console.error("SMTP Error:", {
    code: error.code,
    message: error.message,
    response: error.response,
    responseCode: error.responseCode,
  });
}
