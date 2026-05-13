import { apiClient } from "./apiClient";
import type { Comment, CreateCommentInput, UpdateCommentInput } from "../types/domain";

export const commentsService = {
  listByTask: async (taskId: string) => {
    const response = await apiClient.get<Comment[]>(`/tasks/${taskId}/comments`);
    return response.data;
  },
  create: async (taskId: string, payload: CreateCommentInput) => {
    const response = await apiClient.post<Comment>(`/tasks/${taskId}/comments`, payload);
    return response.data;
  },
  update: async (commentId: string, payload: UpdateCommentInput) => {
    const response = await apiClient.patch<Comment>(`/comments/${commentId}`, payload);
    return response.data;
  },
  remove: async (commentId: string) => {
    const response = await apiClient.delete<{ deleted: boolean }>(`/comments/${commentId}`);
    return response.data;
  },
  resolve: async (commentId: string, isResolved = true) => {
    const response = await apiClient.patch<Comment>(`/comments/${commentId}/resolve`, { isResolved });
    return response.data;
  }
};
