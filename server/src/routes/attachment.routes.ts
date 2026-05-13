import { Router } from "express";

import {
  createAttachmentForTask,
  deleteAttachment,
  listAttachmentsForTask
} from "../controllers/attachment.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { uploadRateLimit } from "../middleware/rateLimit.middleware.js";
import { uploadAttachment } from "../middleware/upload.middleware.js";

type AttachmentRoutesOptions = {
  jwtSecret: string;
};

export const createAttachmentRouter = ({ jwtSecret }: AttachmentRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/tasks/:taskId/attachments", protect, listAttachmentsForTask);
  router.post("/tasks/:taskId/attachments", protect, uploadRateLimit, uploadAttachment.single("file"), createAttachmentForTask);
  router.delete("/attachments/:attachmentId", protect, deleteAttachment);

  return router;
};
