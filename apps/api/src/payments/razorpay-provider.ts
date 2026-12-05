import Razorpay from "razorpay";
import type {
  CreatePaymentLinkInput,
  PaymentLinkResult,
  PaymentProvider,
  PayoutInput,
  PayoutResult,
  RefundInput,
  RefundResult,
} from "./types.js";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";

export class RazorpayProvider implements PaymentProvider {
  readonly name = "razorpay";
  private client: Razorpay;

  constructor(keyId = config.razorpayKeyId, keySecret = config.razorpayKeySecret) {
    this.client = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }

  async createPaymentLink(input: CreatePaymentLinkInput): Promise<PaymentLinkResult> {
    const link = await this.client.paymentLink.create({
      amount: input.amountPaise,
      currency: input.currency ?? "INR",
      description: input.description,
      reference_id: input.referenceId.slice(0, 40),
      callback_url: input.callbackUrl,
      callback_method: "get",
      customer: {
        name: input.customer.name,
        email: input.customer.email,
      },
      notes: input.notes,
    });
    return {
      id: String(link.id),
      shortUrl: String(link.short_url),
      amountPaise: Number(link.amount),
    };
  }

  async createPayout(input: PayoutInput): Promise<PayoutResult> {
    if (!config.payoutsEnabled) {
      throw new Error("PAYOUTS_ENABLED is false");
    }
    // RazorpayX payouts require a contact + fund account; keep interface stable.
    // Production wiring should create/reuse fund accounts; here we call payouts API shape.
    logger.info({ ref: input.referenceId }, "Initiating Razorpay payout");
    const payout = await (this.client as unknown as {
      payouts: {
        create: (body: Record<string, unknown>, extras?: { headers?: Record<string, string> }) => Promise<{
          id: string;
          status: string;
        }>;
      };
    }).payouts.create(
      {
        account_number: process.env.RAZORPAY_ACCOUNT_NUMBER,
        amount: input.amountPaise,
        currency: input.currency ?? "INR",
        mode: "NEFT",
        purpose: "payout",
        fund_account: {
          account_type: "bank_account",
          bank_account: {
            name: input.accountHolderName,
            ifsc: input.ifsc,
            account_number: input.accountNumber,
          },
          contact: {
            name: input.accountHolderName,
            type: "vendor",
            reference_id: input.referenceId.slice(0, 40),
          },
        },
        queue: "1",
        notes: input.notes,
      },
      { headers: { "X-Payout-Idempotency": input.idempotencyKey } },
    );
    const status =
      payout.status === "processed"
        ? "processed"
        : payout.status === "failed"
          ? "failed"
          : "processing";
    return { id: payout.id, status, providerRef: payout.id };
  }

  async createRefund(input: RefundInput): Promise<RefundResult> {
    const refund = await this.client.payments.refund(input.paymentId, {
      amount: input.amountPaise,
      notes: input.notes,
      // idempotency via receipt-like note; Razorpay refunds support receipt
      receipt: input.idempotencyKey.slice(0, 40),
    });
    return {
      id: String(refund.id),
      status: refund.status === "processed" ? "processed" : "pending",
      providerRef: String(refund.id),
    };
  }
}