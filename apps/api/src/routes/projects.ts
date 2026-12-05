import { Router } from "express";
import multer from "multer";
import {
  revisionSchema,
  terminateConfirmSchema,
  terminateProposeSchema,
} from "@paypact/shared";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import {
  addDisputeEvidence,
  approveMilestone,
  confirmTermination,
  createProject,
  fundProject,
  getProjectForUser,
  getProjectLog,
  listProjectsForUser,
  markProjectFunded,
  proposeTermination,
  rejectMilestone,
  requestRevision,
  submitMilestone,
} from "../services/projects.js";
import { badRequest, forbidden } from "../lib/errors.js";
import { config } from "../config.js";
import { FakeProvider, getPaymentProvider } from "../payments/index.js";

export const projectsRouter = Router();
export const milestonesRouter = Router();

const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "image/png",
  "image/jpeg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(badRequest("File type not allowed", "FILE_TYPE"));
      return;
    }
    cb(null, true);
  },
});

projectsRouter.use(requireAuth);

projectsRouter.post("/", async (req: AuthedRequest, res, next) => {
  try {
    const project = await createProject(req.user!, req.body);
    res.status(201).json({ project });
  } catch (e) {
    next(e);
  }
});

projectsRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const projects = await listProjectsForUser(req.user!);
    res.json({ projects });
  } catch (e) {
    next(e);
  }
});

projectsRouter.get("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const project = await getProjectForUser(req.params.id, req.user!);
    res.json({ project });
  } catch (e) {
    next(e);
  }
});

projectsRouter.post("/:id/fund", async (req: AuthedRequest, res, next) => {
  try {
    const result = await fundProject(req.params.id, req.user!);
    res.json(result);
  } catch (e) {
    next(e);
  }
});

projectsRouter.post("/:id/fund/simulate", async (req: AuthedRequest, res, next) => {
  try {
    if (!config.useFakePayments) {
      throw forbidden("Demo funding is available only when FakeProvider is active");
    }
    const provider = getPaymentProvider();
    if (!(provider instanceof FakeProvider)) {
      throw forbidden("Demo funding is available only when FakeProvider is active");
    }
    const link = await fundProject(req.params.id, req.user!);
    const paid = await provider.simulatePaymentPaid(link.paymentLinkId);
    await markProjectFunded(req.params.id, paid.paymentId);
    const project = await getProjectForUser(req.params.id, req.user!);
    res.json({ project, simulated: true });
  } catch (e) {
    next(e);
  }
});

projectsRouter.post(
  "/:id/dispute/evidence",
  upload.single("file"),
  async (req: AuthedRequest, res, next) => {
    try {
      const link = typeof req.body.link === "string" ? req.body.link : undefined;
      const note = typeof req.body.note === "string" ? req.body.note : undefined;
      const log = await addDisputeEvidence(req.params.id, req.user!, {
        link,
        note,
        file: req.file,
      });
      res.json(log);
    } catch (e) {
      next(e);
    }
  },
);

projectsRouter.get("/:id/log", async (req: AuthedRequest, res, next) => {
  try {
    const log = await getProjectLog(req.params.id, req.user!);
    res.json(log);
  } catch (e) {
    next(e);
  }
});

projectsRouter.post("/:id/terminate/propose", async (req: AuthedRequest, res, next) => {
  try {
    const body = terminateProposeSchema.parse(req.body);
    const project = await proposeTermination(
      req.params.id,
      req.user!,
      BigInt(body.freelancerAmountPaise),
      body.note,
    );
    res.json({ project });
  } catch (e) {
    next(e);
  }
});

projectsRouter.post("/:id/terminate/confirm", async (req: AuthedRequest, res, next) => {
  try {
    const body = terminateConfirmSchema.parse(req.body);
    const project = await confirmTermination(
      req.params.id,
      req.user!,
      BigInt(body.freelancerAmountPaise),
    );
    res.json({ project });
  } catch (e) {
    next(e);
  }
});

milestonesRouter.use(requireAuth);

milestonesRouter.post(
  "/:id/submit",
  upload.single("file"),
  async (req: AuthedRequest, res, next) => {
    try {
      const link = typeof req.body.link === "string" ? req.body.link : undefined;
      const note = typeof req.body.note === "string" ? req.body.note : undefined;
      if (!req.file && !link) {
        throw badRequest("Provide a file or link");
      }
      const project = await submitMilestone(req.params.id, req.user!, {
        link,
        note,
        file: req.file,
      });
      res.json({ project });
    } catch (e) {
      next(e);
    }
  },
);

milestonesRouter.post("/:id/approve", async (req: AuthedRequest, res, next) => {
  try {
    const result = await approveMilestone(req.params.id, req.user!);
    res.json(
      "feePaise" in result &&
        typeof result.feePaise === "bigint" &&
        typeof result.payoutPaise === "bigint"
        ? {
            ...result,
            feePaise: result.feePaise.toString(),
            payoutPaise: result.payoutPaise.toString(),
          }
        : result,
    );
  } catch (e) {
    next(e);
  }
});

milestonesRouter.post("/:id/revision", async (req: AuthedRequest, res, next) => {
  try {
    const body = revisionSchema.parse(req.body);
    const project = await requestRevision(req.params.id, req.user!, body.note);
    res.json({ project });
  } catch (e) {
    next(e);
  }
});

milestonesRouter.post("/:id/reject", async (req: AuthedRequest, res, next) => {
  try {
    const project = await rejectMilestone(req.params.id, req.user!);
    res.json({ project });
  } catch (e) {
    next(e);
  }
});