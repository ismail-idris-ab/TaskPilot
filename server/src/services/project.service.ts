import { Client } from "../models/client.model.js";
import { Project, type ProjectStatus } from "../models/project.model.js";
import { ApiError } from "../utils/apiError.js";
import { assertPlanLimit } from "../utils/planLimits.js";
import { assertObjectId, getActiveWorkspaceIds, resolveAccessibleWorkspace } from "./billingAccess.service.js";

type CreateProjectInput = {
  workspaceId?: string;
  clientId: string;
  name: string;
  status?: ProjectStatus;
  dueDate?: string;
  progress?: number;
  description?: string;
};

const activeProjectStatuses: ProjectStatus[] = ["planning", "active", "review"];

const toProjectPayload = (project: any) => ({
  id: String(project._id),
  workspace: String(project.workspace),
  clientId: String(project.client?._id ?? project.client),
  clientName: project.client?.company || project.client?.name || "Client",
  name: project.name,
  status: project.status,
  dueDate: project.dueDate ? new Date(project.dueDate).toISOString().slice(0, 10) : "",
  progress: project.progress,
  description: project.description ?? "",
  createdAt: project.createdAt,
  updatedAt: project.updatedAt
});

export const listProjectsForUser = async (userId: string) => {
  const workspaceIds = await getActiveWorkspaceIds(userId);
  const projects = await Project.find({
    workspace: {
      $in: workspaceIds
    }
  })
    .populate("client", "name company")
    .sort({ createdAt: -1 });

  return projects.map(toProjectPayload);
};

export const createProjectForUser = async (userId: string, input: CreateProjectInput) => {
  assertObjectId(input.clientId, "client");
  const workspace = await resolveAccessibleWorkspace(userId, input.workspaceId);
  const client = await Client.findOne({
    _id: input.clientId,
    workspace: workspace._id
  });

  if (!client) {
    throw new ApiError(404, "Client not found");
  }

  const status = input.status ?? "planning";

  if (activeProjectStatuses.includes(status)) {
    const activeProjectCount = await Project.countDocuments({
      workspace: workspace._id,
      status: {
        $in: activeProjectStatuses
      }
    });

    assertPlanLimit(workspace.plan, "activeProjects", activeProjectCount);
  }

  const project = await Project.create({
    workspace: workspace._id,
    client: client._id,
    name: input.name,
    status,
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
    progress: input.progress ?? 0,
    description: input.description ?? "",
    createdBy: userId
  });

  await project.populate("client", "name company");

  return toProjectPayload(project);
};

export const getProjectForUser = async (projectId: string, userId: string) => {
  assertObjectId(projectId, "project");
  const workspaceIds = await getActiveWorkspaceIds(userId);
  const project = await Project.findOne({
    _id: projectId,
    workspace: {
      $in: workspaceIds
    }
  }).populate("client", "name company");

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return toProjectPayload(project);
};
