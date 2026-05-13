import crypto from "node:crypto";

import { Types } from "mongoose";

import { ClientPortalInvite } from "../models/clientPortalInvite.model.js";
import { Client } from "../models/client.model.js";
import { Comment } from "../models/comment.model.js";
import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { Workspace } from "../models/workspace.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { assertPlanFeature } from "../utils/planLimits.js";
import { notifyProjectClientFeedbackAdded } from "./notification.service.js";

type CreateInviteInput = {
  workspaceId: string;
  clientId: string;
  email: string;
  expiresInDays?: number;
};

type CreatePortalCommentInput = {
  body: string;
  author?: string;
};

const assertObjectId = (value: string, label: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
};

const createToken = () => crypto.randomBytes(32).toString("hex");

const toInvitePayload = (invite: any) => ({
  id: String(invite._id),
  workspace: String(invite.workspace),
  project: String(invite.project),
  client: String(invite.client),
  email: invite.email,
  token: invite.token,
  status: invite.status,
  expiresAt: invite.expiresAt,
  createdBy: String(invite.createdBy),
  createdAt: invite.createdAt
});

const toPublicInvitePayload = (invite: any) => ({
  status: invite.status,
  expiresAt: invite.expiresAt
});

const toCommentPayload = (comment: any) => ({
  id: String(comment._id),
  workspace: String(comment.workspace),
  project: String(comment.project),
  task: comment.task ? String(comment.task) : null,
  author: comment.author,
  body: comment.body,
  type: comment.type,
  isResolved: comment.isResolved,
  createdAt: comment.createdAt,
  updatedAt: comment.updatedAt
});

const toPublicCommentPayload = (comment: any) => ({
  id: String(comment._id),
  author: comment.author,
  body: comment.body,
  isResolved: comment.isResolved,
  createdAt: comment.createdAt
});

const toPublicTaskPayload = (task: any) => ({
  title: task.title
});

const getActiveInvite = async (token: string) => {
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    throw new ApiError(404, "Client portal invite not found");
  }

  const invite = await ClientPortalInvite.findOne({
    token,
    status: "active",
    expiresAt: {
      $gt: new Date()
    }
  });

  if (!invite) {
    throw new ApiError(404, "Client portal invite not found");
  }

  return invite;
};

export const createClientPortalInvite = async (projectId: string, userId: string, input: CreateInviteInput) => {
  assertObjectId(projectId, "project");
  assertObjectId(input.workspaceId, "workspace");
  assertObjectId(input.clientId, "client");

  const membership = await WorkspaceMember.findOne({
    workspace: input.workspaceId,
    user: userId,
    status: "active"
  });

  if (!membership) {
    throw new ApiError(403, "Workspace access denied");
  }

  const workspace = await Workspace.findById(input.workspaceId).select("plan");

  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }

  const [project, client] = await Promise.all([
    Project.findOne({
      _id: projectId,
      workspace: input.workspaceId,
      client: input.clientId
    }).select("_id"),
    Client.findOne({
      _id: input.clientId,
      workspace: input.workspaceId
    }).select("_id")
  ]);

  if (!project || !client) {
    throw new ApiError(404, "Project or client not found");
  }

  assertPlanFeature(workspace.plan, "clientPortal");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (input.expiresInDays ?? 14));

  const invite = await ClientPortalInvite.create({
    workspace: input.workspaceId,
    project: projectId,
    client: input.clientId,
    email: input.email,
    token: createToken(),
    status: "active",
    expiresAt,
    createdBy: userId
  });

  return toInvitePayload(invite);
};

export const getClientPortalByToken = async (token: string) => {
  const invite = await getActiveInvite(token);
  const [project, tasks, comments] = await Promise.all([
    Project.findOne({
      _id: invite.project,
      workspace: invite.workspace
    }).select("name description status progress dueDate"),
    Task.find({
      workspace: invite.workspace,
      project: invite.project
    }).sort({ order: 1, createdAt: 1 }),
    Comment.find({
      workspace: invite.workspace,
      project: invite.project,
      type: "client_feedback"
    }).sort({ createdAt: -1 })
  ]);

  if (!project) {
    throw new ApiError(404, "Client portal invite not found");
  }

  return {
    invite: toPublicInvitePayload(invite),
    project: {
      name: project.name,
      description: project.description,
      status: project.status,
      progress: project.progress,
      dueDate: project.dueDate ? new Date(project.dueDate).toISOString().slice(0, 10) : ""
    },
    tasks: {
      completed: tasks.filter((task) => task.status === "completed").map(toPublicTaskPayload),
      inProgress: tasks.filter((task) => task.status === "in_progress").map(toPublicTaskPayload),
      awaitingReview: tasks.filter((task) => task.status === "review").map(toPublicTaskPayload)
    },
    comments: comments.map(toPublicCommentPayload)
  };
};

export const createClientPortalComment = async (token: string, input: CreatePortalCommentInput) => {
  const invite = await getActiveInvite(token);
  const comment = await Comment.create({
    workspace: invite.workspace,
    project: invite.project,
    task: null,
    author: input.author || invite.email,
    body: input.body,
    type: "client_feedback",
    isResolved: false
  });

  await notifyProjectClientFeedbackAdded(
    invite.workspace,
    invite.project,
    `New client feedback was added by ${input.author || invite.email}.`
  );

  return toPublicCommentPayload(comment);
};
