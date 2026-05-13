import { Types } from "mongoose";

import { Comment, type CommentType } from "../models/comment.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { notifyTaskCommentAdded } from "./notification.service.js";
import { findAccessibleTask } from "./task.service.js";

type CreateCommentInput = {
  body: string;
  type?: CommentType;
};

type UpdateCommentInput = {
  body?: string;
  type?: CommentType;
  isResolved?: boolean;
};

const assertObjectId = (value: string, label: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
};

const toCommentPayload = (comment: any) => {
  const author = comment.author && typeof comment.author === "object" ? comment.author : null;

  return {
    id: String(comment._id),
    workspace: String(comment.workspace),
    project: String(comment.project),
    task: String(comment.task),
    author: author?._id ? String(author._id) : String(comment.author),
    authorName: author?.name ?? "TaskPilot user",
    body: comment.body,
    type: comment.type,
    isResolved: comment.isResolved,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt
  };
};

const assertWorkspaceAccess = async (workspaceId: unknown, userId: string) => {
  const membership = await WorkspaceMember.findOne({
    workspace: workspaceId,
    user: userId,
    status: "active"
  });

  if (!membership) {
    throw new ApiError(403, "Workspace access denied");
  }
};

const findAccessibleComment = async (commentId: string, userId: string) => {
  assertObjectId(commentId, "comment");
  const comment = await Comment.findById(commentId).populate("author", "name email");

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  await assertWorkspaceAccess(comment.workspace, userId);

  return comment;
};

export const listTaskComments = async (taskId: string, userId: string) => {
  const task = await findAccessibleTask(taskId, userId);
  const comments = await Comment.find({
    task: task._id,
    workspace: task.workspace
  })
    .populate("author", "name email")
    .sort({ createdAt: 1 });

  return comments.map(toCommentPayload);
};

export const createTaskComment = async (taskId: string, userId: string, input: CreateCommentInput) => {
  const task = await findAccessibleTask(taskId, userId);
  const comment = await Comment.create({
    workspace: task.workspace,
    project: task.project,
    task: task._id,
    author: userId,
    body: input.body,
    type: input.type ?? "internal",
    isResolved: false
  });

  await comment.populate("author", "name email");
  await notifyTaskCommentAdded(task, comment);

  return toCommentPayload(comment);
};

export const updateCommentById = async (commentId: string, userId: string, input: UpdateCommentInput) => {
  const comment = await findAccessibleComment(commentId, userId);

  if (input.body !== undefined) {
    comment.body = input.body;
  }
  if (input.type !== undefined) {
    comment.type = input.type;
  }
  if (input.isResolved !== undefined) {
    comment.isResolved = input.isResolved;
  }

  await comment.save();
  await comment.populate("author", "name email");

  return toCommentPayload(comment);
};

export const deleteCommentById = async (commentId: string, userId: string) => {
  const comment = await findAccessibleComment(commentId, userId);
  await comment.deleteOne();

  return {
    deleted: true
  };
};

export const resolveCommentById = async (commentId: string, userId: string, isResolved = true) =>
  updateCommentById(commentId, userId, {
    isResolved
  });
