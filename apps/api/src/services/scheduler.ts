import cron from "node-cron";
import { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { config } from "../config.js";
import { getClock } from "../lib/clock.js";
import { releaseMilestone } from "./release-milestone.js";
import { logger } from "../lib/logger.js";

export async function claimStaleMilestoneIds(batchSize = 20): Promise<string[]> {
  const now = getClock().now();
  const cutoff = new Date(now.getTime() - config.autoApproveAfterSeconds * 1000);
  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Milestone"
        WHERE status = 'SUBMITTED'
          AND "submittedAt" IS NOT NULL
          AND "submittedAt" <= ${cutoff}
        ORDER BY "submittedAt" ASC
        FOR UPDATE SKIP LOCKED
        LIMIT ${batchSize}
      `;
      return rows.map((r) => r.id);
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

export async function claimAndAutoApproveStaleMilestones(batchSize = 20) {
  const ids = await claimStaleMilestoneIds(batchSize);
  const results = [];
  for (const id of ids) {
    try {
      const r = await releaseMilestone(id, { auto: true });
      results.push({ id, ok: true, ...r });
    } catch (err) {
      logger.error({ id, err: String(err) }, "auto_approve_failed");
      results.push({ id, ok: false });
    }
  }
  return results;
}

let task: ReturnType<typeof cron.schedule> | null = null;

export function startScheduler() {
  if (task) return;
  task = cron.schedule(config.schedulerCron, () => {
    void claimAndAutoApproveStaleMilestones().catch((err) => {
      logger.error({ err: String(err) }, "scheduler_tick_failed");
    });
  });
  logger.info("scheduler_started");
}

export function stopScheduler() {
  task?.stop();
  task = null;
}