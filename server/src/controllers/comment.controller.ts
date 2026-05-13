import { z } from "zod";

import { commentTypes } from "../models/comment.model.js";
import {
  createTaskComment,
  deleteCommentById,
  listTaskComments,
  resolveCommentById,
  updateCommentById
} from "../services/comment.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createCommentSchema = z.object({
  body: z.string().trim().min(1).max(3000),
  type: z.enum(commentTypes).optional()
});

export const updateCommentSchema = createCommentSchema.partial().extend({
  isResolved: z.boolean().optional()
});

export const resolveCommentSchema = z
  .object({
    isResolved: z.boolean().optional()
  })
  .optional();

export const listCommentsForTask = asyncHandler(async (req, res) => {
  const comments = await listTaskComments(String(req.params.taskId), req.user!.id);

  sendSuccess(res, {
    data: {
      comments
    }
  });
});

export const createCommentForTask = asyncHandler(async (req, res) => {
  const comment = await createTaskComment(String(req.params.taskId), req.user!.id, req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: "Comment added",
    data: {
      comment
    }
  });
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await updateCommentById(String(req.params.commentId), req.user!.id, req.body);

  sendSuccess(res, {
    message: "Comment updated",
    data: {
      comment
    }
  });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const result = await deleteCommentById(String(req.params.commentId), req.user!.id);

  sendSuccess(res, {
    message: "Comment deleted",
    data: result
  });
});

export const resolveComment = asyncHandler(async (req, res) => {
  const comment = await resolveCommentById(String(req.params.commentId), req.user!.id, req.body?.isResolved ?? true);

  sendSuccess(res, {
    message: "Feedback resolution updated",
    data: {
      comment
    }
  });
});
