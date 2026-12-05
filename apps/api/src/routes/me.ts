import { Router } from "express";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { upsertBankDetails } from "../services/auth.js";

export const meRouter = Router();

meRouter.put("/bank", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const bank = await upsertBankDetails(req.user!, req.body);
    res.json({ bank });
  } catch (e) {
    next(e);
  }
});