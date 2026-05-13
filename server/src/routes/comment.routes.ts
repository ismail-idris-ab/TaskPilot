import { Router } from "express";

import {
  createCommentForTask,
  createCommentSchema,
  deleteComment,
  listCommentsForTask,
  resolveComment,
  resolveCommentSchema,
  updateComment,
  updateCommentSchema
} from "../controllers/comment.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type CommentRoutesOptions = {
  jwtSecret: string;
};

export const createCommentRouter = ({ jwtSecret }: CommentRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/tasks/:taskId/comments", protect, listCommentsForTask);
  router.post("/tasks/:taskId/comments", protect, validateBody(createCommentSchema), createCommentForTask);
  router.patch("/comments/:commentId", protect, validateBody(updateCommentSchema), updateComment);
  router.delete("/comments/:commentId", protect, deleteComment);
  router.patch("/comments/:commentId/resolve", protect, validateBody(resolveCommentSchema), resolveComment);

  return router;
};
