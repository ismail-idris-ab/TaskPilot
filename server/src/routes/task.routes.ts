import { Router } from "express";

import {
  changeTaskStatus,
  createTaskForProject,
  createTaskSchema,
  deleteTask,
  getTask,
  listTasksForProject,
  reorderTasksForProject,
  reorderTasksSchema,
  updateTask,
  updateTaskSchema,
  updateTaskStatusSchema
} from "../controllers/task.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type TaskRoutesOptions = {
  jwtSecret: string;
};

export const createTaskRouter = ({ jwtSecret }: TaskRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/projects/:projectId/tasks", protect, listTasksForProject);
  router.post("/projects/:projectId/tasks", protect, validateBody(createTaskSchema), createTaskForProject);
  router.patch("/projects/:projectId/tasks/reorder", protect, validateBody(reorderTasksSchema), reorderTasksForProject);
  router.get("/tasks/:taskId", protect, getTask);
  router.patch("/tasks/:taskId", protect, validateBody(updateTaskSchema), updateTask);
  router.delete("/tasks/:taskId", protect, deleteTask);
  router.patch("/tasks/:taskId/status", protect, validateBody(updateTaskStatusSchema), changeTaskStatus);

  return router;
};
