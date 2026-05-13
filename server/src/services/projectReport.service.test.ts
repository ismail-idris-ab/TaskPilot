import { Types } from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../models/comment.model.js", () => ({
  Comment: {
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

vi.mock("../models/workspace.model.js", () => ({
  Workspace: {
    findById: vi.fn()
  }
}));

vi.mock("../models/workspaceMember.model.js", () => ({
  WorkspaceMember: {
    find: vi.fn()
  }
}));

import { Comment } from "../models/comment.model.js";
import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { Workspace } from "../models/workspace.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { getProjectReport } from "./projectReport.service.js";

const asQuery = <T>(value: T) =>
  ({
    sort: vi.fn().mockResolvedValue(value),
    populate: vi.fn().mockResolvedValue(value),
    select: vi.fn().mockResolvedValue(value)
  }) as never;

describe("project report service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("builds an accurate report from persisted project, client, task, and feedback data", async () => {
    const workspaceId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f01");
    const projectId = new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f10");
    const userId = "665f1c8f4f1f1f1f1f1f1f1f";

    vi.mocked(WorkspaceMember.find).mockReturnValue(asQuery([{ workspace: workspaceId }]));
    vi.mocked(Project.findOne).mockReturnValue(
      asQuery({
        _id: projectId,
        workspace: workspaceId,
        name: "Client portal rebuild",
        client: {
          name: "Maya Chen",
          company: "Aster Labs"
        },
        status: "review",
        startDate: new Date("2026-04-01T00:00:00.000Z"),
        dueDate: new Date("2026-05-20T00:00:00.000Z")
      })
    );
    vi.mocked(Workspace.findById).mockReturnValue(asQuery({ plan: "pro" }));
    vi.mocked(Task.find).mockReturnValue(
      asQuery([
        {
          _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f21"),
          title: "Finish dashboard QA",
          status: "completed",
          priority: "high",
          dueDate: new Date("2026-05-01T00:00:00.000Z"),
          updatedAt: new Date("2026-05-04T00:00:00.000Z")
        },
        {
          _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f22"),
          title: "Resolve homepage feedback",
          status: "review",
          priority: "urgent",
          dueDate: new Date("2000-05-09T00:00:00.000Z"),
          updatedAt: new Date("2026-05-05T00:00:00.000Z")
        },
        {
          _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f23"),
          title: "Wire analytics widgets",
          status: "in_progress",
          priority: "medium",
          dueDate: new Date("2026-05-30T00:00:00.000Z"),
          updatedAt: new Date("2026-05-06T00:00:00.000Z")
        }
      ])
    );
    vi.mocked(Comment.find).mockReturnValue(
      asQuery([
        {
          _id: new Types.ObjectId("665f1c8f4f1f1f1f1f1f1f31"),
          author: "Maya Chen",
          body: "Please tighten the mobile spacing before launch.",
          isResolved: false,
          createdAt: new Date("2026-05-08T00:00:00.000Z")
        }
      ])
    );

    const report = await getProjectReport(projectId.toString(), userId);

    expect(report.project).toMatchObject({
      id: projectId.toString(),
      name: "Client portal rebuild",
      clientName: "Aster Labs",
      status: "review",
      startDate: "2026-04-01",
      dueDate: "2026-05-20"
    });
    expect(report.metrics).toEqual({
      totalTasks: 3,
      completedTasks: 1,
      inProgressTasks: 1,
      reviewTasks: 1,
      overdueTasks: 1,
      completionPercentage: 33
    });
    expect(report.recentCompletedTasks).toHaveLength(1);
    expect(report.recentClientFeedback).toHaveLength(1);
    expect(report.blockedOrUrgentTasks.map((task) => task.title)).toEqual(["Resolve homepage feedback"]);
  });
});
