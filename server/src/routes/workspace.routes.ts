import { Router } from "express";

import {
  createWorkspace,
  createWorkspaceSchema,
  deleteWorkspaceMember,
  getWorkspace,
  listWorkspaces,
  updateWorkspace,
  updateWorkspaceSchema
} from "../controllers/workspace.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { requireWorkspaceAccess, requireWorkspaceRole } from "../middleware/workspace.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type WorkspaceRoutesOptions = {
  jwtSecret: string;
};

export const createWorkspaceRouter = ({ jwtSecret }: WorkspaceRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.use(protect);
  router.get("/", listWorkspaces);
  router.post("/", validateBody(createWorkspaceSchema), createWorkspace);
  router.get("/:workspaceId", requireWorkspaceAccess, getWorkspace);
  router.patch(
    "/:workspaceId",
    requireWorkspaceAccess,
    requireWorkspaceRole("owner"),
    validateBody(updateWorkspaceSchema),
    updateWorkspace
  );
  router.delete(
    "/:workspaceId/members/:memberId",
    requireWorkspaceAccess,
    requireWorkspaceRole("owner"),
    deleteWorkspaceMember
  );

  return router;
};
