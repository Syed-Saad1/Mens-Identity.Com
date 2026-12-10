import "server-only";
import { authConfig } from "@/config/auth.config";

export function otpTemplate(code) {
  const minutes = authConfig.otpExpiresIn / 60;

  return `
    <div style="
      max-width: 480px;
      margin: auto;
      padding: 32px;
      font-family: Arial, sans-serif;
      color: #111827;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
    ">
      <h2>Product</h2>

      <h3>Verify your email address</h3>

      <p>
        Use the verification code below to verify
        your account.
      </p>

      <div style="
        background: #f3f4f6;
        padding: 20px;
        text-align: center;
        font-size: 32px;
        font-weight: bold;
        letter-spacing: 8px;
      ">
        ${code}
      </div>

      <p>This code expires in ${minutes} minutes.</p>

      <p>Do not share this code with anyone.</p>

      <p>
        If you did not request this code,
        you can ignore this email.
      </p>

      <hr />

      <small>Product — E-Commerce Store</small>
    </div>
  `;
}
