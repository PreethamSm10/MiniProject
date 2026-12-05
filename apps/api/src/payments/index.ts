import { config } from "../config.js";
import { FakeProvider } from "./fake-provider.js";
import { RazorpayProvider } from "./razorpay-provider.js";
import type { PaymentProvider } from "./types.js";
import { logger } from "../lib/logger.js";

let provider: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (provider) return provider;
  if (config.useFakePayments) {
    logger.warn("Razorpay keys missing or FORCE_FAKE_PAYMENTS set — using FakeProvider");
    provider = new FakeProvider();
  } else {
    provider = new RazorpayProvider();
  }
  return provider;
}

export function setPaymentProvider(next: PaymentProvider): void {
  provider = next;
}

export function resetPaymentProvider(): void {
  provider = null;
}

export * from "./types.js";
export { FakeProvider } from "./fake-provider.js";
export { RazorpayProvider } from "./razorpay-provider.js";