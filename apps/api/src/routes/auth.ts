import { Router } from "express";
import { login, loginWithGoogle, register, signToken, toPublicUser } from "../services/auth.js";
import { requireAuth, getSessionCookieName, type AuthedRequest } from "../middleware/auth.js";
import { config } from "../config.js";
import { prisma } from "../db.js";

export const authRouter = Router();

function setSession(res: import("express").Response, token: string) {
  res.cookie(getSessionCookieName(), token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

authRouter.post("/register", async (req, res, next) => {
  try {
    const user = await register(req.body);
    const token = signToken(user);
    setSession(res, token);
    res.status(201).json({ user });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/google", async (req, res, next) => {
  try {
    const user = await loginWithGoogle(req.body);
    const token = signToken(user);
    setSession(res, token);
    res.json({ user });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const user = await login(req.body);
    const token = signToken(user);
    setSession(res, token);
    res.json({ user });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(getSessionCookieName(), { path: "/" });
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const bank = await prisma.bankDetails.findUnique({
      where: { userId: req.user!.id },
      select: {
        accountHolderName: true,
        accountNumberLast4: true,
        ifsc: true,
        bankName: true,
      },
    });
    res.json({ user: toPublicUser(req.user!), bank });
  } catch (e) {
    next(e);
  }
});
