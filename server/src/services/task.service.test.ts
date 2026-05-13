import { Types } from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../models/project.model.js", () => ({
  Project: {
    findOne: vi.fn()
  }
}));

vi.mock("../models/task.model.js", () => ({
  Task: {
    find: vi.fn(),
    updateOne: vi.fn()
  }
}));

vi.mock("../models/workspace.model.js", () => ({
  Workspace: {
    findById: vi.fn()
  }
}));

vi.mock("../models/workspaceMember.model.js", () => ({
  WorkspaceMember: {
    find: vi.fn(),
    findOne: vi.fn()
  }
}));

vi.mock("./notification.service.js", () => ({
  notifyNewAssignees: vi.fn(),
  notifyTaskAssigned: vi.fn(),
  notifyTaskStatusChanged: vi.fn()
}));

import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { listProjectTasks, reorderProjectTasks } from "./task.service.js";

const asQuery = <T>(value: T) =>
  ({
    sort: vi.fn().mockResolvedValue(value),
    select: vi.fn().mockResolvedValue(value)
  }) as never;

describe("task service workspace isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not list tasks until the requested project is accessible to the user", async () => {
    const workspaceId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f01");
    const projectId = "665f1c8f4f1f1f1f1f1f1f10";
    const userId = "665f1c8f4f1f1f1f1f1f1f1f";

    vi.mocked(WorkspaceMember.find).mockReturnValue(asQuery([{ workspace: workspaceId }]));
    vi.mocked(Project.findOne).mockReturnValue(asQuery(null));
    vi.mocked(Task.find).mockReturnValue(asQuery([]));

    await expect(listProjectTasks(projectId, userId)).rejects.toThrow("Project not found");
    expect(Task.find).not.toHaveBeenCalled();
  });

  it("does not reorder tasks until the requested project is accessible to the user", async () => {
    const workspaceId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f01");
    const projectId = "665f1c8f4f1f1f1f1f1f1f10";
    const userId = "665f1c8f4f1f1f1f1f1f1f1f";

    vi.mocked(WorkspaceMember.find).mockReturnValue(asQuery([{ workspace: workspaceId }]));
    vi.mocked(Project.findOne).mockReturnValue(asQuery(null));

    await expect(
      reorderProjectTasks(projectId, userId, [
        {
          taskId: "665f1c8f4f1f1f1f1f1f1f20",
          status: "review",
          order: 0
        }
      ])
    ).rejects.toThrow("Project not found");
    expect(Task.updateOne).not.toHaveBeenCalled();
  });
});
