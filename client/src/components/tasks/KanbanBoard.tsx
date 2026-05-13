import { useMemo, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, FileText, MessageSquareText, Pencil, Plus, Trash2, Upload } from "lucide-react";

import { getErrorMessage } from "../../lib/errors";
import { attachmentsService } from "../../services/attachments.service";
import { commentsService } from "../../services/comments.service";
import { tasksService } from "../../services/tasks.service";
import type { Attachment, Comment, CommentType, CreateTaskInput, Task, TaskPriority, TaskStatus, UpdateTaskInput } from "../../types/domain";
import { Button, Card, Input, StateBlock } from "../ui";

const columns: Array<{ status: TaskStatus; label: string; tone: string }> = [
  { status: "backlog", label: "Backlog", tone: "border-slate-300 bg-slate-50" },
  { status: "todo", label: "To Do", tone: "border-sky-200 bg-sky-50" },
  { status: "in_progress", label: "In Progress", tone: "border-amber-200 bg-amber-50" },
  { status: "review", label: "Review", tone: "border-fuchsia-200 bg-fuchsia-50" },
  { status: "completed", label: "Completed", tone: "border-emerald-200 bg-emerald-50" }
];

const statusOptions: Array<{ value: TaskStatus; label: string }> = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "review", label: "Review ready" },
  { value: "completed", label: "Completed" }
];

const priorityOptions: TaskPriority[] = ["low", "medium", "high", "urgent"];

const priorityStyles: Record<TaskPriority, string> = {
  low: "border-slate-200 bg-slate-100 text-slate-700",
  medium: "border-blue-200 bg-blue-50 text-blue-700",
  high: "border-amber-200 bg-amber-50 text-amber-800",
  urgent: "border-rose-200 bg-rose-50 text-rose-700"
};

const formatPriority = (priority: TaskPriority) => priority.charAt(0).toUpperCase() + priority.slice(1);

const formatCommentTime = (value: string) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short"
  }).format(new Date(value));

const taskDefaults = (task?: Task): Required<Pick<CreateTaskInput, "title" | "description" | "status" | "priority" | "dueDate">> => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  status: task?.status ?? "backlog",
  priority: task?.priority ?? "medium",
  dueDate: task?.dueDate ?? ""
});

type TaskModalProps = {
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTaskInput) => void;
  task?: Task;
};

const commentTypeLabel: Record<CommentType, string> = {
  internal: "Internal note",
  client_feedback: "Client feedback"
};

const formatFileSize = (size: number) => {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${Math.round(size / 1024)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const AttachmentRow = ({ attachment, onDelete }: { attachment: Attachment; onDelete: (attachment: Attachment) => void }) => (
  <article className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700">
        <FileText aria-hidden="true" size={18} />
      </div>
      <div className="min-w-0">
        <a
          className="block truncate text-sm font-black text-slate-950 hover:text-teal-700"
          href={attachment.fileUrl}
          rel="noreferrer"
          target="_blank"
          aria-label={`Open ${attachment.fileName}`}
        >
          {attachment.fileName}
        </a>
        <p className="mt-1 text-xs font-semibold text-slate-500">
          {attachment.fileType} · {formatFileSize(attachment.fileSize)}
        </p>
      </div>
    </div>
    <button
      aria-label={`Delete ${attachment.fileName}`}
      className="inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-black text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
      onClick={() => onDelete(attachment)}
      type="button"
    >
      Delete
    </button>
  </article>
);

const AttachmentsSection = ({ taskId }: { taskId: string }) => {
  const queryClient = useQueryClient();
  const [uploadProgress, setUploadProgress] = useState(0);
  const queryKey = ["tasks", taskId, "attachments"];

  const attachmentsQuery = useQuery({
    queryKey,
    queryFn: () => attachmentsService.listByTask(taskId)
  });

  const invalidateAttachments = async () => {
    await queryClient.invalidateQueries({ queryKey });
  };

  const uploadAttachment = useMutation({
    mutationFn: (file: File) => attachmentsService.upload(taskId, file, setUploadProgress),
    onSuccess: async () => {
      setUploadProgress(0);
      await invalidateAttachments();
    },
    onError: () => setUploadProgress(0)
  });

  const deleteAttachment = useMutation({
    mutationFn: (attachment: Attachment) => attachmentsService.remove(attachment.id),
    onSuccess: invalidateAttachments
  });

  return (
    <section className="grid gap-4 border-t border-slate-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Files</p>
          <h3 className="mt-1 text-xl font-black text-slate-950">Attachments</h3>
        </div>
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-black text-white transition hover:bg-teal-800">
          <Upload aria-hidden="true" size={16} />
          Upload attachment
          <input
            className="sr-only"
            name="file"
            onChange={(event) => {
              const [file] = Array.from(event.target.files ?? []);
              if (file) {
                uploadAttachment.mutate(file);
                event.target.value = "";
              }
            }}
            type="file"
          />
        </label>
      </div>
      {uploadAttachment.isPending ? (
        <div className="rounded-lg bg-slate-100 p-3">
          <div className="flex items-center justify-between text-xs font-black text-slate-600">
            <span>Uploading</span>
            <span>{uploadProgress || 1}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-teal-600" style={{ width: `${uploadProgress || 12}%` }} />
          </div>
        </div>
      ) : null}
      {attachmentsQuery.isLoading ? (
        <div className="h-20 animate-pulse rounded-lg bg-slate-200" />
      ) : attachmentsQuery.isError ? (
        <StateBlock title="Attachments could not load" description="Files for this task are temporarily unavailable." />
      ) : attachmentsQuery.data?.length ? (
        <div className="grid gap-3">
          {attachmentsQuery.data.map((attachment) => (
            <AttachmentRow attachment={attachment} key={attachment.id} onDelete={deleteAttachment.mutate} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-semibold text-slate-500">
          No files uploaded yet. Attach briefs, screenshots, PDFs, docs, notes, or zip handoffs.
        </div>
      )}
      {uploadAttachment.isError || deleteAttachment.isError ? (
        <p className="text-sm font-bold text-red-600">Attachment change could not be saved.</p>
      ) : null}
    </section>
  );
};

const CommentBubble = ({ comment, onResolve }: { comment: Comment; onResolve: (comment: Comment) => void }) => (
  <article className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-xs font-black text-white">
          {(comment.authorName ?? comment.author)
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </span>
        <div>
          <p className="text-sm font-black text-slate-950">{comment.authorName ?? comment.author}</p>
          <p className="text-xs font-semibold text-slate-500">{formatCommentTime(comment.createdAt)}</p>
        </div>
      </div>
      <span
        className={`rounded-full border px-2 py-1 text-xs font-black ${
          comment.type === "client_feedback"
            ? "border-amber-200 bg-amber-50 text-amber-800"
            : "border-slate-200 bg-slate-50 text-slate-600"
        }`}
      >
        {commentTypeLabel[comment.type]}
      </span>
    </div>
    <p className="text-sm leading-6 text-slate-700">{comment.body}</p>
    {comment.type === "client_feedback" ? (
      comment.isResolved ? (
        <span className="inline-flex w-fit items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-700">
          <CheckCircle2 aria-hidden="true" size={14} />
          Resolved
        </span>
      ) : (
        <button
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
          onClick={() => onResolve(comment)}
          type="button"
        >
          <CheckCircle2 aria-hidden="true" size={14} />
          Mark feedback resolved
        </button>
      )
    ) : null}
  </article>
);

const CommentsSection = ({ taskId }: { taskId: string }) => {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const [type, setType] = useState<CommentType>("internal");
  const queryKey = ["tasks", taskId, "comments"];
  const commentsQuery = useQuery({
    queryKey,
    queryFn: () => commentsService.listByTask(taskId)
  });

  const invalidateComments = async () => {
    await queryClient.invalidateQueries({ queryKey });
  };

  const createComment = useMutation({
    mutationFn: (payload: { body: string; type: CommentType }) => commentsService.create(taskId, payload),
    onSuccess: async () => {
      setBody("");
      setType("internal");
      await invalidateComments();
    }
  });

  const resolveComment = useMutation({
    mutationFn: (comment: Comment) => commentsService.resolve(comment.id, true),
    onSuccess: invalidateComments
  });

  return (
    <section className="grid gap-4 border-t border-slate-200 bg-slate-50 p-5">
      <div>
        <p className="text-sm font-black uppercase tracking-wide text-teal-700">Conversation</p>
        <h3 className="mt-1 text-xl font-black text-slate-950">Comments and feedback</h3>
      </div>
      <form
        className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const nextBody = String(formData.get("body") ?? "").trim();
          const nextType = String(formData.get("type") ?? "internal") as CommentType;

          if (nextBody) {
            createComment.mutate({
              body: nextBody,
              type: nextType
            });
          }
        }}
      >
        <label className="grid gap-2 text-sm font-bold text-slate-700" htmlFor={`comment-body-${taskId}`}>
          <span>Comment</span>
          <textarea
            className="min-h-24 rounded-lg border border-slate-200 bg-white px-3 py-2 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
            id={`comment-body-${taskId}`}
            name="body"
            onChange={(event) => setBody(event.target.value)}
            placeholder="Capture client feedback, decisions, or internal context."
            value={body}
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="grid flex-1 gap-2 text-sm font-bold text-slate-700" htmlFor={`comment-type-${taskId}`}>
            <span>Comment type</span>
            <select
              className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-950 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              id={`comment-type-${taskId}`}
              name="type"
              onChange={(event) => setType(event.target.value as CommentType)}
              value={type}
            >
              <option value="internal">Internal</option>
              <option value="client_feedback">Client feedback</option>
            </select>
          </label>
          <Button className="gap-2 bg-teal-700 hover:bg-teal-800" disabled={!body.trim()} isLoading={createComment.isPending} type="submit">
            <MessageSquareText aria-hidden="true" size={16} />
            Add comment
          </Button>
        </div>
      </form>
      {commentsQuery.isLoading ? (
        <div className="h-24 animate-pulse rounded-lg bg-slate-200" />
      ) : commentsQuery.isError ? (
        <StateBlock title="Comments could not load" description="Feedback for this task is temporarily unavailable." />
      ) : commentsQuery.data?.length ? (
        <div className="grid gap-3">
          {commentsQuery.data.map((comment) => (
            <CommentBubble comment={comment} key={comment.id} onResolve={resolveComment.mutate} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm font-semibold text-slate-500">
          No comments yet. Add context before it disappears into another inbox.
        </div>
      )}
      {createComment.isError || resolveComment.isError ? (
        <p className="text-sm font-bold text-red-600">Comment change could not be saved.</p>
      ) : null}
    </section>
  );
};

const TaskModal = ({ isSaving, onClose, onSubmit, task }: TaskModalProps) => {
  const defaults = taskDefaults(task);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="grid max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-lg bg-white shadow-xl">
      <form
        className="grid gap-4 overflow-y-auto p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          onSubmit({
            title: String(formData.get("title") ?? ""),
            description: String(formData.get("description") ?? ""),
            status: String(formData.get("status") ?? "backlog") as TaskStatus,
            priority: String(formData.get("priority") ?? "medium") as TaskPriority,
            dueDate: String(formData.get("dueDate") ?? "")
          });
        }}
      >
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">{task ? "Edit task" : "New task"}</p>
          <h2 className="mt-1 text-2xl font-black text-slate-950">{task ? "Edit task" : "Create task"}</h2>
        </div>
        <Input defaultValue={defaults.title} label="Task title" name="title" required />
        <label className="grid gap-2 text-sm font-bold text-slate-700" htmlFor="task-description">
          <span>Description</span>
          <textarea
            className="min-h-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
            defaultValue={defaults.description}
            id="task-description"
            name="description"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-2 text-sm font-bold text-slate-700" htmlFor="task-status">
            <span>Status</span>
            <select
              className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-950 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              defaultValue={defaults.status}
              id="task-status"
              name="status"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-bold text-slate-700" htmlFor="task-priority">
            <span>Priority</span>
            <select
              className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-950 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
              defaultValue={defaults.priority}
              id="task-priority"
              name="priority"
            >
              {priorityOptions.map((priority) => (
                <option key={priority} value={priority}>
                  {formatPriority(priority)}
                </option>
              ))}
            </select>
          </label>
          <Input defaultValue={defaults.dueDate} label="Due date" name="dueDate" type="date" />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button onClick={onClose} type="button" variant="secondary">
            Cancel
          </Button>
          <Button className="bg-teal-700 hover:bg-teal-800" isLoading={isSaving} type="submit">
            {task ? "Save task" : "Create task"}
          </Button>
        </div>
      </form>
      {task ? (
        <div className="overflow-y-auto">
          <AttachmentsSection taskId={task.id} />
          <CommentsSection taskId={task.id} />
        </div>
      ) : null}
      </div>
    </div>
  );
};

type TaskCardProps = {
  onDelete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  task: Task;
};

const TaskCard = ({ onDelete, onEdit, onStatusChange, task }: TaskCardProps) => (
  <article className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/70">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="break-words text-sm font-black text-slate-950">{task.title}</h3>
        {task.description ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{task.description}</p> : null}
      </div>
      <div className="flex shrink-0 gap-1">
        <button
          aria-label={`Edit ${task.title}`}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-950"
          onClick={() => onEdit(task)}
          type="button"
        >
          <Pencil aria-hidden="true" size={15} />
        </button>
        <button
          aria-label={`Delete ${task.title}`}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700"
          onClick={() => onDelete(task)}
          type="button"
        >
          <Trash2 aria-hidden="true" size={15} />
        </button>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className={`rounded-full border px-2 py-1 text-xs font-black ${priorityStyles[task.priority]}`}>
        {formatPriority(task.priority)}
      </span>
      {task.dueDate ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-600">
          <CalendarDays aria-hidden="true" size={13} />
          {task.dueDate}
        </span>
      ) : null}
    </div>
    <label className="grid gap-1 text-xs font-black text-slate-500" htmlFor={`task-status-${task.id}`}>
      <span>Status for {task.title}</span>
      <select
        className="min-h-10 rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm font-bold text-slate-700"
        id={`task-status-${task.id}`}
        onChange={(event) => onStatusChange(task, event.target.value as TaskStatus)}
        value={task.status}
      >
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  </article>
);

export const KanbanBoard = ({ projectId }: { projectId: string }) => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();

  const tasksQuery = useQuery({
    queryKey: ["projects", projectId, "tasks"],
    queryFn: () => tasksService.listByProject(projectId),
    enabled: Boolean(projectId)
  });

  const invalidateTasks = async () => {
    await queryClient.invalidateQueries({ queryKey: ["projects", projectId, "tasks"] });
  };

  const createTask = useMutation({
    mutationFn: (payload: CreateTaskInput) => tasksService.create(projectId, payload),
    onSuccess: async () => {
      setIsModalOpen(false);
      await invalidateTasks();
    }
  });

  const updateTask = useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: UpdateTaskInput }) => tasksService.update(taskId, payload),
    onSuccess: async () => {
      setEditingTask(undefined);
      await invalidateTasks();
    }
  });

  const deleteTask = useMutation({
    mutationFn: tasksService.remove,
    onSuccess: invalidateTasks
  });

  const updateStatus = useMutation({
    mutationFn: ({ task, status }: { task: Task; status: TaskStatus }) => tasksService.updateStatus(task.id, status),
    onSuccess: invalidateTasks
  });

  const groupedTasks = useMemo(() => {
    const initial: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      review: [],
      completed: []
    };

    for (const task of tasksQuery.data ?? []) {
      initial[task.status].push(task);
    }

    return initial;
  }, [tasksQuery.data]);

  return (
    <section className="grid gap-4">
      <header className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Project workstream</p>
          <h2 className="mt-1 text-2xl font-black text-slate-950">Task board</h2>
        </div>
        <Button className="gap-2 bg-teal-700 hover:bg-teal-800" onClick={() => setIsModalOpen(true)}>
          <Plus aria-hidden="true" size={16} />
          New task
        </Button>
      </header>

      {tasksQuery.isLoading ? (
        <div className="grid gap-3 xl:grid-cols-5">
          {columns.map((column) => (
            <div className="h-72 animate-pulse rounded-lg bg-slate-200" key={column.status} />
          ))}
        </div>
      ) : tasksQuery.isError ? (
        <StateBlock title="Tasks could not load" description="Refresh the project or try again in a moment." />
      ) : (
        <div className="grid gap-3 xl:grid-cols-5">
          {columns.map((column) => {
            const tasks = groupedTasks[column.status];

            return (
              <Card className={`grid content-start gap-3 p-3 ${column.tone}`} key={column.status}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-slate-950">{column.label}</h3>
                  <span className="rounded-full bg-white px-2 py-1 text-xs font-black text-slate-600">
                    {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
                  </span>
                </div>
                {tasks.length ? (
                  tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      onDelete={(target) => deleteTask.mutate(target.id)}
                      onEdit={setEditingTask}
                      onStatusChange={(target, status) => updateStatus.mutate({ task: target, status })}
                      task={task}
                    />
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 p-4 text-sm font-semibold text-slate-500">
                    No tasks here yet.
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {createTask.isError || updateTask.isError || deleteTask.isError || updateStatus.isError ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-800">
          {getErrorMessage(
            createTask.error ?? updateTask.error ?? deleteTask.error ?? updateStatus.error,
            "Task change could not be saved."
          )}
        </p>
      ) : null}

      {isModalOpen ? (
        <TaskModal isSaving={createTask.isPending} onClose={() => setIsModalOpen(false)} onSubmit={createTask.mutate} />
      ) : null}
      {editingTask ? (
        <TaskModal
          isSaving={updateTask.isPending}
          onClose={() => setEditingTask(undefined)}
          onSubmit={(payload) => updateTask.mutate({ taskId: editingTask.id, payload })}
          task={editingTask}
        />
      ) : null}
    </section>
  );
};
