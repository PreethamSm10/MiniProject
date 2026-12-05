import {
  assertTransition,
  computeFreelancerPayoutPaise,
  TransitionError,
} from "@paypact/shared";
import type { MilestoneStatus, Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { config } from "../config.js";
import { conflict, notFound } from "../lib/errors.js";
import { decryptSecret } from "../lib/crypto.js";
import { getPaymentProvider } from "../payments/index.js";
import { logger } from "../lib/logger.js";
import { getClock } from "../lib/clock.js";

type Tx = Prisma.TransactionClient;

async function ensureIdempotencyKey(tx: Tx, key: string, projectId: string) {
  const existing = await tx.idempotencyKey.findUnique({ where: { key } });
  if (existing) return existing;
  return tx.idempotencyKey.create({
    data: { key, projectId },
  });
}

/**
 * Shared release path for manual approve and auto-approve scheduler.
 * Conditional updates + idempotent payout.
 */
export async function releaseMilestone(
  milestoneId: string,
  opts: { actorId?: string | null; auto?: boolean } = {},
) {
  const provider = getPaymentProvider();

  return prisma.$transaction(async (tx) => {
    const now = getClock().now();
    const milestone = await tx.milestone.findUnique({
      where: { id: milestoneId },
      include: {
        project: {
          include: {
            freelancer: { include: { bankDetails: true } },
          },
        },
      },
    });
    if (!milestone) throw notFound("Milestone not found");

    const project = milestone.project;
    if (project.status === "TERMINATED" || project.status === "DISPUTED") {
      throw conflict("Project accepts no further milestone actions");
    }

    let status = milestone.status as MilestoneStatus;

    // Move SUBMITTED → APPROVED / AUTO_APPROVED first when needed
    if (status === "SUBMITTED") {
      const action = opts.auto ? "AUTO_APPROVE" : "APPROVE";
      let next: MilestoneStatus;
      try {
        next = assertTransition(status, action, {
          submittedAt: milestone.submittedAt,
          autoApproveAfterSeconds: config.autoApproveAfterSeconds,
          now,
        });
      } catch (e) {
        if (e instanceof TransitionError) {
          throw conflict(e.message, e.code);
        }
        throw e;
      }

      const updated = await tx.milestone.updateMany({
        where: { id: milestoneId, status: "SUBMITTED" },
        data: {
          status: next,
          approvedAt: now,
        },
      });
      if (updated.count === 0) throw conflict("Milestone status conflict");

      await tx.projectEvent.create({
        data: {
          projectId: project.id,
          actorId: opts.actorId ?? null,
          type: opts.auto ? "MILESTONE_AUTO_APPROVED" : "MILESTONE_APPROVED",
          message: opts.auto
            ? `Milestone "${milestone.title}" auto-approved`
            : `Milestone "${milestone.title}" approved`,
        },
      });
      status = next;
    }

    if (status !== "APPROVED" && status !== "AUTO_APPROVED") {
      if (status === "RELEASED") {
        return { milestoneId, alreadyReleased: true };
      }
      throw conflict(`Cannot release from status ${status}`);
    }

    const payoutKey = `payout:${milestoneId}:v1`;
    await ensureIdempotencyKey(tx, payoutKey, project.id);

    const alreadyReleased = await tx.ledgerEntry.findFirst({
      where: { milestoneId, type: "PAYOUT_SUCCEEDED" },
    });
    if (alreadyReleased) {
      return { milestoneId, alreadyReleased: true };
    }

    const { feePaise, payoutPaise } = computeFreelancerPayoutPaise(milestone.amountPaise);

    await tx.ledgerEntry.create({
      data: {
        projectId: project.id,
        milestoneId,
        type: "PAYOUT_INITIATED",
        amountPaise: payoutPaise,
        idempotencyKey: payoutKey,
      },
    });

    const bank = project.freelancer.bankDetails;
    if (!bank) {
      await tx.ledgerEntry.create({
        data: {
          projectId: project.id,
          milestoneId,
          type: "PAYOUT_FAILED",
          amountPaise: payoutPaise,
          idempotencyKey: payoutKey,
          meta: { reason: "missing_bank_details" },
        },
      });
      throw conflict("Freelancer bank details required before payout", "BANK_REQUIRED");
    }

    let payoutRef: string | null = null;
    if (config.payoutsEnabled) {
      try {
        const accountNumber = decryptSecret(bank.accountNumberEnc);
        const payout = await provider.createPayout({
          amountPaise: Number(payoutPaise),
          accountNumber,
          ifsc: bank.ifsc,
          accountHolderName: bank.accountHolderName,
          idempotencyKey: payoutKey,
          referenceId: milestoneId,
          notes: { milestoneId, projectId: project.id },
        });
        payoutRef = payout.providerRef;
        if (payout.status === "failed") {
          await tx.ledgerEntry.create({
            data: {
              projectId: project.id,
              milestoneId,
              type: "PAYOUT_FAILED",
              amountPaise: payoutPaise,
              providerRef: payoutRef,
              idempotencyKey: payoutKey,
            },
          });
          throw conflict("Payout failed");
        }
      } catch (err) {
        logger.error({ milestoneId }, "payout_failed");
        throw err;
      }
    } else {
      // Record logical release without calling provider when flag is off
      payoutRef = `simulated:${payoutKey}`;
    }

    const released = await tx.milestone.updateMany({
      where: {
        id: milestoneId,
        status: { in: ["APPROVED", "AUTO_APPROVED"] },
      },
      data: {
        status: "RELEASED",
        releasedAt: now,
      },
    });
    if (released.count === 0) throw conflict("Milestone release conflict");

    await tx.ledgerEntry.create({
      data: {
        projectId: project.id,
        milestoneId,
        type: "MILESTONE_RELEASED",
        amountPaise: milestone.amountPaise,
        providerRef: payoutRef,
        idempotencyKey: payoutKey,
      },
    });
    await tx.ledgerEntry.create({
      data: {
        projectId: project.id,
        milestoneId,
        type: "PLATFORM_FEE",
        amountPaise: feePaise,
        idempotencyKey: `${payoutKey}:fee`,
      },
    });
    await tx.ledgerEntry.create({
      data: {
        projectId: project.id,
        milestoneId,
        type: "PAYOUT_SUCCEEDED",
        amountPaise: payoutPaise,
        providerRef: payoutRef,
        idempotencyKey: payoutKey,
      },
    });

    await tx.projectEvent.create({
      data: {
        projectId: project.id,
        actorId: opts.actorId ?? null,
        type: "MILESTONE_RELEASED",
        message: `Milestone "${milestone.title}" released to freelancer`,
        meta: { feePaise: feePaise.toString(), payoutPaise: payoutPaise.toString() },
      },
    });

    const remaining = await tx.milestone.count({
      where: {
        projectId: project.id,
        status: { notIn: ["RELEASED", "DISPUTED"] },
      },
    });
    if (remaining === 0) {
      await tx.project.updateMany({
        where: { id: project.id, status: "FUNDED" },
        data: { status: "COMPLETED" },
      });
    }

    return {
      milestoneId,
      alreadyReleased: false,
      feePaise,
      payoutPaise,
      payoutsEnabled: config.payoutsEnabled,
    };
  });
}