import { Types } from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../models/clientPortalInvite.model.js", () => ({
  ClientPortalInvite: {
    findOne: vi.fn()
  }
}));

vi.mock("../models/comment.model.js", () => ({
  Comment: {
    create: vi.fn(),
    find: vi.fn()
  }
}));

vi.mock("../models/project.model.js", () => ({
  Project: {
    findOne: vi.fn()
  }
}));

vi.mock("../models/task.model.js", () => ({
  Task: {
    find: vi.fn()
  }
}));

vi.mock("./notification.service.js", () => ({
  notifyProjectClientFeedbackAdded: vi.fn()
}));

import { ClientPortalInvite } from "../models/clientPortalInvite.model.js";
import { Comment } from "../models/comment.model.js";
import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { createClientPortalComment, getClientPortalByToken } from "./clientPortal.service.js";

const asQuery = <T>(value: T) =>
  ({
    sort: vi.fn().mockResolvedValue(value),
    select: vi.fn().mockResolvedValue(value)
  }) as never;

describe("client portal service security", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exposes only safe public fields for portal invites, tasks, and feedback", async () => {
    const workspaceId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f01");
    const projectId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f10");
    const token = "a".repeat(64);

    vi.mocked(ClientPortalInvite.findOne).mockResolvedValue({
      _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f40"),
      workspace: workspaceId,
      project: projectId,
      client: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f41"),
      email: "client@example.com",
      token,
      status: "active",
      expiresAt: new Date("2026-05-30T00:00:00.000Z"),
      createdBy: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f42")
    } as never);
    vi.mocked(Project.findOne).mockReturnValue(
      asQuery({
        _id: projectId,
        name: "Website refresh",
        description: "Public-facing project summary",
        status: "in_progress",
        progress: 45,
        dueDate: new Date("2026-06-15T00:00:00.000Z")
      })
    );
    vi.mocked(Task.find).mockReturnValue(
      asQuery([
        {
          _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f50"),
          workspace: workspaceId,
          project: projectId,
          title: "Approve homepage",
          status: "review",
          createdBy: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f42")
        }
      ])
    );
    vi.mocked(Comment.find).mockReturnValue(
      asQuery([
        {
          _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f60"),
          workspace: workspaceId,
          project: projectId,
          task: null,
          author: "Client",
          body: "Looks good.",
          type: "client_feedback",
          isResolved: false,
          createdAt: new Date("2026-05-12T00:00:00.000Z"),
          updatedAt: new Date("2026-05-12T01:00:00.000Z")
        }
      ])
    );

    const portal = await getClientPortalByToken(token);

    expect(portal.invite).not.toHaveProperty("id");
    expect(portal.invite).not.toHaveProperty("workspace");
    expect(portal.invite).not.toHaveProperty("project");
    expect(portal.invite).not.toHaveProperty("client");
    expect(portal.invite).not.toHaveProperty("email");
    expect(portal.invite).not.toHaveProperty("token");
    expect(portal.project).not.toHaveProperty("id");
    expect(portal.tasks.awaitingReview[0]).toEqual({
      title: "Approve homepage"
    });
    expect(portal.comments[0]).not.toHaveProperty("workspace");
    expect(portal.comments[0]).not.toHaveProperty("project");
    expect(portal.comments[0]).not.toHaveProperty("task");
    expect(portal.comments[0]).not.toHaveProperty("type");
    expect(portal.comments[0]).not.toHaveProperty("updatedAt");
  });

  it("returns a safe payload when public portal feedback is created", async () => {
    const workspaceId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f01");
    const projectId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f10");
    const token = "b".repeat(64);

    vi.mocked(ClientPortalInvite.findOne).mockResolvedValue({
      workspace: workspaceId,
      project: projectId,
      email: "client@example.com",
      status: "active",
      expiresAt: new Date("2026-05-30T00:00:00.000Z")
    } as never);
    vi.mocked(Comment.create).mockResolvedValue({
      _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f60"),
      workspace: workspaceId,
      project: projectId,
      task: null,
      author: "Client",
      body: "Please update the logo.",
      type: "client_feedback",
      isResolved: false,
      createdAt: new Date("2026-05-12T00:00:00.000Z"),
      updatedAt: new Date("2026-05-12T01:00:00.000Z")
    } as never);

    const comment = await createClientPortalComment(token, {
      author: "Client",
      body: "Please update the logo."
    });

    expect(comment).toEqual({
      id: "665f1c8f4f1f1f1f1f1f1f60",
      author: "Client",
      body: "Please update the logo.",
      isResolved: false,
      createdAt: new Date("2026-05-12T00:00:00.000Z")
    });
  });
});
