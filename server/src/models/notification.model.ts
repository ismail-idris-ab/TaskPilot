import { model, Schema, Types, type InferSchemaType } from "mongoose";

export const notificationTypes = [
  "task_assigned",
  "task_status_changed",
  "comment_added",
  "client_feedback_added",
  "project_completed",
  "task_overdue"
] as const;
export type NotificationType = (typeof notificationTypes)[number];

const notificationSchema = new Schema(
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
    type: {
      type: String,
      enum: notificationTypes,
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    link: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false
    }
  }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ user: 1, type: 1, link: 1 });

export type NotificationDocument = InferSchemaType<typeof notificationSchema>;

export const Notification = model("Notification", notificationSchema);
