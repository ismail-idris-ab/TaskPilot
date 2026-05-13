import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const commentTypes = ["internal", "client_feedback"] as const;
export type CommentType = (typeof commentTypes)[number];

const commentSchema = new Schema(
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
    task: {
      type: Types.ObjectId,
      ref: "Task",
      default: null,
      index: true
    },
    author: {
      type: String,
      required: true,
      trim: true
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },
    type: {
      type: String,
      enum: commentTypes,
      default: "internal",
      index: true
    },
    isResolved: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

commentSchema.index({ project: 1, type: 1, createdAt: -1 });
commentSchema.index({ task: 1, createdAt: -1 });

export type CommentDocument = InferSchemaType<typeof commentSchema>;

export const Comment = model("Comment", commentSchema);
