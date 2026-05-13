import path from "node:path";

import multer from "multer";

import { ApiError } from "../utils/apiError.js";

export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;

const blockedNameFragments = new Set([
  ".bat",
  ".cmd",
  ".com",
  ".dll",
  ".exe",
  ".js",
  ".msi",
  ".ps1",
  ".scr",
  ".sh",
  ".vbs"
]);

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain"
]);

const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".doc", ".docx", ".txt"]);

const isSafeFileName = (fileName: string) => {
  const normalized = path.basename(fileName).toLowerCase();

  if (normalized !== fileName.toLowerCase() || normalized.includes("\0")) {
    return false;
  }

  return ![...blockedNameFragments].some((fragment) => normalized.includes(fragment));
};

export const uploadAttachment = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_ATTACHMENT_SIZE_BYTES,
    files: 1
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
      callback(new ApiError(400, "File type is not allowed"));
      return;
    }

    if (!isSafeFileName(file.originalname)) {
      callback(new ApiError(400, "File name is not allowed"));
      return;
    }

    callback(null, true);
  }
});
