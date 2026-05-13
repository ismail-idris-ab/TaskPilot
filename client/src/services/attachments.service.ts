import { apiClient } from "./apiClient";
import type { Attachment } from "../types/domain";

export const attachmentsService = {
  listByTask: async (taskId: string) => {
    const response = await apiClient.get<Attachment[]>(`/tasks/${taskId}/attachments`);
    return response.data;
  },
  upload: async (taskId: string, file: File, onUploadProgress?: (progress: number) => void) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<Attachment>(`/tasks/${taskId}/attachments`, formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      },
      onUploadProgress: (event) => {
        if (event.total && onUploadProgress) {
          onUploadProgress(Math.round((event.loaded / event.total) * 100));
        }
      }
    });

    return response.data;
  },
  remove: async (attachmentId: string) => {
    const response = await apiClient.delete<{ deleted: boolean }>(`/attachments/${attachmentId}`);
    return response.data;
  }
};
