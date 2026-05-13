import { Types } from "mongoose";

import { Notification, type NotificationType } from "../models/notification.model.js";
import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { assertObjectId, getActiveWorkspaceIds } from "./billingAccess.service.js";

type CreateNotificationInput = {
  workspace: unknown;
  user: unknown;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  dedupe?: boolean;
};

const toNotificationPayload = (notification: any) => ({
  id: String(notification._id),
  workspace: String(notification.workspace),
  user: String(notification.user),
  type: notification.type,
  title: notification.title,
  message: notification.message,
  link: notification.link ?? "",
  isRead: notification.isRead,
  createdAt: notification.createdAt
});

const asStringId = (value: unknown) => String(value);

const uniqueIds = (values: unknown[]) => [...new Set(values.filter(Boolean).map(asStringId))];

const createNotification = async (input: CreateNotificationInput) => {
  const user = asStringId(input.user);
  const workspace = asStringId(input.workspace);

  if (!Types.ObjectId.isValid(user) || !Types.ObjectId.isValid(workspace)) {
    return null;
  }

  if (input.dedupe) {
    const existing = await Notification.findOne({
      user,
      workspace,
      type: input.type,
      link: input.link ?? ""
    });

    if (existing) {
      return existing;
    }
  }

  return Notification.create({
    workspace,
    user,
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link ?? "",
    isRead: false
  });
};

const createNotificationsForUsers = async (
  users: unknown[],
  input: Omit<CreateNotificationInput, "user">
) => {
  await Promise.all(uniqueIds(users).map((user) => createNotification({ ...input, user })));
};

const getWorkspaceMemberUserIds = async (workspace: unknown) => {
  const members = await WorkspaceMember.find({
    workspace,
    status: "active"
  }).select("user");

  return members.map((member) => member.user);
};

export const listNotificationsForUser = async (userId: string) => {
  const workspaceIds = await getActiveWorkspaceIds(userId);
  await createOverdueTaskNotifications(userId);

  const notifications = await Notification.find({
    user: userId,
    workspace: {
      $in: workspaceIds
    }
  }).sort({ isRead: 1, createdAt: -1 });

  return notifications.map(toNotificationPayload);
};

export const markNotificationAsRead = async (notificationId: string, userId: string) => {
  assertObjectId(notificationId, "notification");

  const notification = await Notification.findOne({
    _id: notificationId,
    user: userId
  });

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  notification.isRead = true;
  await notification.save();

  return toNotificationPayload(notification);
};

export const markAllNotificationsAsRead = async (userId: string) => {
  const workspaceIds = await getActiveWorkspaceIds(userId);
  await Notification.updateMany(
    {
      user: userId,
      workspace: {
        $in: workspaceIds
      },
      isRead: false
    },
    {
      $set: {
        isRead: true
      }
    }
  );

  return listNotificationsForUser(userId);
};

export const notifyTaskAssigned = async (task: any) =>
  createNotificationsForUsers(task.assignees ?? [], {
    workspace: task.workspace,
    type: "task_assigned",
    title: "Task assigned",
    message: `You were assigned to "${task.title}".`,
    link: `/projects/${String(task.project)}`,
    dedupe: true
  });

export const notifyNewAssignees = async (task: any, previousAssignees: unknown[]) => {
  const previous = new Set(uniqueIds(previousAssignees));
  const nextAssignees = uniqueIds(task.assignees ?? []).filter((assignee) => !previous.has(assignee));

  if (!nextAssignees.length) {
    return;
  }

  await createNotificationsForUsers(nextAssignees, {
    workspace: task.workspace,
    type: "task_assigned",
    title: "Task assigned",
    message: `You were assigned to "${task.title}".`,
    link: `/projects/${String(task.project)}`,
    dedupe: true
  });
};

export const notifyTaskStatusChanged = async (task: any, previousStatus: string) => {
  if (previousStatus === task.status) {
    return;
  }

  await createNotificationsForUsers([task.createdBy, ...(task.assignees ?? [])], {
    workspace: task.workspace,
    type: "task_status_changed",
    title: "Task status changed",
    message: `"${task.title}" moved from ${previousStatus.replace("_", " ")} to ${String(task.status).replace("_", " ")}.`,
    link: `/projects/${String(task.project)}`
  });

  if (task.status === "completed") {
    await notifyProjectCompletedIfReady(task.project, task.workspace);
  }
};

export const notifyTaskCommentAdded = async (task: any, comment: any) => {
  await createNotificationsForUsers([task.createdBy, ...(task.assignees ?? [])], {
    workspace: task.workspace,
    type: comment.type === "client_feedback" ? "client_feedback_added" : "comment_added",
    title: comment.type === "client_feedback" ? "Client feedback received" : "Comment added",
    message:
      comment.type === "client_feedback"
        ? `New client feedback was added to "${task.title}".`
        : `A new comment was added to "${task.title}".`,
    link: `/projects/${String(task.project)}`
  });
};

export const notifyProjectClientFeedbackAdded = async (workspace: unknown, project: unknown, message: string) => {
  const users = await getWorkspaceMemberUserIds(workspace);

  await createNotificationsForUsers(users, {
    workspace,
    type: "client_feedback_added",
    title: "Client feedback received",
    message,
    link: `/projects/${String(project)}`
  });
};

export const notifyProjectCompletedIfReady = async (projectId: unknown, workspace: unknown) => {
  const tasks = await Task.find({
    project: projectId,
    workspace
  }).select("status");

  if (!tasks.length || tasks.some((task) => task.status !== "completed")) {
    return;
  }

  await Project.updateOne(
    {
      _id: projectId,
      workspace
    },
    {
      $set: {
        status: "completed",
        progress: 100
      }
    }
  );

  const users = await getWorkspaceMemberUserIds(workspace);

  await createNotificationsForUsers(users, {
    workspace,
    type: "project_completed",
    title: "Project completed",
    message: "A project reached 100% task completion.",
    link: `/projects/${String(projectId)}`,
    dedupe: true
  });
};

export const createOverdueTaskNotifications = async (userId: string) => {
  const workspaceIds = await getActiveWorkspaceIds(userId);
  const overdueTasks = await Task.find({
    workspace: {
      $in: workspaceIds
    },
    dueDate: {
      $lt: new Date()
    },
    status: {
      $ne: "completed"
    },
    $or: [
      {
        createdBy: userId
      },
      {
        assignees: userId
      }
    ]
  });

  await Promise.all(
    overdueTasks.map((task) =>
      createNotification({
        workspace: task.workspace,
        user: userId,
        type: "task_overdue",
        title: "Task overdue",
        message: `"${task.title}" is past its due date.`,
        link: `/projects/${String(task.project)}`,
        dedupe: true
      })
    )
  );
};
