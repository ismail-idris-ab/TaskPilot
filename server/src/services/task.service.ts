import { Types } from "mongoose";

import { Project } from "../models/project.model.js";
import { Task, type TaskPriority, type TaskStatus } from "../models/task.model.js";
import { Workspace } from "../models/workspace.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { assertPlanLimit } from "../utils/planLimits.js";
import {
  notifyNewAssignees,
  notifyTaskAssigned,
  notifyTaskStatusChanged
} from "./notification.service.js";

type CreateTaskInput = {
  workspaceId?: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignees?: string[];
  dueDate?: string;
};

type UpdateTaskInput = Partial<Omit<CreateTaskInput, "workspaceId">> & {
  order?: number;
};

type ReorderTaskInput = {
  taskId: string;
  status: TaskStatus;
  order: number;
};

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

const resolveWorkspaceId = async (userId: string, workspaceId?: string): Promise<Types.ObjectId> => {
  if (workspaceId) {
    assertObjectId(workspaceId, "workspace");
    const membership = await WorkspaceMember.findOne({
      workspace: workspaceId,
      user: userId,
      status: "active"
    });

    if (!membership) {
      throw new ApiError(403, "Workspace access denied");
    }

    return new Types.ObjectId(workspaceId);
  }

  const [workspace] = await getActiveWorkspaceIds(userId);

  if (!workspace) {
    throw new ApiError(400, "A workspace is required before creating tasks");
  }

  return new Types.ObjectId(String(workspace));
};

const normalizeAssignees = async (workspaceId: Types.ObjectId, assignees: string[] = []) => {
  const uniqueAssignees = [...new Set(assignees)];
  const normalized = uniqueAssignees.map((assignee) => {
    assertObjectId(assignee, "assignee");
    return new Types.ObjectId(assignee);
  });

  if (normalized.length === 0) {
    return [];
  }

  const memberships = await WorkspaceMember.find({
    workspace: workspaceId,
    user: {
      $in: normalized
    },
    status: "active"
  }).select("user");

  if (memberships.length !== normalized.length) {
    throw new ApiError(400, "Assignees must be active workspace members");
  }

  return normalized;
};

const findAccessibleProject = async (projectId: string, userId: string) => {
  assertObjectId(projectId, "project");
  const workspaceIds = await getActiveWorkspaceIds(userId);
  const project = await Project.findOne({
    _id: projectId,
    workspace: {
      $in: workspaceIds
    }
  }).select("workspace");

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return project;
};

const toTaskPayload = (task: any) => ({
  id: String(task._id),
  workspace: String(task.workspace),
  project: String(task.project),
  title: task.title,
  description: task.description ?? "",
  status: task.status,
  priority: task.priority,
  assignees: (task.assignees ?? []).map(String),
  dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
  order: task.order,
  createdBy: String(task.createdBy),
  createdAt: task.createdAt,
  updatedAt: task.updatedAt
});

export const findAccessibleTask = async (taskId: string, userId: string) => {
  assertObjectId(taskId, "task");
  const workspaceIds = await getActiveWorkspaceIds(userId);
  const task = await Task.findOne({
    _id: taskId,
    workspace: {
      $in: workspaceIds
    }
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return task;
};

export const listProjectTasks = async (projectId: string, userId: string) => {
  const project = await findAccessibleProject(projectId, userId);
  const tasks = await Task.find({
    project: projectId,
    workspace: project.workspace
  }).sort({ status: 1, order: 1, createdAt: 1 });

  return tasks.map(toTaskPayload);
};

export const createProjectTask = async (projectId: string, userId: string, input: CreateTaskInput) => {
  const project = await findAccessibleProject(projectId, userId);

  if (input.workspaceId && String(project.workspace) !== input.workspaceId) {
    throw new ApiError(400, "Task workspace must match the project workspace");
  }

  const workspace = await resolveWorkspaceId(userId, String(project.workspace));
  const workspaceRecord = await Workspace.findById(workspace).select("plan");

  if (!workspaceRecord) {
    throw new ApiError(404, "Workspace not found");
  }

  const workspaceTaskCount = await Task.countDocuments({
    workspace
  });

  assertPlanLimit(workspaceRecord.plan, "tasks", workspaceTaskCount);
  const order = await Task.countDocuments({
    project: projectId,
    workspace,
    status: input.status ?? "backlog"
  });

  const task = await Task.create({
    workspace,
    project: projectId,
    title: input.title,
    description: input.description ?? "",
    status: input.status ?? "backlog",
    priority: input.priority ?? "medium",
    assignees: await normalizeAssignees(workspace, input.assignees),
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
    order,
    createdBy: userId
  });

  await notifyTaskAssigned(task);

  return toTaskPayload(task);
};

export const getTaskById = async (taskId: string, userId: string) => {
  const task = await findAccessibleTask(taskId, userId);

  return toTaskPayload(task);
};

export const updateTaskById = async (taskId: string, userId: string, input: UpdateTaskInput) => {
  const task = await findAccessibleTask(taskId, userId);
  const previousStatus = String(task.status);
  const previousAssignees = [...(task.assignees ?? [])];

  if (input.title !== undefined) {
    task.title = input.title;
  }
  if (input.description !== undefined) {
    task.description = input.description;
  }
  if (input.status !== undefined) {
    task.status = input.status;
  }
  if (input.priority !== undefined) {
    task.priority = input.priority;
  }
  if (input.assignees !== undefined) {
    task.set("assignees", await normalizeAssignees(new Types.ObjectId(String(task.workspace)), input.assignees));
  }
  if (input.dueDate !== undefined) {
    task.dueDate = input.dueDate ? new Date(input.dueDate) : null;
  }
  if (input.order !== undefined) {
    task.order = input.order;
  }

  await task.save();
  await notifyNewAssignees(task, previousAssignees);
  await notifyTaskStatusChanged(task, previousStatus);

  return toTaskPayload(task);
};

export const deleteTaskById = async (taskId: string, userId: string) => {
  const task = await findAccessibleTask(taskId, userId);
  await task.deleteOne();

  return {
    deleted: true
  };
};

export const updateTaskStatus = async (taskId: string, userId: string, status: TaskStatus) =>
  updateTaskById(taskId, userId, {
    status
  });

export const reorderProjectTasks = async (projectId: string, userId: string, tasks: ReorderTaskInput[]) => {
  const project = await findAccessibleProject(projectId, userId);

  await Promise.all(
    tasks.map(async (item) => {
      assertObjectId(item.taskId, "task");
      await Task.updateOne(
        {
          _id: item.taskId,
          project: projectId,
          workspace: project.workspace
        },
        {
          $set: {
            status: item.status,
            order: item.order
          }
        }
      );
    })
  );

  return listProjectTasks(projectId, userId);
};
