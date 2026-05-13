import { Types } from "mongoose";

import { Comment } from "../models/comment.model.js";
import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { Workspace } from "../models/workspace.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { assertPlanFeature } from "../utils/planLimits.js";

const assertObjectId = (value: string, label: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
};

const getActiveWorkspaceIds = async (userId: string) => {
  const memberships = await WorkspaceMember.find({
    user: userId,
    status: "active"
  }).select("workspace");

  return memberships.map((membership) => membership.workspace);
};

const toTaskSummary = (task: any) => ({
  id: String(task._id),
  title: task.title,
  status: task.status,
  priority: task.priority,
  dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
  completedAt: task.status === "completed" ? task.updatedAt : undefined
});

const toFeedbackSummary = (comment: any) => ({
  id: String(comment._id),
  author: comment.author,
  authorName: comment.authorName,
  body: comment.body,
  isResolved: comment.isResolved,
  createdAt: comment.createdAt
});

const toTimestamp = (value: unknown) => new Date(value as Date | string | number).getTime();
const toDateString = (value: unknown) => (value ? new Date(value as Date | string | number).toISOString().slice(0, 10) : "");

const isOverdue = (task: any, now: Date) =>
  Boolean(task.dueDate) && task.status !== "completed" && new Date(task.dueDate).getTime() < now.getTime();

const getClientName = (client: any) => {
  if (!client || typeof client !== "object") {
    return "Client";
  }

  return client.company || client.name || "Client";
};

export const getProjectReport = async (projectId: string, userId: string) => {
  assertObjectId(projectId, "project");

  const workspaceIds = await getActiveWorkspaceIds(userId);
  const project: any = await Project.findOne({
    _id: projectId,
    workspace: {
      $in: workspaceIds
    }
  }).populate("client", "name company");

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const workspace = await Workspace.findById(project.workspace).select("plan");

  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }

  assertPlanFeature(workspace.plan, "reports");

  const [tasks, feedback] = await Promise.all([
    Task.find({
      project: projectId,
      workspace: project.workspace
    }).sort({ order: 1, createdAt: 1 }),
    Comment.find({
      project: projectId,
      workspace: project.workspace,
      type: "client_feedback"
    }).sort({ createdAt: -1 })
  ]);

  const now = new Date();
  const completedTasks = tasks.filter((task) => task.status === "completed");
  const inProgressTasks = tasks.filter((task) => task.status === "in_progress");
  const reviewTasks = tasks.filter((task) => task.status === "review");
  const overdueTasks = tasks.filter((task) => isOverdue(task, now));
  const dueDates = tasks.filter((task) => task.dueDate).map((task) => toTimestamp(task.dueDate));
  const startDates = tasks.map((task) => toTimestamp(task.createdAt));

  return {
    project: {
      id: projectId,
      name: project.name,
      clientName: getClientName(project.client),
      status: project.status,
      startDate: toDateString(project.startDate ?? project.createdAt),
      dueDate: toDateString(project.dueDate)
    },
    metrics: {
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      inProgressTasks: inProgressTasks.length,
      reviewTasks: reviewTasks.length,
      overdueTasks: overdueTasks.length,
      completionPercentage: tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0
    },
    recentCompletedTasks: completedTasks
      .sort((a, b) => toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt))
      .slice(0, 5)
      .map(toTaskSummary),
    recentClientFeedback: feedback.slice(0, 5).map(toFeedbackSummary),
    blockedOrUrgentTasks: tasks
      .filter((task) => task.priority === "urgent" || isOverdue(task, now))
      .slice(0, 8)
      .map(toTaskSummary)
  };
};
