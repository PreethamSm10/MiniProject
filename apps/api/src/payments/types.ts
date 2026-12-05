export type CreatePaymentLinkInput = {
  amountPaise: number;
  currency?: string;
  description: string;
  customer: { name: string; email: string };
  referenceId: string;
  callbackUrl: string;
  notes?: Record<string, string>;
};

export type PaymentLinkResult = {
  id: string;
  shortUrl: string;
  amountPaise: number;
};

export type PayoutInput = {
  amountPaise: number;
  currency?: string;
  accountNumber: string;
  ifsc: string;
  accountHolderName: string;
  idempotencyKey: string;
  referenceId: string;
  notes?: Record<string, string>;
};

export type PayoutResult = {
  id: string;
  status: "processing" | "processed" | "failed";
  providerRef: string;
};

export type RefundInput = {
  paymentId: string;
  amountPaise: number;
  idempotencyKey: string;
  notes?: Record<string, string>;
};

export type RefundResult = {
  id: string;
  status: "processed" | "pending" | "failed";
  providerRef: string;
};

export interface PaymentProvider {
  readonly name: string;
  createPaymentLink(input: CreatePaymentLinkInput): Promise<PaymentLinkResult>;
  createPayout(input: PayoutInput): Promise<PayoutResult>;
  createRefund(input: RefundInput): Promise<RefundResult>;
  /** Simulate payment capture for FakeProvider / tests */
  simulatePaymentPaid?(paymentLinkId: string, paymentId?: string): Promise<{ paymentId: string }>;
}