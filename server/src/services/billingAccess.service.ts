import { Types } from "mongoose";

import { Workspace } from "../models/workspace.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";

export const assertObjectId = (value: string, label: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
};

export const getActiveWorkspaceIds = async (userId: string) => {
  const memberships = await WorkspaceMember.find({
    user: userId,
    status: "active"
  }).select("workspace");

  return memberships.map((membership) => membership.workspace);
};

export const resolveAccessibleWorkspace = async (userId: string, workspaceId?: string) => {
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

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    return workspace;
  }

  const [workspaceIdFromMembership] = await getActiveWorkspaceIds(userId);

  if (!workspaceIdFromMembership) {
    throw new ApiError(400, "A workspace is required");
  }

  const workspace = await Workspace.findById(workspaceIdFromMembership);

  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }

  return workspace;
};
