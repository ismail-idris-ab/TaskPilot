import { apiClient } from "./apiClient";
import type { CreateProjectInput, Project } from "../types/domain";

const normalizeProjects = (payload: Project[] | { projects: Project[] }) => (Array.isArray(payload) ? payload : payload.projects);
const normalizeProject = (payload: Project | { project: Project }) => ("project" in payload ? payload.project : payload);

export const projectsService = {
  list: async () => {
    const response = await apiClient.get<Project[] | { projects: Project[] }>("/projects");
    return normalizeProjects(response.data);
  },
  create: async (payload: CreateProjectInput) => {
    const response = await apiClient.post<Project | { project: Project }>("/projects", payload);
    return normalizeProject(response.data);
  },
  getById: async (projectId: string) => {
    const response = await apiClient.get<Project | { project: Project }>(`/projects/${projectId}`);
    return normalizeProject(response.data);
  }
};
