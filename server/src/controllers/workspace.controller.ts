import { z } from "zod";

import {
  createWorkspaceForUser,
  getWorkspaceById,
  listWorkspacesForUser,
  removeWorkspaceMember,
  updateWorkspaceName
} from "../services/workspace.service.js";
import { ApiError } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(1, "Workspace name is required").max(120)
});

export const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(1, "Workspace name is required").max(120)
});

export const listWorkspaces = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const workspaces = await listWorkspacesForUser(req.user.id);

  return sendSuccess(res, {
    message: "Workspaces fetched successfully",
    data: {
      workspaces
    }
  });
});

export const createWorkspace = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const workspace = await createWorkspaceForUser(req.user.id, req.body.name);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Workspace created successfully",
    data: workspace
  });
});

export const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await getWorkspaceById(String(req.params.workspaceId));

  return sendSuccess(res, {
    message: "Workspace fetched successfully",
    data: {
      workspace
    }
  });
});

export const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await updateWorkspaceName(String(req.params.workspaceId), req.body.name);

  return sendSuccess(res, {
    message: "Workspace updated successfully",
    data: {
      workspace
    }
  });
});

export const deleteWorkspaceMember = asyncHandler(async (req, res) => {
  const member = await removeWorkspaceMember(String(req.params.workspaceId), String(req.params.memberId));

  return sendSuccess(res, {
    message: "Workspace member removed successfully",
    data: {
      member
    }
  });
});
