import { randomUUID } from "node:crypto";
import type {
  CreatePaymentLinkInput,
  PaymentLinkResult,
  PaymentProvider,
  PayoutInput,
  PayoutResult,
  RefundInput,
  RefundResult,
} from "./types.js";

type StoredLink = CreatePaymentLinkInput & { id: string; shortUrl: string; paid?: boolean; paymentId?: string };

export class FakeProvider implements PaymentProvider {
  readonly name = "fake";
  readonly links = new Map<string, StoredLink>();
  readonly payouts = new Map<string, PayoutResult>();
  readonly refunds = new Map<string, RefundResult>();
  payoutCalls = 0;

  async createPaymentLink(input: CreatePaymentLinkInput): Promise<PaymentLinkResult> {
    const id = `plink_fake_${randomUUID()}`;
    const shortUrl = `https://payments.fake.local/l/${id}`;
    this.links.set(id, { ...input, id, shortUrl });
    return { id, shortUrl, amountPaise: input.amountPaise };
  }

  async createPayout(input: PayoutInput): Promise<PayoutResult> {
    this.payoutCalls += 1;
    const existing = this.payouts.get(input.idempotencyKey);
    if (existing) return existing;
    const result: PayoutResult = {
      id: `pout_fake_${randomUUID()}`,
      status: "processed",
      providerRef: input.idempotencyKey,
    };
    this.payouts.set(input.idempotencyKey, result);
    return result;
  }

  async createRefund(input: RefundInput): Promise<RefundResult> {
    const existing = this.refunds.get(input.idempotencyKey);
    if (existing) return existing;
    const result: RefundResult = {
      id: `rfnd_fake_${randomUUID()}`,
      status: "processed",
      providerRef: input.idempotencyKey,
    };
    this.refunds.set(input.idempotencyKey, result);
    return result;
  }

  async simulatePaymentPaid(paymentLinkId: string, paymentId?: string) {
    const link = this.links.get(paymentLinkId);
    if (!link) throw new Error(`Unknown payment link ${paymentLinkId}`);
    const pid = paymentId ?? `pay_fake_${randomUUID()}`;
    link.paid = true;
    link.paymentId = pid;
    return { paymentId: pid };
  }
}