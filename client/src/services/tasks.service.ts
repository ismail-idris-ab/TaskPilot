import { apiClient } from "./apiClient";
import type { CreateTaskInput, ReorderTaskInput, Task, TaskStatus, UpdateTaskInput } from "../types/domain";

const normalizeTasks = (payload: Task[] | { tasks: Task[] }) => (Array.isArray(payload) ? payload : payload.tasks);
const normalizeTask = (payload: Task | { task: Task }) => ("task" in payload ? payload.task : payload);

export const tasksService = {
  listByProject: async (projectId: string) => {
    const response = await apiClient.get<Task[] | { tasks: Task[] }>(`/projects/${projectId}/tasks`);
    return normalizeTasks(response.data);
  },
  create: async (projectId: string, payload: CreateTaskInput) => {
    const response = await apiClient.post<Task | { task: Task }>(`/projects/${projectId}/tasks`, payload);
    return normalizeTask(response.data);
  },
  getById: async (taskId: string) => {
    const response = await apiClient.get<Task | { task: Task }>(`/tasks/${taskId}`);
    return normalizeTask(response.data);
  },
  update: async (taskId: string, payload: UpdateTaskInput) => {
    const response = await apiClient.patch<Task | { task: Task }>(`/tasks/${taskId}`, payload);
    return normalizeTask(response.data);
  },
  remove: async (taskId: string) => {
    const response = await apiClient.delete<{ deleted: boolean }>(`/tasks/${taskId}`);
    return response.data;
  },
  updateStatus: async (taskId: string, status: TaskStatus) => {
    const response = await apiClient.patch<Task | { task: Task }>(`/tasks/${taskId}/status`, { status });
    return normalizeTask(response.data);
  },
  reorder: async (projectId: string, tasks: ReorderTaskInput[]) => {
    const response = await apiClient.patch<Task[] | { tasks: Task[] }>(`/projects/${projectId}/tasks/reorder`, { tasks });
    return normalizeTasks(response.data);
  }
};
