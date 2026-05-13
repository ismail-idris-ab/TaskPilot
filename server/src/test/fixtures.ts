import { AUTH_COOKIE_NAME } from "../config/auth.js";
import { signAuthToken } from "../utils/jwt.js";

export const testIds = {
  user: "665f1c8f4f1f1f1f1f1f1f1f",
  workspace: "665f1c8f4f1f1f1f1f1f1f01",
  client: "665f1c8f4f1f1f1f1f1f1f02",
  project: "665f1c8f4f1f1f1f1f1f1f10",
  task: "665f1c8f4f1f1f1f1f1f1f20",
  member: "665f1c8f4f1f1f1f1f1f1f30"
};

export const testJwtSecret = "test-jwt-secret-with-enough-length";

export const createTestToken = (overrides: Partial<{ userId: string; role: "owner" | "admin" | "member" | "client" }> = {}) =>
  signAuthToken(
    {
      userId: overrides.userId ?? testIds.user,
      role: overrides.role ?? "owner"
    },
    testJwtSecret
  );

export const authCookie = (token = createTestToken()) => `${AUTH_COOKIE_NAME}=${token}`;

export const seedProjectPayload = {
  id: testIds.project,
  workspace: testIds.workspace,
  clientId: testIds.client,
  clientName: "Aster Labs",
  name: "Client portal rebuild",
  status: "active",
  dueDate: "2026-06-15",
  progress: 45,
  description: "Rebuild the client portal experience.",
  createdAt: new Date("2026-05-01T00:00:00.000Z"),
  updatedAt: new Date("2026-05-10T00:00:00.000Z")
};
