import type { NextFunction, Request, Response } from "express";
import type { User } from "@prisma/client";
import { getUserById, verifyToken } from "../services/auth.js";
import { unauthorized } from "../lib/errors.js";

export type AuthedRequest = Request & { user?: User };

const COOKIE_NAME = "paypact_session";

export function getSessionCookieName() {
  return COOKIE_NAME;
}

export async function requireAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw unauthorized();
    const payload = verifyToken(token);
    const user = await getUserById(payload.sub);
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    void getUserById(payload.sub)
      .then((user) => {
        req.user = user;
        next();
      })
      .catch(next);
  } catch (error) {
    next(error);
  }
}