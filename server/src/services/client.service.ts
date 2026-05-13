import { Client } from "../models/client.model.js";
import { assertPlanLimit } from "../utils/planLimits.js";
import { getActiveWorkspaceIds, resolveAccessibleWorkspace } from "./billingAccess.service.js";

type CreateClientInput = {
  workspaceId?: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  notes?: string;
};

const toClientPayload = (client: any) => ({
  id: String(client._id),
  workspace: String(client.workspace),
  name: client.name,
  company: client.company ?? "",
  email: client.email,
  phone: client.phone ?? "",
  notes: client.notes ?? "",
  createdAt: client.createdAt,
  updatedAt: client.updatedAt
});

export const listClientsForUser = async (userId: string) => {
  const workspaceIds = await getActiveWorkspaceIds(userId);
  const clients = await Client.find({
    workspace: {
      $in: workspaceIds
    }
  }).sort({ createdAt: -1 });

  return clients.map(toClientPayload);
};

export const createClientForUser = async (userId: string, input: CreateClientInput) => {
  const workspace = await resolveAccessibleWorkspace(userId, input.workspaceId);
  const clientCount = await Client.countDocuments({
    workspace: workspace._id
  });

  assertPlanLimit(workspace.plan, "clients", clientCount);

  const client = await Client.create({
    workspace: workspace._id,
    name: input.name,
    company: input.company ?? "",
    email: input.email,
    phone: input.phone ?? "",
    notes: input.notes ?? "",
    createdBy: userId
  });

  return toClientPayload(client);
};
