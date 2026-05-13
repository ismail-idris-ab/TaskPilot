import { apiClient } from "./apiClient";
import type { ProjectReport } from "../types/domain";

export const reportsService = {
  getProjectReport: async (projectId: string) => {
    const response = await apiClient.get<ProjectReport | { report: ProjectReport }>(`/projects/${projectId}/report`);
    return "report" in response.data ? response.data.report : response.data;
  }
};
