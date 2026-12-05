import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error-handler.js";
import { ensureCsrfCookie, requireCsrf } from "./middleware/csrf.js";
import { requireAuth, type AuthedRequest } from "./middleware/auth.js";
import { notFound } from "./lib/errors.js";
import { prisma } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { projectsRouter, milestonesRouter } from "./routes/projects.js";
import { webhooksRouter } from "./routes/webhooks.js";
import { waitlistRouter } from "./routes/waitlist.js";
import { meRouter } from "./routes/me.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
    }),
  );

  app.use(
    express.json({
      verify: (req, _res, buf) => {
        (req as typeof req & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );
  app.use(cookieParser());
  app.use(ensureCsrfCookie);

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      payments: config.useFakePayments ? "fake" : "razorpay",
      payoutsEnabled: config.payoutsEnabled,
      autoApproveAfterSeconds: config.autoApproveAfterSeconds,
    });
  });

  app.get("/api/csrf", (req, res) => {
    res.json({ csrfToken: req.cookies?.paypact_csrf ?? null });
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: "RATE_LIMIT", message: "Too many auth attempts" } },
  });

  app.use("/api/webhooks", webhooksRouter);
  app.use("/api/waitlist", waitlistRouter);

  app.use("/api/auth/register", authLimiter);
  app.use("/api/auth/login", authLimiter);
  app.use("/api/auth/google", authLimiter);

  app.use(requireCsrf);

  app.use("/api/auth", authRouter);
  app.use("/api/me", meRouter);
  app.use("/api/projects", projectsRouter);
  app.use("/api/milestones", milestonesRouter);

  app.get("/uploads/:key", requireAuth, async (req, res, next) => {
    try {
      const key = req.params.key;
      if (path.basename(key) !== key) throw notFound();
      const userId = (req as AuthedRequest).user!.id;
      const projectParty = {
        OR: [
          { project: { is: { clientId: userId } } },
          { project: { is: { freelancerId: userId } } },
        ],
      };
      const [submission, evidence] = await Promise.all([
        prisma.milestone.findFirst({
          where: { deliverableKey: key, ...projectParty },
          select: { id: true },
        }),
        prisma.projectEvent.findFirst({
          where: {
            type: "DISPUTE_OPENED",
            meta: { path: ["storageKey"], equals: key },
            ...projectParty,
          },
          select: { id: true },
        }),
      ]);
      if (!submission && !evidence) throw notFound();
      res.setHeader("Cache-Control", "private, no-store");
      res.sendFile(path.resolve(config.uploadDir, key), (error) => {
        if (error) next(error);
      });
    } catch (error) {
      next(error);
    }
  });

  app.use(errorHandler);
  return app;
}