import { apiClient } from "./apiClient";
import type {
  ClientPortal,
  ClientPortalInvite,
  Comment,
  CreateClientPortalInviteInput,
  CreatePortalCommentInput
} from "../types/domain";

export const clientPortalService = {
  createInvite: async (projectId: string, payload: CreateClientPortalInviteInput) => {
    const response = await apiClient.post<ClientPortalInvite>(`/projects/${projectId}/client-portal/invite`, payload);
    return response.data;
  },
  getPortal: async (token: string) => {
    const response = await apiClient.get<ClientPortal>(`/client-portal/${token}`);
    return response.data;
  },
  createComment: async (token: string, payload: CreatePortalCommentInput) => {
    const response = await apiClient.post<Comment>(`/client-portal/${token}/comments`, payload);
    return response.data;
  }
};
