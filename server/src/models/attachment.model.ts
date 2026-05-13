import { model, Schema, Types, type InferSchemaType } from "mongoose";

const attachmentSchema = new Schema(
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
      required: true,
      index: true
    },
    uploadedBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true
    },
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    fileUrl: {
      type: String,
      required: true
    },
    fileType: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    cloudinaryPublicId: {
      type: String,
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

attachmentSchema.index({ task: 1, createdAt: -1 });

export type AttachmentDocument = InferSchemaType<typeof attachmentSchema>;

export const Attachment = model("Attachment", attachmentSchema);
