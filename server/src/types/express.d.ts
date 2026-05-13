import type { UserRole } from "../models/user.model.js";
import type { WorkspaceMemberStatus, WorkspaceRole } from "../models/workspaceMember.model.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
      workspaceMembership?: {
        id: string;
        workspaceId: string;
        userId: string;
        role: WorkspaceRole;
        status: WorkspaceMemberStatus;
      };
    }
  }
}

export {};
