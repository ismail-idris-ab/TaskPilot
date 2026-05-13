import { z } from "zod";

import { taskPriorities, taskStatuses } from "../models/task.model.js";
import {
  createProjectTask,
  deleteTaskById,
  getTaskById,
  listProjectTasks,
  reorderProjectTasks,
  updateTaskById,
  updateTaskStatus
} from "../services/task.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

const assigneesSchema = z.array(z.string().min(1)).max(25).default([]);
const dateStringSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Date must be valid");

export const createTaskSchema = z.object({
  workspaceId: z.string().min(1).optional(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(taskStatuses).optional(),
  priority: z.enum(taskPriorities).optional(),
  assignees: assigneesSchema.optional(),
  dueDate: dateStringSchema.optional()
});

export const updateTaskSchema = createTaskSchema
  .omit({
    workspaceId: true
  })
  .partial()
  .extend({
    order: z.number().int().min(0).optional()
  });

export const updateTaskStatusSchema = z.object({
  status: z.enum(taskStatuses)
});

export const reorderTasksSchema = z.object({
  tasks: z.array(
    z.object({
      taskId: z.string().min(1),
      status: z.enum(taskStatuses),
      order: z.number().int().min(0)
    })
  ).max(500)
});

export const listTasksForProject = asyncHandler(async (req, res) => {
  const tasks = await listProjectTasks(String(req.params.projectId), req.user!.id);

  sendSuccess(res, {
    data: {
      tasks
    }
  });
});

export const createTaskForProject = asyncHandler(async (req, res) => {
  const task = await createProjectTask(String(req.params.projectId), req.user!.id, req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: "Task created",
    data: {
      task
    }
  });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await getTaskById(String(req.params.taskId), req.user!.id);

  sendSuccess(res, {
    data: {
      task
    }
  });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await updateTaskById(String(req.params.taskId), req.user!.id, req.body);

  sendSuccess(res, {
    message: "Task updated",
    data: {
      task
    }
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const result = await deleteTaskById(String(req.params.taskId), req.user!.id);

  sendSuccess(res, {
    message: "Task deleted",
    data: result
  });
});

export const changeTaskStatus = asyncHandler(async (req, res) => {
  const task = await updateTaskStatus(String(req.params.taskId), req.user!.id, req.body.status);

  sendSuccess(res, {
    message: "Task status updated",
    data: {
      task
    }
  });
});

export const reorderTasksForProject = asyncHandler(async (req, res) => {
  const tasks = await reorderProjectTasks(String(req.params.projectId), req.user!.id, req.body.tasks);

  sendSuccess(res, {
    message: "Tasks reordered",
    data: {
      tasks
    }
  });
});
