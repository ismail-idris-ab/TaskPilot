import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../models/workspaceMember.model.js", () => ({
  WorkspaceMember: {
    findOne: vi.fn()
  }
}));

vi.mock("../services/workspace.service.js", () => ({
  createWorkspaceForUser: vi.fn(),
  getWorkspaceById: vi.fn(),
  listWorkspacesForUser: vi.fn(),
  removeWorkspaceMember: vi.fn(),
  updateWorkspaceName: vi.fn()
}));

import { app } from "../app.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { getWorkspaceById, updateWorkspaceName } from "../services/workspace.service.js";
import { authCookie, testIds } from "../test/fixtures.js";

describe("workspace route permissions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("denies access when the authenticated user is not an active workspace member", async () => {
    vi.mocked(WorkspaceMember.findOne).mockResolvedValue(null);

    const response = await request(app).get(`/api/workspaces/${testIds.workspace}`).set("Cookie", [authCookie()]);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Workspace access denied"
    });
    expect(getWorkspaceById).not.toHaveBeenCalled();
  });

  it("denies owner-only workspace updates for non-owner members", async () => {
    vi.mocked(WorkspaceMember.findOne).mockResolvedValue({
      _id: testIds.member,
      role: "member",
      status: "active"
    } as never);

    const response = await request(app)
      .patch(`/api/workspaces/${testIds.workspace}`)
      .set("Cookie", [authCookie()])
      .send({
        name: "Launch Studio"
      });

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Workspace permission denied"
    });
    expect(updateWorkspaceName).not.toHaveBeenCalled();
  });
});
