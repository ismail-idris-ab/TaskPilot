import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const taskStatuses = ["backlog", "todo", "in_progress", "review", "completed"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

export const taskPriorities = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = (typeof taskPriorities)[number];

const taskSchema = new Schema(
  {
    workspace: {
      type: Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true
    },
    project: {
      type: Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },
    status: {
      type: String,
      enum: taskStatuses,
      default: "backlog",
      index: true
    },
    priority: {
      type: String,
      enum: taskPriorities,
      default: "medium"
    },
    assignees: [
      {
        type: Types.ObjectId,
        ref: "User"
      }
    ],
    dueDate: {
      type: Date,
      default: null
    },
    order: {
      type: Number,
      default: 0
    },
    createdBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

taskSchema.index({ project: 1, status: 1, order: 1 });

export type TaskDocument = InferSchemaType<typeof taskSchema>;

export const Task = model("Task", taskSchema);
