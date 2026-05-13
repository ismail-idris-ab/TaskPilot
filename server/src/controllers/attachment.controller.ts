import {
  createTaskAttachment,
  deleteAttachmentById,
  listTaskAttachments
} from "../services/attachment.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const listAttachmentsForTask = asyncHandler(async (req, res) => {
  const attachments = await listTaskAttachments(String(req.params.taskId), req.user!.id);

  sendSuccess(res, {
    data: {
      attachments
    }
  });
});

export const createAttachmentForTask = asyncHandler(async (req, res) => {
  const attachment = await createTaskAttachment(String(req.params.taskId), req.user!.id, req.file);

  sendSuccess(res, {
    statusCode: 201,
    message: "Attachment uploaded",
    data: {
      attachment
    }
  });
});

export const deleteAttachment = asyncHandler(async (req, res) => {
  const result = await deleteAttachmentById(String(req.params.attachmentId), req.user!.id);

  sendSuccess(res, {
    message: "Attachment deleted",
    data: result
  });
});
