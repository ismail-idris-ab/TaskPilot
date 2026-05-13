import { Types } from "mongoose";
import type { RequestHandler } from "express";

import { WorkspaceMember, type WorkspaceRole } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";

export const requireWorkspaceAccess: RequestHandler = async (req, _res, next) => {
  if (!req.user) {
    next(new ApiError(401, "Authentication required"));
    return;
  }

  const workspaceId = String(req.params.workspaceId);

  if (!Types.ObjectId.isValid(workspaceId)) {
    next(new ApiError(400, "Invalid workspace id"));
    return;
  }

  const membership = await WorkspaceMember.findOne({
    workspace: workspaceId,
    user: req.user.id,
    status: "active"
  });

  if (!membership) {
    next(new ApiError(403, "Workspace access denied"));
    return;
  }

  req.workspaceMembership = {
    id: String(membership._id),
    workspaceId,
    userId: req.user.id,
    role: membership.role,
    status: membership.status
  };

  next();
};

export const requireWorkspaceRole =
  (...roles: WorkspaceRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.workspaceMembership) {
      next(new ApiError(403, "Workspace access denied"));
      return;
    }

    if (!roles.includes(req.workspaceMembership.role)) {
      next(new ApiError(403, "Workspace permission denied"));
      return;
    }

    next();
  };
