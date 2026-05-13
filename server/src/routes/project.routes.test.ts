import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/project.service.js", () => ({
  createProjectForUser: vi.fn(),
  getProjectForUser: vi.fn(),
  listProjectsForUser: vi.fn()
}));

import { app } from "../app.js";
import { createProjectForUser, getProjectForUser, listProjectsForUser } from "../services/project.service.js";
import { authCookie, seedProjectPayload, testIds } from "../test/fixtures.js";

describe("project routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects project list requests without authentication", async () => {
    const response = await request(app).get("/api/projects");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication required"
    });
  });

  it("lists projects for the authenticated user", async () => {
    vi.mocked(listProjectsForUser).mockResolvedValue([seedProjectPayload]);

    const response = await request(app).get("/api/projects").set("Cookie", [authCookie()]);

    expect(response.status).toBe(200);
    expect(listProjectsForUser).toHaveBeenCalledWith(testIds.user);
    expect(response.body).toMatchObject({
      success: true,
      message: "Projects fetched successfully",
      data: {
        projects: [
          {
            id: testIds.project,
            workspace: testIds.workspace,
            clientId: testIds.client,
            name: "Client portal rebuild"
          }
        ]
      }
    });
  });

  it("rejects invalid project creation payloads with clean validation errors", async () => {
    const response = await request(app)
      .post("/api/projects")
      .set("Cookie", [authCookie()])
      .send({
        clientId: "",
        name: "",
        progress: 150,
        dueDate: "not-a-date"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
    expect(createProjectForUser).not.toHaveBeenCalled();
  });

  it("creates a project for an authenticated user", async () => {
    vi.mocked(createProjectForUser).mockResolvedValue(seedProjectPayload);

    const payload = {
      workspaceId: testIds.workspace,
      clientId: testIds.client,
      name: "Client portal rebuild",
      status: "active",
      dueDate: "2026-06-15",
      progress: 45,
      description: "Rebuild the client portal experience."
    };

    const response = await request(app).post("/api/projects").set("Cookie", [authCookie()]).send(payload);

    expect(response.status).toBe(201);
    expect(createProjectForUser).toHaveBeenCalledWith(testIds.user, payload);
    expect(response.body).toMatchObject({
      success: true,
      message: "Project created successfully",
      data: {
        project: {
          id: testIds.project,
          name: "Client portal rebuild"
        }
      }
    });
  });

  it("fetches one project for an authenticated user", async () => {
    vi.mocked(getProjectForUser).mockResolvedValue(seedProjectPayload);

    const response = await request(app).get(`/api/projects/${testIds.project}`).set("Cookie", [authCookie()]);

    expect(response.status).toBe(200);
    expect(getProjectForUser).toHaveBeenCalledWith(testIds.project, testIds.user);
    expect(response.body.data.project).toMatchObject({
      id: testIds.project,
      clientName: "Aster Labs",
      name: "Client portal rebuild"
    });
  });
});
