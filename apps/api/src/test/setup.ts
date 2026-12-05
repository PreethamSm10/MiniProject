import "dotenv/config";
import { beforeAll, afterAll, beforeEach } from "vitest";
import { prisma } from "../db.js";
import { FakeProvider, setPaymentProvider } from "../payments/index.js";
import { resetClock, setClock, createFakeClock } from "../lib/clock.js";
import { config } from "../config.js";

export const testClock = createFakeClock(new Date("2026-06-01T00:00:00.000Z"));

beforeAll(async () => {
  process.env.FORCE_FAKE_PAYMENTS = "true";
  process.env.PAYOUTS_ENABLED = "true";
  (config as { payoutsEnabled: boolean }).payoutsEnabled = true;
  (config as { useFakePayments: boolean }).useFakePayments = true;
  (config as { autoApproveAfterSeconds: number }).autoApproveAfterSeconds = 5;
  setClock(testClock);
  setPaymentProvider(new FakeProvider());
  await prisma.$connect();
});

beforeEach(async () => {
  setPaymentProvider(new FakeProvider());
  testClock.set(new Date("2026-06-01T00:00:00.000Z"));
  await prisma.ledgerEntry.deleteMany();
  await prisma.projectEvent.deleteMany();
  await prisma.idempotencyKey.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.bankDetails.deleteMany();
  await prisma.processedEvent.deleteMany();
  await prisma.waitlistEntry.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  resetClock();
  await prisma.$disconnect();
});