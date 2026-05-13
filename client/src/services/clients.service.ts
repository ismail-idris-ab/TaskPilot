import { apiClient } from "./apiClient";
import type { Client, CreateClientInput } from "../types/domain";

const normalizeClients = (payload: Client[] | { clients: Client[] }) => (Array.isArray(payload) ? payload : payload.clients);
const normalizeClient = (payload: Client | { client: Client }) => ("client" in payload ? payload.client : payload);

export const clientsService = {
  list: async () => {
    const response = await apiClient.get<Client[] | { clients: Client[] }>("/clients");
    return normalizeClients(response.data);
  },
  create: async (payload: CreateClientInput) => {
    const response = await apiClient.post<Client | { client: Client }>("/clients", payload);
    return normalizeClient(response.data);
  }
};
