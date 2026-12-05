import { createHmac } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { prisma } from "../db.js";
import { FakeProvider, getPaymentProvider, setPaymentProvider } from "../payments/index.js";
import { config } from "../config.js";
import { app, authedAgent, createUser, csrfHeaders } from "../test/helpers.js";
import { releaseMilestone } from "../services/release-milestone.js";
import { claimAndAutoApproveStaleMilestones, claimStaleMilestoneIds } from "../services/scheduler.js";
import { testClock } from "../test/setup.js";
import { markProjectFunded } from "../services/projects.js";
import { getStorage } from "../storage/index.js";

function sign(body: string) {
  const secret = config.razorpayWebhookSecret || "fake_webhook_secret";
  return createHmac("sha256", secret).update(body).digest("hex");
}

describe("integration flows", () => {
  it("fund → submit → approve → payout", async () => {
    const a = app();
    const client = await createUser({ email: "client-flow@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "free-flow@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const clientAgent = await authedAgent(a, client.email);
    const freeAgent = await authedAgent(a, freelancer.email);

    const created = await clientAgent
      .post("/api/projects")
      .set(await csrfHeaders(clientAgent))
      .send({
        title: "Logo",
        freelancerEmail: freelancer.email,
        totalAmountPaise: "10000",
        milestones: [{ title: "Draft", amountPaise: "10000" }],
      });
    expect(created.status).toBe(201);
    const projectId = created.body.project.id as string;

    const fund = await clientAgent
      .post(`/api/projects/${projectId}/fund`)
      .set(await csrfHeaders(clientAgent));
    expect(fund.status).toBe(200);
    const fake = getPaymentProvider() as FakeProvider;
    const paid = await fake.simulatePaymentPaid(fund.body.paymentLinkId);
    await markProjectFunded(projectId, paid.paymentId);

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { milestones: true },
    });
    expect(project?.status).toBe("FUNDED");
    const milestoneId = project!.milestones[0].id;

    const submit = await freeAgent
      .post(`/api/milestones/${milestoneId}/submit`)
      .set(await csrfHeaders(freeAgent))
      .field("link", "https://example.com/deliverable.zip");
    expect(submit.status).toBe(200);

    const approve = await clientAgent
      .post(`/api/milestones/${milestoneId}/approve`)
      .set(await csrfHeaders(clientAgent));
    expect(approve.status).toBe(200);
    expect(approve.body).toMatchObject({
      milestoneId,
      alreadyReleased: false,
      feePaise: "200",
      payoutPaise: "9800",
    });

    const m = await prisma.milestone.findUnique({ where: { id: milestoneId } });
    expect(m?.status).toBe("RELEASED");
    const fee = await prisma.ledgerEntry.findFirst({
      where: { milestoneId, type: "PLATFORM_FEE" },
    });
    expect(fee?.amountPaise).toBe(200n);
  });

  it("revision cap returns 409 on third request", async () => {
    const client = await createUser({ email: "c-rev@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "f-rev@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const project = await prisma.project.create({
      data: {
        title: "Rev",
        status: "FUNDED",
        totalAmountPaise: 5000n,
        clientId: client.id,
        freelancerId: freelancer.id,
        milestones: {
          create: {
            title: "M",
            amountPaise: 5000n,
            orderIndex: 0,
            status: "SUBMITTED",
            submittedAt: new Date(),
            deliverableUrl: "https://example.com/a",
            revisionCount: 2,
          },
        },
      },
      include: { milestones: true },
    });
    const a = app();
    const agent = await authedAgent(a, client.email);
    const res = await agent
      .post(`/api/milestones/${project.milestones[0].id}/revision`)
      .set(await csrfHeaders(agent))
      .send({ note: "again" });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("REVISION_CAP_EXCEEDED");
  });

  it("reject opens dispute", async () => {
    const client = await createUser({ email: "c-rej@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "f-rej@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const project = await prisma.project.create({
      data: {
        title: "Rej",
        status: "FUNDED",
        totalAmountPaise: 5000n,
        clientId: client.id,
        freelancerId: freelancer.id,
        milestones: {
          create: {
            title: "M",
            amountPaise: 5000n,
            orderIndex: 0,
            status: "SUBMITTED",
            submittedAt: new Date(),
            deliverableUrl: "https://example.com/a",
          },
        },
      },
      include: { milestones: true },
    });
    const a = app();
    const agent = await authedAgent(a, client.email);
    const res = await agent
      .post(`/api/milestones/${project.milestones[0].id}/reject`)
      .set(await csrfHeaders(agent));
    expect(res.status).toBe(200);
    const updated = await prisma.project.findUnique({ where: { id: project.id } });
    expect(updated?.status).toBe("DISPUTED");
    const m = await prisma.milestone.findUnique({ where: { id: project.milestones[0].id } });
    expect(m?.status).toBe("DISPUTED");
  });

  it("mutual termination with matching split", async () => {
    const fake = new FakeProvider();
    setPaymentProvider(fake);
    const client = await createUser({ email: "c-term@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "f-term@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const project = await prisma.project.create({
      data: {
        title: "Term",
        status: "FUNDED",
        totalAmountPaise: 10000n,
        clientId: client.id,
        freelancerId: freelancer.id,
        providerPaymentId: "pay_term",
        milestones: {
          create: {
            title: "M",
            amountPaise: 10000n,
            orderIndex: 0,
            status: "FUNDED",
          },
        },
      },
    });
    const a = app();
    const clientAgent = await authedAgent(a, client.email);
    const freeAgent = await authedAgent(a, freelancer.email);

    const propose = await clientAgent
      .post(`/api/projects/${project.id}/terminate/propose`)
      .set(await csrfHeaders(clientAgent))
      .send({ freelancerAmountPaise: "3000" });
    expect(propose.status).toBe(200);

    const confirm = await freeAgent
      .post(`/api/projects/${project.id}/terminate/confirm`)
      .set(await csrfHeaders(freeAgent))
      .send({ freelancerAmountPaise: "3000" });
    expect(confirm.status).toBe(200);
    const updated = await prisma.project.findUnique({ where: { id: project.id } });
    expect(updated?.status).toBe("TERMINATED");
    const refund = await prisma.ledgerEntry.findFirst({
      where: { projectId: project.id, type: "REFUND_SUCCEEDED" },
    });
    expect(refund?.amountPaise).toBe(7000n);
  });

  it("auto-approve with fake clock", async () => {
    const fake = new FakeProvider();
    setPaymentProvider(fake);
    (config as { autoApproveAfterSeconds: number }).autoApproveAfterSeconds = 5;
    const client = await createUser({ email: "c-auto@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "f-auto@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const project = await prisma.project.create({
      data: {
        title: "Auto",
        status: "FUNDED",
        totalAmountPaise: 10000n,
        clientId: client.id,
        freelancerId: freelancer.id,
        milestones: {
          create: {
            title: "M",
            amountPaise: 10000n,
            orderIndex: 0,
            status: "SUBMITTED",
            submittedAt: testClock.now(),
            deliverableUrl: "https://example.com/a",
          },
        },
      },
      include: { milestones: true },
    });

    testClock.advance(6_000);
    const results = await claimAndAutoApproveStaleMilestones();
    expect(results.some((r) => r.ok)).toBe(true);
    const m = await prisma.milestone.findUnique({ where: { id: project.milestones[0].id } });
    expect(m?.status).toBe("RELEASED");
  });

  it("two scheduler runs release one milestone once", async () => {
    const fake = new FakeProvider();
    setPaymentProvider(fake);
    (config as { autoApproveAfterSeconds: number }).autoApproveAfterSeconds = 1;
    const client = await createUser({ email: "c-conc@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "f-conc@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const project = await prisma.project.create({
      data: {
        title: "Conc",
        status: "FUNDED",
        totalAmountPaise: 10000n,
        clientId: client.id,
        freelancerId: freelancer.id,
        milestones: {
          create: {
            title: "M",
            amountPaise: 10000n,
            orderIndex: 0,
            status: "SUBMITTED",
            submittedAt: new Date(testClock.now().getTime() - 10_000),
            deliverableUrl: "https://example.com/a",
          },
        },
      },
      include: { milestones: true },
    });
    const id = project.milestones[0].id;

    const results = await Promise.allSettled([
      releaseMilestone(id, { auto: true }),
      releaseMilestone(id, { auto: true }),
    ]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    expect(fulfilled.length).toBeGreaterThanOrEqual(1);
    const paidOnce = fulfilled.filter(
      (r) => r.status === "fulfilled" && r.value.alreadyReleased === false,
    );
    expect(paidOnce.length).toBe(1);
    expect(fake.payoutCalls).toBe(1);
    await claimStaleMilestoneIds();
  });
});

describe("authorization", () => {
  it("non-party gets 404; freelancer cannot approve; other client cannot approve", async () => {
    const owner = await createUser({ email: "owner@test.dev", role: "CLIENT" });
    const otherClient = await createUser({ email: "otherc@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "free-auth@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const stranger = await createUser({ email: "stranger@test.dev", role: "CLIENT" });
    const project = await prisma.project.create({
      data: {
        title: "Authz",
        status: "FUNDED",
        totalAmountPaise: 10000n,
        clientId: owner.id,
        freelancerId: freelancer.id,
        milestones: {
          create: {
            title: "M",
            amountPaise: 10000n,
            orderIndex: 0,
            status: "SUBMITTED",
            submittedAt: new Date(),
            deliverableUrl: "https://example.com/a",
          },
        },
      },
      include: { milestones: true },
    });
    const milestoneId = project.milestones[0].id;
    const a = app();

    const strangerAgent = await authedAgent(a, stranger.email);
    const get = await strangerAgent.get(`/api/projects/${project.id}`);
    expect(get.status).toBe(404);

    const freeAgent = await authedAgent(a, freelancer.email);
    const freeApprove = await freeAgent
      .post(`/api/milestones/${milestoneId}/approve`)
      .set(await csrfHeaders(freeAgent));
    expect(freeApprove.status).toBe(404);

    const otherAgent = await authedAgent(a, otherClient.email);
    const otherApprove = await otherAgent
      .post(`/api/milestones/${milestoneId}/approve`)
      .set(await csrfHeaders(otherAgent));
    expect(otherApprove.status).toBe(404);

    void otherClient;
  });

  it("only project parties can read uploaded deliverables", async () => {
    const client = await createUser({ email: "upload-owner@test.dev", role: "CLIENT" });
    const freelancer = await createUser({
      email: "upload-freelancer@test.dev",
      role: "FREELANCER",
      withBank: true,
    });
    const stranger = await createUser({ email: "upload-stranger@test.dev", role: "CLIENT" });
    const stored = await getStorage().save({
      buffer: Buffer.from("private project deliverable"),
      contentType: "text/plain",
      originalName: "deliverable.txt",
    });
    const filePath = path.resolve(config.uploadDir, stored.key);

    try {
      await prisma.project.create({
        data: {
          title: "Private file",
          status: "FUNDED",
          totalAmountPaise: 1000n,
          clientId: client.id,
          freelancerId: freelancer.id,
          milestones: {
            create: {
              title: "Draft",
              amountPaise: 1000n,
              orderIndex: 0,
              status: "SUBMITTED",
              deliverableKey: stored.key,
              deliverableUrl: stored.url,
            },
          },
        },
      });

      const a = app();
      const request = (await import("supertest")).default;
      const unauthenticated = await request(a).get(stored.url);
      expect(unauthenticated.status).toBe(401);
      const outsider = await authedAgent(a, stranger.email);
      const denied = await outsider.get(stored.url);
      expect(denied.status).toBe(404);

      const owner = await authedAgent(a, client.email);
      const allowed = await owner.get(stored.url);
      expect(allowed.status).toBe(200);
      expect(allowed.text).toBe("private project deliverable");
      expect(allowed.headers["cache-control"]).toContain("no-store");
    } finally {
      await unlink(filePath);
    }
  });
});

describe("webhook http", () => {
  it("rejects bad signature with 400", async () => {
    const a = app();
    const res = await requestWebhook(a, '{"id":"x"}', "nope");
    expect(res.status).toBe(400);
  });
});

async function requestWebhook(a: ReturnType<typeof app>, body: string, sig: string) {
  const request = (await import("supertest")).default;
  return request(a)
    .post("/api/webhooks/razorpay")
    .set("Content-Type", "application/json")
    .set("x-razorpay-signature", sig)
    .send(body);
}

void sign;