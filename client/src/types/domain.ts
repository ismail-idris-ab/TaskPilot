export type ProjectStatus = "planning" | "active" | "review" | "completed" | "on_hold";
export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "completed";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type CommentType = "internal" | "client_feedback";
export type PlanKey = "free" | "pro" | "agency" | "white_label";

export type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  notes?: string;
  createdAt: string;
};

export type Project = {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  status: ProjectStatus;
  dueDate: string;
  progress: number;
  description: string;
  createdAt: string;
};

export type Task = {
  id: string;
  workspace: string;
  project: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignees: string[];
  dueDate: string;
  order: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: string;
  workspace: string;
  project: string;
  task: string | null;
  author: string;
  authorName?: string;
  body: string;
  type: CommentType;
  isResolved: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Attachment = {
  id: string;
  workspace: string;
  project: string;
  task: string;
  uploadedBy: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  cloudinaryPublicId: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  workspace: string;
  user: string;
  type:
    | "task_assigned"
    | "task_status_changed"
    | "comment_added"
    | "client_feedback_added"
    | "project_completed"
    | "task_overdue";
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
};

export type ClientPortalInvite = {
  id: string;
  workspace: string;
  project: string;
  client: string;
  email: string;
  token: string;
  status: "active" | "expired" | "revoked";
  expiresAt: string;
  createdBy: string;
  createdAt: string;
};

export type ClientPortal = {
  invite: ClientPortalInvite;
  project: Pick<Project, "id" | "name" | "description" | "status" | "progress" | "dueDate">;
  tasks: {
    completed: Pick<Task, "id" | "title">[];
    inProgress: Pick<Task, "id" | "title">[];
    awaitingReview: Pick<Task, "id" | "title">[];
  };
  comments: Comment[];
};

export type ReportTaskSummary = Pick<Task, "id" | "title" | "status" | "priority" | "dueDate"> & {
  completedAt?: string;
};

export type ReportFeedbackSummary = Pick<Comment, "id" | "author" | "authorName" | "body" | "isResolved" | "createdAt">;

export type ProjectReport = {
  project: {
    id: string;
    name: string;
    clientName: string;
    status: ProjectStatus;
    startDate: string;
    dueDate: string;
  };
  metrics: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    reviewTasks: number;
    overdueTasks: number;
    completionPercentage: number;
  };
  recentCompletedTasks: ReportTaskSummary[];
  recentClientFeedback: ReportFeedbackSummary[];
  blockedOrUrgentTasks: ReportTaskSummary[];
};

export type Workspace = {
  id: string;
  name: string;
  role: "owner" | "admin" | "member" | "client";
  plan: PlanKey;
  projectCount: number;
  members?: WorkspaceMember[];
  branding?: WorkspaceBranding;
};

export type WorkspaceMember = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member" | "client";
  status: "active" | "invited" | "removed";
  joinedAt: string;
};

export type WorkspaceBranding = {
  logoUrl?: string;
  brandColor: string;
  removeTaskPilotBranding: boolean;
};

export type DashboardOverview = {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalClients: number;
  recentProjects: Project[];
};

export type CreateClientInput = {
  name: string;
  company: string;
  email: string;
  phone?: string;
  notes?: string;
};

export type CreateProjectInput = {
  name: string;
  clientId: string;
  status: ProjectStatus;
  dueDate: string;
  progress: number;
  description: string;
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignees?: string[];
  dueDate?: string;
};

export type UpdateTaskInput = Partial<CreateTaskInput> & {
  order?: number;
};

export type ReorderTaskInput = {
  taskId: string;
  status: TaskStatus;
  order: number;
};

export type CreateCommentInput = {
  body: string;
  type?: CommentType;
};

export type UpdateCommentInput = Partial<CreateCommentInput> & {
  isResolved?: boolean;
};

export type CreateClientPortalInviteInput = {
  workspaceId: string;
  clientId: string;
  email: string;
  expiresInDays?: number;
};

export type CreatePortalCommentInput = {
  body: string;
  author?: string;
};
