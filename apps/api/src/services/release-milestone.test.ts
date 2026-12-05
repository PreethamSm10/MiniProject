import { describe, expect, it } from "vitest";
import { prisma } from "../db.js";
import { FakeProvider, setPaymentProvider, getPaymentProvider } from "../payments/index.js";
import { releaseMilestone } from "./release-milestone.js";
import { createUser } from "../test/helpers.js";

async function seededSubmitted() {
  const client = await createUser({ email: "c-rel@test.dev", role: "CLIENT" });
  const freelancer = await createUser({
    email: "f-rel@test.dev",
    role: "FREELANCER",
    withBank: true,
  });
  const project = await prisma.project.create({
    data: {
      title: "Release test",
      status: "FUNDED",
      totalAmountPaise: 10000n,
      clientId: client.id,
      freelancerId: freelancer.id,
      providerPaymentId: "pay_x",
      milestones: {
        create: [
          {
            title: "M1",
            amountPaise: 10000n,
            orderIndex: 0,
            status: "SUBMITTED",
            submittedAt: new Date("2026-05-01T00:00:00Z"),
            deliverableUrl: "https://example.com/file",
          },
        ],
      },
    },
    include: { milestones: true },
  });
  return { project, milestone: project.milestones[0], client };
}

describe("releaseMilestone", () => {
  it("pays once when called twice (idempotent)", async () => {
    const fake = new FakeProvider();
    setPaymentProvider(fake);
    const { milestone, client } = await seededSubmitted();

    const first = await releaseMilestone(milestone.id, { actorId: client.id });
    expect(first.alreadyReleased).toBe(false);
    const second = await releaseMilestone(milestone.id, { actorId: client.id });
    expect(second.alreadyReleased).toBe(true);

    expect(fake.payoutCalls).toBe(1);
    const succeeded = await prisma.ledgerEntry.count({
      where: { milestoneId: milestone.id, type: "PAYOUT_SUCCEEDED" },
    });
    expect(succeeded).toBe(1);
    const m = await prisma.milestone.findUnique({ where: { id: milestone.id } });
    expect(m?.status).toBe("RELEASED");
  });

  it("returns 409-style conflict on conditional update race", async () => {
    const { milestone } = await seededSubmitted();
    await prisma.milestone.update({
      where: { id: milestone.id },
      data: { status: "FUNDED", submittedAt: null },
    });
    await expect(releaseMilestone(milestone.id, { auto: false })).rejects.toMatchObject({
      status: 409,
    });
    void getPaymentProvider();
  });
});