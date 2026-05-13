import { type UploadApiResponse } from "cloudinary";
import { Types } from "mongoose";

import { cloudinary } from "../config/cloudinary.js";
import { Attachment } from "../models/attachment.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { findAccessibleTask } from "./task.service.js";

type UploadedFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
};

const assertObjectId = (value: string, label: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
};

const resourceTypeForMime = (mimeType: string) => (mimeType.startsWith("image/") ? "image" : "raw");

const toAttachmentPayload = (attachment: any) => ({
  id: String(attachment._id),
  workspace: String(attachment.workspace),
  project: String(attachment.project),
  task: String(attachment.task),
  uploadedBy: String(attachment.uploadedBy),
  fileName: attachment.fileName,
  fileUrl: attachment.fileUrl,
  fileType: attachment.fileType,
  fileSize: attachment.fileSize,
  cloudinaryPublicId: attachment.cloudinaryPublicId,
  createdAt: attachment.createdAt
});

const assertWorkspaceAccess = async (workspaceId: unknown, userId: string) => {
  const membership = await WorkspaceMember.findOne({
    workspace: workspaceId,
    user: userId,
    status: "active"
  });

  if (!membership) {
    throw new ApiError(403, "Workspace access denied");
  }
};

const uploadToCloudinary = async (file: UploadedFile) =>
  new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "taskpilot/attachments",
        resource_type: resourceTypeForMime(file.mimetype),
        use_filename: true,
        unique_filename: true
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }

        resolve(result);
      }
    );

    stream.end(file.buffer);
  });

export const listTaskAttachments = async (taskId: string, userId: string) => {
  const task = await findAccessibleTask(taskId, userId);
  const attachments = await Attachment.find({
    task: task._id,
    workspace: task.workspace
  }).sort({ createdAt: -1 });

  return attachments.map(toAttachmentPayload);
};

export const createTaskAttachment = async (taskId: string, userId: string, file?: UploadedFile) => {
  if (!file) {
    throw new ApiError(400, "Attachment file is required");
  }

  const task = await findAccessibleTask(taskId, userId);
  const uploadResult = await uploadToCloudinary(file);
  const attachment = await Attachment.create({
    workspace: task.workspace,
    project: task.project,
    task: task._id,
    uploadedBy: userId,
    fileName: file.originalname,
    fileUrl: uploadResult.secure_url,
    fileType: file.mimetype,
    fileSize: file.size,
    cloudinaryPublicId: uploadResult.public_id
  });

  return toAttachmentPayload(attachment);
};

export const deleteAttachmentById = async (attachmentId: string, userId: string) => {
  assertObjectId(attachmentId, "attachment");
  const attachment = await Attachment.findById(attachmentId);

  if (!attachment) {
    throw new ApiError(404, "Attachment not found");
  }

  await assertWorkspaceAccess(attachment.workspace, userId);
  await cloudinary.uploader.destroy(attachment.cloudinaryPublicId, {
    invalidate: true,
    resource_type: resourceTypeForMime(attachment.fileType)
  });
  await attachment.deleteOne();

  return {
    deleted: true
  };
};
