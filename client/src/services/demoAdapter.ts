import type { AxiosAdapter, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios";

import { planLimitMessages } from "../lib/plans";
import type {
  Attachment,
  Client,
  ClientPortal,
  ClientPortalInvite,
  Comment,
  CreateClientInput,
  CreateCommentInput,
  CreateClientPortalInviteInput,
  CreatePortalCommentInput,
  CreateProjectInput,
  CreateTaskInput,
  Notification,
  Project,
  ProjectReport,
  PlanKey,
  ReorderTaskInput,
  Task,
  UpdateTaskInput,
  Workspace
} from "../types/domain";

type DemoData = {
  attachments: Attachment[];
  clients: Client[];
  comments: Comment[];
  invites: ClientPortalInvite[];
  notifications: Notification[];
  projects: Project[];
  tasks: Task[];
  workspaces: Workspace[];
};

const STORAGE_KEY = "taskpilot.demo.v1";

const now = () => new Date().toISOString();

const seedData = (): DemoData => ({
  attachments: [],
  clients: [
    {
      id: "client-aster",
      name: "Maya Chen",
      company: "Aster Labs",
      email: "maya@asterlabs.test",
      phone: "+1 555 0108",
      notes: "Prefers weekly Friday demos.",
      createdAt: now()
    },
    {
      id: "client-brightdesk",
      name: "Owen Patel",
      company: "BrightDesk",
      email: "owen@brightdesk.test",
      phone: "+1 555 0142",
      notes: "Billing dashboard stakeholder.",
      createdAt: now()
    }
  ],
  comments: [
    {
      id: "comment-internal-launch",
      workspace: "workspace-northstar",
      project: "project-portal",
      task: null,
      author: "Alex Morgan",
      body: "Internal launch note",
      type: "internal",
      isResolved: false,
      createdAt: now(),
      updatedAt: now()
    },
    {
      id: "comment-client-copy",
      workspace: "workspace-northstar",
      project: "project-portal",
      task: null,
      author: "Maya Chen",
      body: "Please keep the approval history easy to scan before launch.",
      type: "client_feedback",
      isResolved: false,
      createdAt: now(),
      updatedAt: now()
    }
  ],
  invites: [],
  notifications: [
    {
      id: "notification-task-assigned",
      workspace: "workspace-northstar",
      user: "user-1",
      type: "task_assigned",
      title: "Task assigned",
      message: "You were assigned to Map existing client approval flows.",
      link: "/projects/project-portal",
      isRead: false,
      createdAt: now()
    },
    {
      id: "notification-client-feedback",
      workspace: "workspace-northstar",
      user: "user-1",
      type: "client_feedback_added",
      title: "Client feedback received",
      message: "Aster Labs added feedback on the client portal rebuild.",
      link: "/projects/project-portal",
      isRead: false,
      createdAt: now()
    },
    {
      id: "notification-overdue-task",
      workspace: "workspace-northstar",
      user: "user-1",
      type: "task_overdue",
      title: "Task overdue",
      message: "Prepare usage export handoff is past its due date.",
      link: "/projects/project-dashboard",
      isRead: false,
      createdAt: now()
    }
  ],
  projects: [
    {
      id: "project-portal",
      name: "Client portal rebuild",
      clientId: "client-aster",
      clientName: "Aster Labs",
      status: "active",
      dueDate: "2026-06-12",
      progress: 68,
      description: "Rebuild the client-facing delivery portal with approvals, files, and project status.",
      createdAt: now()
    },
    {
      id: "project-dashboard",
      name: "Subscription dashboard",
      clientId: "client-brightdesk",
      clientName: "BrightDesk",
      status: "review",
      dueDate: "2026-05-28",
      progress: 82,
      description: "Operational dashboard for plan upgrades, payment state, and usage metrics.",
      createdAt: now()
    },
    {
      id: "project-launch",
      name: "Brand site launch",
      clientId: "client-aster",
      clientName: "Aster Labs",
      status: "completed",
      dueDate: "2026-05-03",
      progress: 100,
      description: "Launch campaign site and handoff CMS training.",
      createdAt: now()
    }
  ],
  tasks: [
    {
      id: "task-discovery",
      workspace: "workspace-northstar",
      project: "project-portal",
      title: "Map existing client approval flows",
      description: "Collect the current file approval, feedback, and signoff states before rebuilding the portal.",
      status: "backlog",
      priority: "medium",
      assignees: ["user-1"],
      dueDate: "2026-05-20",
      order: 0,
      createdBy: "user-1",
      createdAt: now(),
      updatedAt: now()
    },
    {
      id: "task-feedback",
      workspace: "workspace-northstar",
      project: "project-portal",
      title: "Design feedback capture states",
      description: "Create the statuses and empty states for client comments, approvals, and revision requests.",
      status: "todo",
      priority: "high",
      assignees: ["user-1"],
      dueDate: "2026-05-25",
      order: 0,
      createdBy: "user-1",
      createdAt: now(),
      updatedAt: now()
    },
    {
      id: "task-file-handoff",
      workspace: "workspace-northstar",
      project: "project-dashboard",
      title: "Prepare usage export handoff",
      description: "Package the usage CSV export and document the support workflow.",
      status: "review",
      priority: "low",
      assignees: ["user-1"],
      dueDate: "2026-05-18",
      order: 0,
      createdBy: "user-1",
      createdAt: now(),
      updatedAt: now()
    }
  ],
  workspaces: [
    {
      id: "workspace-northstar",
      name: "Northstar Studio",
      role: "owner",
      plan: "agency",
      projectCount: 3,
      members: [
        {
          id: "member-alex",
          name: "Alex Morgan",
          email: "alex@example.com",
          role: "owner",
          status: "active",
          joinedAt: now()
        },
        {
          id: "member-jamie",
          name: "Jamie Rivera",
          email: "jamie@northstar.test",
          role: "member",
          status: "active",
          joinedAt: now()
        },
        {
          id: "member-client",
          name: "Maya Chen",
          email: "maya@asterlabs.test",
          role: "client",
          status: "invited",
          joinedAt: now()
        }
      ],
      branding: {
        brandColor: "#0f766e",
        removeTaskPilotBranding: false
      }
    },
    {
      id: "workspace-sidecar",
      name: "Sidecar Builds",
      role: "admin",
      plan: "pro",
      projectCount: 4,
      members: [
        {
          id: "member-sidecar-alex",
          name: "Alex Morgan",
          email: "alex@example.com",
          role: "admin",
          status: "active",
          joinedAt: now()
        }
      ],
      branding: {
        brandColor: "#7c3aed",
        removeTaskPilotBranding: false
      }
    }
  ]
});

const readData = (): DemoData => {
  const seeded = seedData();

  if (typeof window === "undefined") {
    return seeded;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  const parsed = JSON.parse(stored) as Partial<DemoData>;

  return {
    ...seeded,
    ...parsed,
    clients: parsed.clients ?? seeded.clients,
    attachments: parsed.attachments ?? seeded.attachments,
    comments: parsed.comments ?? seeded.comments,
    invites: parsed.invites ?? seeded.invites,
    notifications: parsed.notifications ?? seeded.notifications,
    projects: parsed.projects ?? seeded.projects,
    tasks: parsed.tasks ?? seeded.tasks,
    workspaces: parsed.workspaces ?? seeded.workspaces
  };
};

const writeData = (data: DemoData) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
};

const parseBody = <T>(data: unknown): T => {
  if (typeof data === "string") {
    return JSON.parse(data) as T;
  }

  return data as T;
};

const addNotification = (
  data: DemoData,
  notification: Omit<Notification, "id" | "isRead" | "createdAt" | "user">
) => {
  data.notifications = [
    {
      id: `notification-${crypto.randomUUID()}`,
      user: "user-1",
      isRead: false,
      createdAt: now(),
      ...notification
    },
    ...data.notifications
  ];
};

const dashboardOverview = (data: DemoData) => ({
  totalProjects: data.projects.length,
  activeProjects: data.projects.filter((project) => project.status === "active" || project.status === "review").length,
  completedProjects: data.projects.filter((project) => project.status === "completed").length,
  totalClients: data.clients.length,
  recentProjects: [...data.projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4)
});

const sortTasks = (tasks: Task[]) => [...tasks].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));

const currentPlan = (data: DemoData): PlanKey => data.workspaces[0]?.plan ?? "free";

const isFreePlan = (data: DemoData) => currentPlan(data) === "free";

const rejectWithUpgrade = (config: AxiosRequestConfig, message: string) =>
  Promise.reject(response(config, 402, { message }));

const activeProjects = (projects: Project[]) =>
  projects.filter((project) => ["planning", "active", "review"].includes(project.status)).length;

const isTaskOverdue = (task: Task) =>
  Boolean(task.dueDate) && task.status !== "completed" && new Date(task.dueDate).getTime() < Date.now();

const taskSummary = (task: Task) => ({
  id: task.id,
  title: task.title,
  status: task.status,
  priority: task.priority,
  dueDate: task.dueDate,
  completedAt: task.status === "completed" ? task.updatedAt : undefined
});

const buildProjectReport = (data: DemoData, projectId: string): ProjectReport => {
  const project = data.projects.find((item) => item.id === projectId);

  if (!project) {
    throw response({ url: `/projects/${projectId}/report` }, 404, { message: "Project not found" });
  }

  const tasks = data.tasks.filter((task) => task.project === projectId);
  const completedTasks = tasks.filter((task) => task.status === "completed");
  const inProgressTasks = tasks.filter((task) => task.status === "in_progress");
  const reviewTasks = tasks.filter((task) => task.status === "review");
  const overdueTasks = tasks.filter(isTaskOverdue);
  const clientFeedback = data.comments
    .filter((comment) => comment.project === projectId && comment.type === "client_feedback")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    project: {
      id: project.id,
      name: project.name,
      clientName: project.clientName,
      status: project.status,
      startDate: project.createdAt.slice(0, 10),
      dueDate: project.dueDate
    },
    metrics: {
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      inProgressTasks: inProgressTasks.length,
      reviewTasks: reviewTasks.length,
      overdueTasks: overdueTasks.length,
      completionPercentage: tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : project.progress
    },
    recentCompletedTasks: completedTasks
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 5)
      .map(taskSummary),
    recentClientFeedback: clientFeedback.slice(0, 5).map((comment) => ({
      id: comment.id,
      author: comment.author,
      authorName: comment.authorName,
      body: comment.body,
      isResolved: comment.isResolved,
      createdAt: comment.createdAt
    })),
    blockedOrUrgentTasks: tasks
      .filter((task) => task.priority === "urgent" || isTaskOverdue(task))
      .slice(0, 8)
      .map(taskSummary)
  };
};

const portalForInvite = (data: DemoData, invite: ClientPortalInvite): ClientPortal => {
  const project = data.projects.find((item) => item.id === invite.project);
  const projectTasks = data.tasks.filter((task) => task.project === invite.project);
  const comments = data.comments
    .filter((comment) => comment.project === invite.project && comment.type === "client_feedback")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (!project) {
    throw response({ url: `/client-portal/${invite.token}` }, 404, { message: "Project not found" });
  }

  return {
    invite,
    project: {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      progress: project.progress,
      dueDate: project.dueDate
    },
    tasks: {
      completed: projectTasks.filter((task) => task.status === "completed").map(({ id, title }) => ({ id, title })),
      inProgress: projectTasks.filter((task) => task.status === "in_progress").map(({ id, title }) => ({ id, title })),
      awaitingReview: projectTasks.filter((task) => task.status === "review").map(({ id, title }) => ({ id, title }))
    },
    comments
  };
};

const response = <T>(config: AxiosRequestConfig, status: number, data: T): AxiosResponse<T> => ({
  config: config as InternalAxiosRequestConfig,
  data,
  headers: {},
  status,
  statusText: status >= 400 ? "Error" : "OK"
});

export const demoAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => window.setTimeout(resolve, 40));

  const data = readData();
  const method = (config.method ?? "get").toLowerCase();
  const url = config.url ?? "";

  if (method === "get" && url === "/dashboard/overview") {
    return response(config, 200, dashboardOverview(data));
  }

  if (method === "get" && url === "/workspaces") {
    return response(config, 200, data.workspaces);
  }

  if (method === "patch" && url.match(/^\/workspaces\/[^/]+$/)) {
    const workspaceId = url.split("/")[2];
    const payload = parseBody<{ name: string }>(config.data);
    const workspace = data.workspaces.find((item) => item.id === workspaceId);

    if (!workspace) {
      return Promise.reject(response(config, 404, { message: "Workspace not found" }));
    }

    if (workspace.role !== "owner") {
      return Promise.reject(response(config, 403, { message: "Workspace owner permission required" }));
    }

    const updatedWorkspace = {
      ...workspace,
      name: payload.name
    };
    data.workspaces = data.workspaces.map((item) => (item.id === workspaceId ? updatedWorkspace : item));
    writeData(data);
    return response(config, 200, updatedWorkspace);
  }

  if (method === "delete" && url.match(/^\/workspaces\/[^/]+\/members\/[^/]+$/)) {
    const [, , workspaceId, , memberId] = url.split("/");
    const workspace = data.workspaces.find((item) => item.id === workspaceId);

    if (!workspace) {
      return Promise.reject(response(config, 404, { message: "Workspace not found" }));
    }

    if (workspace.role !== "owner") {
      return Promise.reject(response(config, 403, { message: "Workspace owner permission required" }));
    }

    const member = workspace.members?.find((item) => item.id === memberId);

    if (!member || member.role === "owner") {
      return Promise.reject(response(config, 400, { message: "Workspace member cannot be removed" }));
    }

    const updatedWorkspace = {
      ...workspace,
      members: workspace.members?.filter((item) => item.id !== memberId)
    };
    data.workspaces = data.workspaces.map((item) => (item.id === workspaceId ? updatedWorkspace : item));
    writeData(data);
    return response(config, 200, { id: memberId, status: "removed" });
  }

  if (method === "get" && url === "/notifications") {
    const overdueNotifications = data.tasks
      .filter((task) => isTaskOverdue(task) && !data.notifications.some((notification) => notification.type === "task_overdue" && notification.link === `/projects/${task.project}` && notification.message.includes(task.title)))
      .map((task) => ({
        workspace: task.workspace,
        type: "task_overdue" as const,
        title: "Task overdue",
        message: `${task.title} is past its due date.`,
        link: `/projects/${task.project}`
      }));

    overdueNotifications.forEach((notification) => addNotification(data, notification));
    if (overdueNotifications.length) {
      writeData(data);
    }

    return response(
      config,
      200,
      [...data.notifications].sort((a, b) => Number(a.isRead) - Number(b.isRead) || b.createdAt.localeCompare(a.createdAt))
    );
  }

  if (method === "patch" && url === "/notifications/read-all") {
    data.notifications = data.notifications.map((notification) => ({ ...notification, isRead: true }));
    writeData(data);
    return response(config, 200, data.notifications);
  }

  if (method === "patch" && url.match(/^\/notifications\/[^/]+\/read$/)) {
    const notificationId = url.split("/")[2];
    data.notifications = data.notifications.map((notification) =>
      notification.id === notificationId ? { ...notification, isRead: true } : notification
    );
    writeData(data);
    return response(
      config,
      200,
      data.notifications.find((notification) => notification.id === notificationId)
    );
  }

  if (method === "get" && url === "/clients") {
    return response(config, 200, data.clients);
  }

  if (method === "post" && url === "/clients") {
    if (isFreePlan(data) && data.clients.length >= 2) {
      return rejectWithUpgrade(config, planLimitMessages.clients);
    }

    const payload = parseBody<CreateClientInput>(config.data);
    const client: Client = {
      id: `client-${crypto.randomUUID()}`,
      createdAt: now(),
      ...payload
    };
    data.clients = [client, ...data.clients];
    writeData(data);
    return response(config, 201, client);
  }

  if (method === "get" && url === "/projects") {
    return response(config, 200, data.projects);
  }

  if (method === "post" && url === "/projects") {
    const payload = parseBody<CreateProjectInput>(config.data);
    const nextStatus = payload.status ?? "planning";

    if (isFreePlan(data) && ["planning", "active", "review"].includes(nextStatus) && activeProjects(data.projects) >= 2) {
      return rejectWithUpgrade(config, planLimitMessages.activeProjects);
    }

    const client = data.clients.find((item) => item.id === payload.clientId) ?? data.clients[0];
    const project: Project = {
      id: `project-${crypto.randomUUID()}`,
      clientName: client?.company ?? "Unassigned client",
      createdAt: now(),
      ...payload
    };
    data.projects = [project, ...data.projects];
    data.workspaces = data.workspaces.map((workspace, index) =>
      index === 0 ? { ...workspace, projectCount: workspace.projectCount + 1 } : workspace
    );
    writeData(data);
    return response(config, 201, project);
  }

  if (method === "get" && url.match(/^\/projects\/[^/]+\/report$/)) {
    if (isFreePlan(data)) {
      return rejectWithUpgrade(config, planLimitMessages.reports);
    }

    const projectId = url.split("/")[2];

    return response(config, 200, buildProjectReport(data, projectId));
  }

  if (method === "post" && url.match(/^\/projects\/[^/]+\/client-portal\/invite$/)) {
    if (isFreePlan(data)) {
      return rejectWithUpgrade(config, planLimitMessages.clientPortal);
    }

    const projectId = url.split("/")[2];
    const payload = parseBody<CreateClientPortalInviteInput>(config.data);
    const invite: ClientPortalInvite = {
      id: `invite-${crypto.randomUUID()}`,
      workspace: payload.workspaceId,
      project: projectId,
      client: payload.clientId,
      email: payload.email,
      token: crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, ""),
      status: "active",
      expiresAt: new Date(Date.now() + (payload.expiresInDays ?? 14) * 24 * 60 * 60 * 1000).toISOString(),
      createdBy: "user-1",
      createdAt: now()
    };
    data.invites = [invite, ...data.invites];
    writeData(data);
    return response(config, 201, invite);
  }

  if (method === "get" && url.match(/^\/client-portal\/[^/]+$/)) {
    const token = url.split("/")[2];
    const invite = data.invites.find((item) => item.token === token && item.status === "active");

    if (!invite || new Date(invite.expiresAt).getTime() <= Date.now()) {
      return Promise.reject(response(config, 404, { message: "Client portal invite not found" }));
    }

    return response(config, 200, portalForInvite(data, invite));
  }

  if (method === "post" && url.match(/^\/client-portal\/[^/]+\/comments$/)) {
    const token = url.split("/")[2];
    const invite = data.invites.find((item) => item.token === token && item.status === "active");

    if (!invite || new Date(invite.expiresAt).getTime() <= Date.now()) {
      return Promise.reject(response(config, 404, { message: "Client portal invite not found" }));
    }

    const payload = parseBody<CreatePortalCommentInput>(config.data);
    const comment: Comment = {
      id: `comment-${crypto.randomUUID()}`,
      workspace: invite.workspace,
      project: invite.project,
      task: null,
      author: payload.author ?? invite.email,
      authorName: payload.author ?? invite.email,
      body: payload.body,
      type: "client_feedback",
      isResolved: false,
      createdAt: now(),
      updatedAt: now()
    };
    data.comments = [comment, ...data.comments];
    addNotification(data, {
      workspace: invite.workspace,
      type: "client_feedback_added",
      title: "Client feedback received",
      message: `${comment.authorName} added feedback to a client portal.`,
      link: `/projects/${invite.project}`
    });
    writeData(data);
    return response(config, 201, comment);
  }

  if (method === "get" && url.match(/^\/tasks\/[^/]+\/comments$/)) {
    const taskId = url.split("/")[2];

    return response(
      config,
      200,
      data.comments
        .filter((comment) => comment.task === taskId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    );
  }

  if (method === "get" && url.match(/^\/tasks\/[^/]+\/attachments$/)) {
    const taskId = url.split("/")[2];

    return response(
      config,
      200,
      data.attachments
        .filter((attachment) => attachment.task === taskId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    );
  }

  if (method === "post" && url.match(/^\/tasks\/[^/]+\/attachments$/)) {
    const taskId = url.split("/")[2];
    const task = data.tasks.find((item) => item.id === taskId);
    const file = config.data instanceof FormData ? (config.data.get("file") as File | null) : null;

    if (!task) {
      return Promise.reject(response(config, 404, { message: "Task not found" }));
    }

    if (!file) {
      return Promise.reject(response(config, 400, { message: "Attachment file is required" }));
    }

    const attachment: Attachment = {
      id: `attachment-${crypto.randomUUID()}`,
      workspace: task.workspace,
      project: task.project,
      task: task.id,
      uploadedBy: "user-1",
      fileName: file.name,
      fileUrl: `https://res.cloudinary.com/taskpilot-demo/raw/upload/taskpilot/attachments/${encodeURIComponent(file.name)}`,
      fileType: file.type || "application/octet-stream",
      fileSize: file.size,
      cloudinaryPublicId: `taskpilot/attachments/${file.name}`,
      createdAt: now()
    };

    data.attachments = [attachment, ...data.attachments];
    writeData(data);
    return response(config, 201, attachment);
  }

  if (method === "post" && url.match(/^\/tasks\/[^/]+\/comments$/)) {
    const taskId = url.split("/")[2];
    const task = data.tasks.find((item) => item.id === taskId);
    const payload = parseBody<CreateCommentInput>(config.data);

    if (!task) {
      return Promise.reject(response(config, 404, { message: "Task not found" }));
    }

    const comment: Comment = {
      id: `comment-${crypto.randomUUID()}`,
      workspace: task.workspace,
      project: task.project,
      task: task.id,
      author: "user-1",
      authorName: "Alex Morgan",
      body: payload.body,
      type: payload.type ?? "internal",
      isResolved: false,
      createdAt: now(),
      updatedAt: now()
    };
    data.comments = [...data.comments, comment];
    addNotification(data, {
      workspace: task.workspace,
      type: comment.type === "client_feedback" ? "client_feedback_added" : "comment_added",
      title: comment.type === "client_feedback" ? "Client feedback received" : "Comment added",
      message:
        comment.type === "client_feedback"
          ? `New client feedback was added to ${task.title}.`
          : `A new comment was added to ${task.title}.`,
      link: `/projects/${task.project}`
    });
    writeData(data);
    return response(config, 201, comment);
  }

  if (method === "get" && url.match(/^\/projects\/[^/]+\/tasks$/)) {
    const projectId = url.split("/")[2];

    return response(config, 200, sortTasks(data.tasks.filter((task) => task.project === projectId)));
  }

  if (method === "post" && url.match(/^\/projects\/[^/]+\/tasks$/)) {
    if (isFreePlan(data) && data.tasks.length >= 20) {
      return rejectWithUpgrade(config, planLimitMessages.tasks);
    }

    const projectId = url.split("/")[2];
    const payload = parseBody<CreateTaskInput>(config.data);
    const status = payload.status ?? "backlog";
    const task: Task = {
      id: `task-${crypto.randomUUID()}`,
      workspace: "workspace-northstar",
      project: projectId,
      title: payload.title,
      description: payload.description ?? "",
      status,
      priority: payload.priority ?? "medium",
      assignees: payload.assignees ?? [],
      dueDate: payload.dueDate ?? "",
      order: data.tasks.filter((item) => item.project === projectId && item.status === status).length,
      createdBy: "user-1",
      createdAt: now(),
      updatedAt: now()
    };
    data.tasks = [task, ...data.tasks];
    if (task.assignees.includes("user-1")) {
      addNotification(data, {
        workspace: task.workspace,
        type: "task_assigned",
        title: "Task assigned",
        message: `You were assigned to ${task.title}.`,
        link: `/projects/${task.project}`
      });
    }
    writeData(data);
    return response(config, 201, task);
  }

  if (method === "patch" && url.match(/^\/projects\/[^/]+\/tasks\/reorder$/)) {
    const projectId = url.split("/")[2];
    const payload = parseBody<{ tasks: ReorderTaskInput[] }>(config.data);
    data.tasks = data.tasks.map((task) => {
      const update = payload.tasks.find((item) => item.taskId === task.id);
      return update && task.project === projectId
        ? { ...task, status: update.status, order: update.order, updatedAt: now() }
        : task;
    });
    writeData(data);
    return response(config, 200, sortTasks(data.tasks.filter((task) => task.project === projectId)));
  }

  if (method === "get" && url.match(/^\/tasks\/[^/]+$/)) {
    const taskId = url.split("/")[2];
    const task = data.tasks.find((item) => item.id === taskId);

    if (!task) {
      return Promise.reject(response(config, 404, { message: "Task not found" }));
    }

    return response(config, 200, task);
  }

  if (method === "patch" && url.match(/^\/tasks\/[^/]+$/)) {
    const taskId = url.split("/")[2];
    const payload = parseBody<UpdateTaskInput>(config.data);
    const task = data.tasks.find((item) => item.id === taskId);

    if (!task) {
      return Promise.reject(response(config, 404, { message: "Task not found" }));
    }

    const updatedTask: Task = {
      ...task,
      ...payload,
      description: payload.description ?? task.description,
      dueDate: payload.dueDate ?? task.dueDate,
      assignees: payload.assignees ?? task.assignees,
      updatedAt: now()
    };
    data.tasks = data.tasks.map((item) => (item.id === taskId ? updatedTask : item));
    writeData(data);
    return response(config, 200, updatedTask);
  }

  if (method === "delete" && url.match(/^\/tasks\/[^/]+$/)) {
    const taskId = url.split("/")[2];
    data.tasks = data.tasks.filter((task) => task.id !== taskId);
    data.comments = data.comments.filter((comment) => comment.task !== taskId);
    data.attachments = data.attachments.filter((attachment) => attachment.task !== taskId);
    writeData(data);
    return response(config, 200, { deleted: true });
  }

  if (method === "delete" && url.match(/^\/attachments\/[^/]+$/)) {
    const attachmentId = url.split("/")[2];
    data.attachments = data.attachments.filter((attachment) => attachment.id !== attachmentId);
    writeData(data);
    return response(config, 200, { deleted: true });
  }

  if (method === "patch" && url.match(/^\/tasks\/[^/]+\/status$/)) {
    const taskId = url.split("/")[2];
    const payload = parseBody<{ status: Task["status"] }>(config.data);
    const task = data.tasks.find((item) => item.id === taskId);

    if (!task) {
      return Promise.reject(response(config, 404, { message: "Task not found" }));
    }

    const updatedTask = {
      ...task,
      status: payload.status,
      order: data.tasks.filter((item) => item.project === task.project && item.status === payload.status).length,
      updatedAt: now()
    };
    data.tasks = data.tasks.map((item) => (item.id === taskId ? updatedTask : item));
    addNotification(data, {
      workspace: task.workspace,
      type: "task_status_changed",
      title: "Task status changed",
      message: `${task.title} moved to ${payload.status.replace("_", " ")}.`,
      link: `/projects/${task.project}`
    });
    const projectTasks = data.tasks.filter((item) => item.project === task.project);
    if (projectTasks.length && projectTasks.every((item) => item.status === "completed")) {
      data.projects = data.projects.map((project) =>
        project.id === task.project ? { ...project, status: "completed", progress: 100 } : project
      );
      addNotification(data, {
        workspace: task.workspace,
        type: "project_completed",
        title: "Project completed",
        message: "A project reached 100% task completion.",
        link: `/projects/${task.project}`
      });
    }
    writeData(data);
    return response(config, 200, updatedTask);
  }

  if (method === "patch" && url.match(/^\/comments\/[^/]+$/)) {
    const commentId = url.split("/")[2];
    const payload = parseBody<Partial<CreateCommentInput> & { isResolved?: boolean }>(config.data);
    const comment = data.comments.find((item) => item.id === commentId);

    if (!comment) {
      return Promise.reject(response(config, 404, { message: "Comment not found" }));
    }

    const updatedComment: Comment = {
      ...comment,
      ...payload,
      updatedAt: now()
    };
    data.comments = data.comments.map((item) => (item.id === commentId ? updatedComment : item));
    writeData(data);
    return response(config, 200, updatedComment);
  }

  if (method === "delete" && url.match(/^\/comments\/[^/]+$/)) {
    const commentId = url.split("/")[2];
    data.comments = data.comments.filter((comment) => comment.id !== commentId);
    writeData(data);
    return response(config, 200, { deleted: true });
  }

  if (method === "patch" && url.match(/^\/comments\/[^/]+\/resolve$/)) {
    const commentId = url.split("/")[2];
    const payload = parseBody<{ isResolved?: boolean }>(config.data);
    const comment = data.comments.find((item) => item.id === commentId);

    if (!comment) {
      return Promise.reject(response(config, 404, { message: "Comment not found" }));
    }

    const updatedComment = {
      ...comment,
      isResolved: payload.isResolved ?? true,
      updatedAt: now()
    };
    data.comments = data.comments.map((item) => (item.id === commentId ? updatedComment : item));
    writeData(data);
    return response(config, 200, updatedComment);
  }

  if (method === "get" && url.startsWith("/projects/")) {
    const segments = url.split("/");
    const projectId = segments[segments.length - 1];
    const project = data.projects.find((item) => item.id === projectId);

    if (!project) {
      return Promise.reject(response(config, 404, { message: "Project not found" }));
    }

    return response(config, 200, project);
  }

  return Promise.reject(response(config, 404, { message: "Demo endpoint not found" }));
};
