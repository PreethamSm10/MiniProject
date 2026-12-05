import { Router } from "express";
import { handleRazorpayWebhook } from "../services/webhooks.js";

export const webhooksRouter = Router();

webhooksRouter.post("/razorpay", async (req, res, next) => {
  try {
    const raw = (req as typeof req & { rawBody?: Buffer }).rawBody ?? Buffer.from(JSON.stringify(req.body));
    const signature = req.get("x-razorpay-signature") ?? undefined;
    const result = await handleRazorpayWebhook(raw, signature);
    res.status(200).json({ ok: true, ...result });
  } catch (e) {
    next(e);
  }
});