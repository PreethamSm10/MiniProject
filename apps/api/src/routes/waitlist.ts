import { Router } from "express";
import rateLimit from "express-rate-limit";
import { waitlistSchema } from "@paypact/shared";
import { prisma } from "../db.js";

export const waitlistRouter = Router();

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMIT", message: "Too many waitlist requests" } },
});

waitlistRouter.post("/", limiter, async (req, res, next) => {
  try {
    const data = waitlistSchema.parse(req.body);
    await prisma.waitlistEntry.upsert({
      where: { email_role: { email: data.email.toLowerCase(), role: data.role } },
      create: {
        email: data.email.toLowerCase(),
        role: data.role,
        name: data.name,
      },
      update: { name: data.name },
    });
    res.status(201).json({ ok: true });
  } catch (e) {
    next(e);
  }
});