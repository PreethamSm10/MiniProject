import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyRazorpaySignature, handleRazorpayWebhook } from "../services/webhooks.js";
import { config } from "../config.js";
import { prisma } from "../db.js";
import { createUser } from "../test/helpers.js";

function sign(body: string) {
  const secret = config.razorpayWebhookSecret || "fake_webhook_secret";
  return createHmac("sha256", secret).update(body).digest("hex");
}

describe("webhook signature", () => {
  it("accepts valid signature", () => {
    const raw = Buffer.from('{"id":"evt_1"}');
    expect(verifyRazorpaySignature(raw, sign(raw.toString()))).toBe(true);
  });

  it("rejects invalid signature", () => {
    const raw = Buffer.from('{"id":"evt_2"}');
    expect(verifyRazorpaySignature(raw, "deadbeef")).toBe(false);
  });

  it("rejects missing signature", () => {
    const raw = Buffer.from('{"id":"evt_3"}');
    expect(verifyRazorpaySignature(raw, undefined)).toBe(false);
  });

  it("rejects events without a stable event id", async () => {
    const body = JSON.stringify({ event: "payment_link.paid" });
    const raw = Buffer.from(body);
    await expect(handleRazorpayWebhook(raw, sign(body))).rejects.toMatchObject({
      status: 400,
    });
  });

  it("replays return 200 and do nothing", async () => {
    const client = await createUser({ email: "c1@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "f1@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const project = await prisma.project.create({
      data: {
        title: "P",
        status: "PENDING_FUNDING",
        totalAmountPaise: 10000n,
        clientId: client.id,
        freelancerId: freelancer.id,
        milestones: {
          create: [{ title: "M1", amountPaise: 10000n, orderIndex: 0, status: "PENDING" }],
        },
      },
    });

    const body = JSON.stringify({
      id: "evt_replay_1",
      event: "payment_link.paid",
      payload: {
        payment_link: { entity: { id: "plink_1", reference_id: project.id, status: "paid" } },
        payment: { entity: { id: "pay_1" } },
      },
    });
    const raw = Buffer.from(body);
    const sig = sign(body);

    const first = await handleRazorpayWebhook(raw, sig);
    expect(first.duplicate).toBe(false);
    const funded = await prisma.project.findUnique({ where: { id: project.id } });
    expect(funded?.status).toBe("FUNDED");

    const second = await handleRazorpayWebhook(raw, sig);
    expect(second.duplicate).toBe(true);
    const ledgerCount = await prisma.ledgerEntry.count({
      where: { projectId: project.id, type: "FUND_RECEIVED" },
    });
    expect(ledgerCount).toBe(1);
  });
});