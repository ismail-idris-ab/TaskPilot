import { apiClient } from "./apiClient";
import type { Workspace } from "../types/domain";

type WorkspaceListPayload = Workspace[] | { workspaces: Workspace[] | Array<{ workspace: Workspace }> };
type WorkspacePayload = Workspace | { workspace: Workspace };

const normalizeWorkspaces = (payload: WorkspaceListPayload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  return payload.workspaces.map((item) => ("workspace" in item ? item.workspace : item));
};

const normalizeWorkspace = (payload: WorkspacePayload) => ("workspace" in payload ? payload.workspace : payload);

export const workspacesService = {
  list: async () => {
    const response = await apiClient.get<WorkspaceListPayload>("/workspaces");
    return normalizeWorkspaces(response.data);
  },
  update: async (workspaceId: string, payload: { name: string }) => {
    const response = await apiClient.patch<WorkspacePayload>(`/workspaces/${workspaceId}`, payload);
    return normalizeWorkspace(response.data);
  },
  removeMember: async (workspaceId: string, memberId: string) => {
    const response = await apiClient.delete<{ member: { id: string; status: string } } | { id: string; status: string }>(
      `/workspaces/${workspaceId}/members/${memberId}`
    );
    return "member" in response.data ? response.data.member : response.data;
  }
};
