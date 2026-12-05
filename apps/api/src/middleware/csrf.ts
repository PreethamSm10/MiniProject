import type { NextFunction, Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { badRequest } from "../lib/errors.js";
import { config } from "../config.js";
import { safeTimingEqual } from "../lib/crypto.js";

const CSRF_COOKIE = "paypact_csrf";
const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

export function ensureCsrfCookie(req: Request, res: Response, next: NextFunction) {
  if (!req.cookies?.[CSRF_COOKIE]) {
    const token = randomBytes(24).toString("hex");
    req.cookies = { ...req.cookies, [CSRF_COOKIE]: token };
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false,
      sameSite: "lax",
      secure: config.cookieSecure,
      domain: config.cookieDomain || undefined,
      path: "/",
    });
  }
  next();
}

export function requireCsrf(req: Request, _res: Response, next: NextFunction) {
  if (SAFE.has(req.method)) return next();
  // Webhooks and health skip CSRF
  if (req.path.startsWith("/api/webhooks/")) return next();
  const cookie = req.cookies?.[CSRF_COOKIE];
  const header = req.get("x-csrf-token");
  if (!cookie || !header || !safeTimingEqual(cookie, header)) {
    return next(badRequest("CSRF token mismatch", "CSRF"));
  }
  next();
}

export function getCsrfCookieName() {
  return CSRF_COOKIE;
}