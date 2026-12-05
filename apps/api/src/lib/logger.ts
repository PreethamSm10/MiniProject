import pino from "pino";
import { config } from "../config.js";

export const logger = pino({
  level: config.nodeEnv === "test" ? "silent" : "info",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "passwordHash",
      "accountNumber",
      "accountNumberEnc",
      "RAZORPAY_KEY_SECRET",
      "RAZORPAY_WEBHOOK_SECRET",
      "JWT_SECRET",
      "BANK_ENCRYPTION_KEY",
    ],
    remove: true,
  },
});