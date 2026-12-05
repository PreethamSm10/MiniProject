import { logger } from "../lib/logger.js";
import { config } from "../config.js";

export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  if (!config.smtpUrl) {
    logger.info({ to: input.to, subject: input.subject }, "email.dev_log");
    return;
  }
  // Optional SMTP wiring — keep noop-safe without credentials
  logger.info({ to: input.to, subject: input.subject }, "email.smtp_skipped_no_transport");
}