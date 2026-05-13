import { z } from "zod";

import { projectStatuses } from "../models/project.model.js";
import { createProjectForUser, getProjectForUser, listProjectsForUser } from "../services/project.service.js";
import { ApiError } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const dateStringSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Date must be valid");

export const createProjectSchema = z.object({
  workspaceId: z.string().optional(),
  clientId: z.string().trim().min(1, "Client is required"),
  name: z.string().trim().min(1, "Project name is required").max(160),
  status: z.enum(projectStatuses).optional(),
  dueDate: dateStringSchema.optional(),
  progress: z.number().min(0).max(100).optional(),
  description: z.string().trim().max(4000).optional()
});

export const listProjects = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const projects = await listProjectsForUser(req.user.id);

  return sendSuccess(res, {
    message: "Projects fetched successfully",
    data: {
      projects
    }
  });
});

export const createProject = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const project = await createProjectForUser(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Project created successfully",
    data: {
      project
    }
  });
});

export const getProject = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const project = await getProjectForUser(String(req.params.projectId), req.user.id);

  return sendSuccess(res, {
    message: "Project fetched successfully",
    data: {
      project
    }
  });
});
