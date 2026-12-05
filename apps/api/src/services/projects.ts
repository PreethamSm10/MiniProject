import {
  assertTransition,
  createProjectSchema,
  TransitionError,
  type CreateProjectInput,
} from "@paypact/shared";
import type { User } from "@prisma/client";
import { prisma } from "../db.js";
import { badRequest, conflict, forbidden, notFound } from "../lib/errors.js";
import { getPaymentProvider } from "../payments/index.js";
import { config } from "../config.js";
import { releaseMilestone } from "./release-milestone.js";
import { getStorage } from "../storage/index.js";
import { getClock } from "../lib/clock.js";

function serializeProject<T extends { totalAmountPaise: bigint; milestones?: { amountPaise: bigint }[] }>(
  p: T,
) {
  return {
    ...p,
    totalAmountPaise: p.totalAmountPaise.toString(),
    milestones: p.milestones?.map((m) => ({
      ...m,
      amountPaise: m.amountPaise.toString(),
    })),
  };
}

/** Non-parties get 404 to avoid ID probing. */
export async function getProjectForUser(projectId: string, user: User) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      milestones: { orderBy: { orderIndex: "asc" } },
      client: { select: { id: true, name: true, email: true, role: true } },
      freelancer: { select: { id: true, name: true, email: true, role: true } },
    },
  });
  if (!project) throw notFound();
  if (project.clientId !== user.id && project.freelancerId !== user.id) {
    throw notFound();
  }
  return serializeProject(project);
}

export async function listProjectsForUser(user: User) {
  const projects = await prisma.project.findMany({
    where:
      user.role === "CLIENT"
        ? { clientId: user.id }
        : { freelancerId: user.id },
    include: {
      milestones: { orderBy: { orderIndex: "asc" } },
      client: { select: { id: true, name: true, email: true } },
      freelancer: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return projects.map(serializeProject);
}

export async function createProject(user: User, raw: CreateProjectInput) {
  if (user.role !== "CLIENT") throw forbidden("Only clients can create projects");
  const data = createProjectSchema.parse(raw);
  const freelancer = await prisma.user.findUnique({ where: { email: data.freelancerEmail } });
  if (!freelancer || freelancer.role !== "FREELANCER") {
    throw badRequest("Freelancer not found", "FREELANCER_NOT_FOUND");
  }

  const project = await prisma.project.create({
    data: {
      title: data.title,
      description: data.description,
      status: "DRAFT",
      totalAmountPaise: BigInt(data.totalAmountPaise),
      clientId: user.id,
      freelancerId: freelancer.id,
      milestones: {
        create: data.milestones.map((m, index) => ({
          title: m.title,
          description: m.description,
          amountPaise: BigInt(m.amountPaise),
          orderIndex: index,
          dueAt: m.dueAt ? new Date(m.dueAt) : null,
          status: "PENDING",
        })),
      },
      events: {
        create: {
          actorId: user.id,
          type: "PROJECT_CREATED",
          message: `Project "${data.title}" created`,
        },
      },
    },
    include: { milestones: true },
  });
  return serializeProject(project);
}

export async function fundProject(projectId: string, user: User) {
  if (user.role !== "CLIENT") throw forbidden();
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { client: true },
  });
  if (!project || project.clientId !== user.id) throw notFound();
  if (project.status !== "DRAFT" && project.status !== "PENDING_FUNDING") {
    throw conflict("Project cannot be funded in current status");
  }

  const provider = getPaymentProvider();
  const link = await provider.createPaymentLink({
    amountPaise: Number(project.totalAmountPaise),
    description: `Fund project: ${project.title}`,
    customer: { name: project.client.name, email: project.client.email },
    referenceId: project.id,
    callbackUrl: `${config.appUrl}/projects/${project.id}`,
    notes: { projectId: project.id },
  });

  const updated = await prisma.project.updateMany({
    where: { id: projectId, status: { in: ["DRAFT", "PENDING_FUNDING"] } },
    data: {
      status: "PENDING_FUNDING",
      paymentLinkId: link.id,
      paymentLinkUrl: link.shortUrl,
    },
  });
  if (updated.count === 0) throw conflict("Funding conflict");

  await prisma.projectEvent.create({
    data: {
      projectId,
      actorId: user.id,
      type: "FUNDING_LINK_CREATED",
      message: "Payment link created for project funding",
      meta: { paymentLinkId: link.id },
    },
  });

  return { paymentLinkId: link.id, url: link.shortUrl };
}

export async function markProjectFunded(projectId: string, providerPaymentId: string) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({
      where: { id: projectId },
      include: { milestones: true },
    });
    if (!project) return { ok: false as const, reason: "missing" };
    if (project.status === "FUNDED") return { ok: true as const, duplicate: true };

    const updated = await tx.project.updateMany({
      where: { id: projectId, status: { in: ["DRAFT", "PENDING_FUNDING"] } },
      data: {
        status: "FUNDED",
        providerPaymentId,
      },
    });
    if (updated.count === 0) return { ok: false as const, reason: "conflict" };

    for (const m of project.milestones) {
      try {
        assertTransition(m.status, "FUND");
      } catch (e) {
        if (e instanceof TransitionError) continue;
        throw e;
      }
      await tx.milestone.updateMany({
        where: { id: m.id, status: "PENDING" },
        data: { status: "FUNDED" },
      });
    }

    await tx.ledgerEntry.create({
      data: {
        projectId,
        type: "FUND_RECEIVED",
        amountPaise: project.totalAmountPaise,
        providerRef: providerPaymentId,
      },
    });
    await tx.projectEvent.create({
      data: {
        projectId,
        type: "PROJECT_FUNDED",
        message: "Project funded before work starts",
        meta: { providerPaymentId },
      },
    });
    return { ok: true as const, duplicate: false };
  });
}

export async function submitMilestone(
  milestoneId: string,
  user: User,
  input: { link?: string; note?: string; file?: Express.Multer.File },
) {
  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: { project: true },
  });
  if (!milestone) throw notFound();
  if (milestone.project.freelancerId !== user.id) throw notFound();
  if (milestone.project.status !== "FUNDED") {
    throw conflict("Project is not accepting submissions");
  }

  let deliverableUrl = input.link;
  let deliverableKey: string | undefined;
  if (input.file) {
    const stored = await getStorage().save({
      buffer: input.file.buffer,
      contentType: input.file.mimetype,
      originalName: input.file.originalname,
    });
    deliverableUrl = stored.url;
    deliverableKey = stored.key;
  }
  const hasDeliverable = Boolean(deliverableUrl);
  const from = milestone.status;
  const action = from === "REVISION_REQUESTED" ? "RESUBMIT" : "SUBMIT";
  try {
    assertTransition(from, action, { hasDeliverable });
  } catch (e) {
    if (e instanceof TransitionError) throw conflict(e.message, e.code);
    throw e;
  }

  const updated = await prisma.milestone.updateMany({
    where: { id: milestoneId, status: from },
    data: {
      status: "SUBMITTED",
      deliverableUrl,
      deliverableKey,
      submitNote: input.note,
      submittedAt: getClock().now(),
    },
  });
  if (updated.count === 0) throw conflict("Submit conflict");

  await prisma.projectEvent.create({
    data: {
      projectId: milestone.projectId,
      actorId: user.id,
      type: "MILESTONE_SUBMITTED",
      message: `Deliverable submitted for "${milestone.title}"`,
    },
  });

  return getProjectForUser(milestone.projectId, user);
}

export async function requestRevision(
  milestoneId: string,
  user: User,
  note: string,
) {
  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: { project: true },
  });
  if (!milestone) throw notFound();
  if (milestone.project.clientId !== user.id) throw notFound();

  try {
    assertTransition("SUBMITTED", "REQUEST_REVISION", {
      revisionCount: milestone.revisionCount,
    });
  } catch (e) {
    if (e instanceof TransitionError) {
      throw conflict(e.message, e.code);
    }
    throw e;
  }

  const updated = await prisma.milestone.updateMany({
    where: { id: milestoneId, status: "SUBMITTED" },
    data: {
      status: "REVISION_REQUESTED",
      revisionCount: { increment: 1 },
      revisionNote: note,
    },
  });
  if (updated.count === 0) throw conflict("Revision conflict");

  await prisma.projectEvent.create({
    data: {
      projectId: milestone.projectId,
      actorId: user.id,
      type: "MILESTONE_REVISION_REQUESTED",
      message: `Revision requested for "${milestone.title}"`,
      meta: { note },
    },
  });

  return getProjectForUser(milestone.projectId, user);
}

export async function rejectMilestone(milestoneId: string, user: User) {
  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: { project: true },
  });
  if (!milestone) throw notFound();
  if (milestone.project.clientId !== user.id) throw notFound();

  try {
    assertTransition("SUBMITTED", "REJECT");
  } catch (e) {
    if (e instanceof TransitionError) throw conflict(e.message, e.code);
    throw e;
  }

  await prisma.$transaction(async (tx) => {
    const m = await tx.milestone.updateMany({
      where: { id: milestoneId, status: "SUBMITTED" },
      data: { status: "DISPUTED" },
    });
    if (m.count === 0) throw conflict("Reject conflict");

    await tx.project.updateMany({
      where: { id: milestone.projectId, status: "FUNDED" },
      data: { status: "DISPUTED" },
    });

    await tx.ledgerEntry.create({
      data: {
        projectId: milestone.projectId,
        milestoneId,
        type: "DISPUTE_OPENED",
        amountPaise: milestone.amountPaise,
      },
    });
    await tx.projectEvent.create({
      data: {
        projectId: milestone.projectId,
        actorId: user.id,
        type: "DISPUTE_OPENED",
        message: `Milestone "${milestone.title}" rejected — dispute opened`,
      },
    });
  });

  return getProjectForUser(milestone.projectId, user);
}

export async function approveMilestone(milestoneId: string, user: User) {
  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: { project: true },
  });
  if (!milestone) throw notFound();
  if (milestone.project.clientId !== user.id) throw notFound();
  if (user.role !== "CLIENT") throw notFound();

  return releaseMilestone(milestoneId, { actorId: user.id, auto: false });
}

export async function proposeTermination(
  projectId: string,
  user: User,
  freelancerAmountPaise: bigint,
  note?: string,
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { milestones: true },
  });
  if (!project) throw notFound();
  if (project.clientId !== user.id && project.freelancerId !== user.id) throw notFound();
  if (project.status !== "FUNDED") throw conflict("Only funded projects can be terminated");

  const remaining = project.milestones
    .filter((m) => m.status !== "RELEASED")
    .reduce((acc, m) => acc + m.amountPaise, 0n);
  if (freelancerAmountPaise > remaining) {
    throw badRequest("Freelancer amount exceeds remaining funded amount");
  }

  await prisma.project.update({
    where: { id: projectId },
    data: {
      terminationProposal: {
        proposedBy: user.id,
        freelancerAmountPaise: freelancerAmountPaise.toString(),
        note: note ?? null,
      },
    },
  });
  await prisma.projectEvent.create({
    data: {
      projectId,
      actorId: user.id,
      type: "TERMINATION_PROPOSED",
      message: "Mutual termination proposed",
      meta: { freelancerAmountPaise: freelancerAmountPaise.toString() },
    },
  });
  return getProjectForUser(projectId, user);
}

export async function confirmTermination(
  projectId: string,
  user: User,
  freelancerAmountPaise: bigint,
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { milestones: true },
  });
  if (!project) throw notFound();
  if (project.clientId !== user.id && project.freelancerId !== user.id) throw notFound();

  const proposal = project.terminationProposal as {
    proposedBy?: string;
    freelancerAmountPaise?: string;
  } | null;
  if (!proposal?.proposedBy || proposal.freelancerAmountPaise == null) {
    throw conflict("No termination proposal");
  }
  if (proposal.proposedBy === user.id) {
    throw conflict("Other party must confirm");
  }
  if (proposal.freelancerAmountPaise !== freelancerAmountPaise.toString()) {
    throw conflict("Confirmation amount does not match proposal");
  }

  const provider = getPaymentProvider();
  const remaining = project.milestones
    .filter((m) => m.status !== "RELEASED")
    .reduce((acc, m) => acc + m.amountPaise, 0n);
  const refundPaise = remaining - freelancerAmountPaise;
  const refundKey = `refund:terminate:${projectId}:v1`;

  await prisma.$transaction(async (tx) => {
    const updated = await tx.project.updateMany({
      where: { id: projectId, status: "FUNDED" },
      data: { status: "TERMINATED" },
    });
    if (updated.count === 0) throw conflict("Termination conflict");

    await tx.idempotencyKey.create({
      data: { key: refundKey, projectId },
    }).catch(() => undefined);

    if (freelancerAmountPaise > 0n) {
      await tx.ledgerEntry.create({
        data: {
          projectId,
          type: "MILESTONE_RELEASED",
          amountPaise: freelancerAmountPaise,
          idempotencyKey: `terminate:freelancer:${projectId}:v1`,
          meta: { reason: "mutual_termination" },
        },
      });
    }

    if (refundPaise > 0n && project.providerPaymentId) {
      await tx.ledgerEntry.create({
        data: {
          projectId,
          type: "REFUND_INITIATED",
          amountPaise: refundPaise,
          idempotencyKey: refundKey,
        },
      });
      const refund = await provider.createRefund({
        paymentId: project.providerPaymentId,
        amountPaise: Number(refundPaise),
        idempotencyKey: refundKey,
      });
      await tx.ledgerEntry.create({
        data: {
          projectId,
          type: "REFUND_SUCCEEDED",
          amountPaise: refundPaise,
          providerRef: refund.providerRef,
          idempotencyKey: refundKey,
        },
      });
    }

    await tx.projectEvent.create({
      data: {
        projectId,
        actorId: user.id,
        type: "TERMINATION_CONFIRMED",
        message: "Mutual termination confirmed — remaining funds settled",
        meta: {
          freelancerAmountPaise: freelancerAmountPaise.toString(),
          refundPaise: refundPaise.toString(),
        },
      },
    });
  });

  return getProjectForUser(projectId, user);
}

export async function addDisputeEvidence(
  projectId: string,
  user: User,
  input: { note?: string; link?: string; file?: Express.Multer.File },
) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw notFound();
  if (project.clientId !== user.id && project.freelancerId !== user.id) throw notFound();
  if (project.status !== "DISPUTED") throw conflict("Evidence can be added only while a project is disputed");

  let url = input.link;
  let storageKey: string | null = null;
  if (input.file) {
    const stored = await getStorage().save({
      buffer: input.file.buffer,
      contentType: input.file.mimetype,
      originalName: input.file.originalname,
    });
    url = stored.url;
    storageKey = stored.key;
  }
  if (!url && !input.note) throw badRequest("Add a note, file, or link");

  await prisma.projectEvent.create({
    data: {
      projectId,
      actorId: user.id,
      type: "DISPUTE_OPENED",
      message: input.note?.trim() || "Evidence added to the dispute",
      meta: { kind: "evidence", url: url ?? null, storageKey },
    },
  });
  return getProjectLog(projectId, user);
}

export async function getProjectLog(projectId: string, user: User) {
  await getProjectForUser(projectId, user);
  const [ledger, events] = await Promise.all([
    prisma.ledgerEntry.findMany({
      where: { projectId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.projectEvent.findMany({
      where: { projectId },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return {
    ledger: ledger.map((e) => ({
      ...e,
      amountPaise: e.amountPaise.toString(),
    })),
    events,
  };
}