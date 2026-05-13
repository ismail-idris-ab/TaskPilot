import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const workspacePlans = ["free", "pro", "agency", "white_label"] as const;
export type WorkspacePlan = (typeof workspacePlans)[number];

const workspaceSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Workspace name is required"],
      trim: true
    },
    slug: {
      type: String,
      required: [true, "Workspace slug is required"],
      unique: true,
      lowercase: true,
      trim: true
    },
    owner: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    members: [
      {
        type: Types.ObjectId,
        ref: "WorkspaceMember"
      }
    ],
    plan: {
      type: String,
      enum: workspacePlans,
      default: "free"
    }
  },
  {
    timestamps: true
  }
);

workspaceSchema.index({ owner: 1, slug: 1 });

export type WorkspaceDocument = InferSchemaType<typeof workspaceSchema>;

export const Workspace = model("Workspace", workspaceSchema);
