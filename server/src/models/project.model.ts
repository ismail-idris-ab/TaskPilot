import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const projectStatuses = ["planning", "active", "review", "completed", "on_hold"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

const projectSchema = new Schema(
  {
    workspace: {
      type: Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true
    },
    client: {
      type: Types.ObjectId,
      ref: "Client",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    status: {
      type: String,
      enum: projectStatuses,
      default: "planning",
      index: true
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    dueDate: {
      type: Date,
      default: null
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: ""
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

projectSchema.index({ workspace: 1, status: 1, dueDate: 1 });
projectSchema.index({ workspace: 1, client: 1 });

export type ProjectDocument = InferSchemaType<typeof projectSchema>;

export const Project = model("Project", projectSchema);
