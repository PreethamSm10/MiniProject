import { createHmac } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db.js";
import { config } from "../config.js";
import { badRequest } from "../lib/errors.js";
import { safeTimingEqual } from "../lib/crypto.js";
import { markProjectFunded } from "./projects.js";
import { logger } from "../lib/logger.js";

const webhookPayloadSchema = z.object({
  event: z.string().max(100).optional(),
  id: z.string().min(1).max(255).optional(),
  payload: z
    .object({
      payment_link: z
        .object({
          entity: z
            .object({
              id: z.string().optional(),
              reference_id: z.string().optional(),
              status: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
      payment: z
        .object({
          entity: z.object({ id: z.string().optional() }).optional(),
        })
        .optional(),
    })
    .optional(),
});

export function verifyRazorpaySignature(rawBody: Buffer, signature: string | undefined): boolean {
  if (!signature) return false;
  const secret =
    config.razorpayWebhookSecret ||
    (config.nodeEnv === "production" ? "" : "fake_webhook_secret");
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeTimingEqual(expected, signature);
}

export async function handleRazorpayWebhook(rawBody: Buffer, signature: string | undefined) {
  if (!verifyRazorpaySignature(rawBody, signature)) {
    throw badRequest("Invalid webhook signature", "INVALID_SIGNATURE");
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw badRequest("Malformed webhook payload");
  }
  const parsed = webhookPayloadSchema.safeParse(decoded);
  if (!parsed.success) throw badRequest("Invalid webhook payload");
  const payload = parsed.data;

  const eventId = payload.id ?? "";
  if (!eventId) throw badRequest("Missing event id");

  try {
    await prisma.processedEvent.create({
      data: { provider: "razorpay", eventId },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { duplicate: true };
    }
    throw error;
  }

  const event = payload.event ?? "";
  if (
    event === "payment_link.paid" ||
    event === "payment.captured" ||
    event.endsWith(".paid")
  ) {
    const link = payload.payload?.payment_link?.entity;
    const paymentId = payload.payload?.payment?.entity?.id ?? `pay_${eventId}`;
    const projectId = link?.reference_id;
    if (projectId) {
      await markProjectFunded(projectId, paymentId);
    } else {
      logger.warn("webhook_missing_project_ref");
    }
  }

  return { duplicate: false };
}