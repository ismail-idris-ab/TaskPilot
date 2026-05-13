import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const workspaceRoles = ["owner", "admin", "member", "client"] as const;
export type WorkspaceRole = (typeof workspaceRoles)[number];

export const workspaceMemberStatuses = ["active", "invited", "removed"] as const;
export type WorkspaceMemberStatus = (typeof workspaceMemberStatuses)[number];

const workspaceMemberSchema = new Schema(
  {
    workspace: {
      type: Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true
    },
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    role: {
      type: String,
      enum: workspaceRoles,
      required: true
    },
    status: {
      type: String,
      enum: workspaceMemberStatuses,
      default: "active"
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

workspaceMemberSchema.index({ workspace: 1, user: 1 }, { unique: true });

export type WorkspaceMemberDocument = InferSchemaType<typeof workspaceMemberSchema>;

export const WorkspaceMember = model("WorkspaceMember", workspaceMemberSchema);
