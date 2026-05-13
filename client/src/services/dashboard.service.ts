import { apiClient } from "./apiClient";
import type { DashboardOverview } from "../types/domain";

export const dashboardService = {
  overview: async () => {
    const response = await apiClient.get<DashboardOverview>("/dashboard/overview");
    return response.data;
  }
};
