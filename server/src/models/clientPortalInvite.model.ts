import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const clientPortalInviteStatuses = ["active", "expired", "revoked"] as const;
export type ClientPortalInviteStatus = (typeof clientPortalInviteStatuses)[number];

const clientPortalInviteSchema = new Schema(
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
    client: {
      type: Types.ObjectId,
      ref: "Client",
      required: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    status: {
      type: String,
      enum: clientPortalInviteStatuses,
      default: "active",
      index: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true
    },
    createdBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false
    }
  }
);

export type ClientPortalInviteDocument = InferSchemaType<typeof clientPortalInviteSchema>;

export const ClientPortalInvite = model("ClientPortalInvite", clientPortalInviteSchema);
