import {
  listNotificationsForUser,
  markAllNotificationsAsRead,
  markNotificationAsRead
} from "../services/notification.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await listNotificationsForUser(req.user!.id);

  sendSuccess(res, {
    data: {
      notifications
    }
  });
});

export const readNotification = asyncHandler(async (req, res) => {
  const notification = await markNotificationAsRead(String(req.params.notificationId), req.user!.id);

  sendSuccess(res, {
    message: "Notification marked as read",
    data: {
      notification
    }
  });
});

export const readAllNotifications = asyncHandler(async (req, res) => {
  const notifications = await markAllNotificationsAsRead(req.user!.id);

  sendSuccess(res, {
    message: "Notifications marked as read",
    data: {
      notifications
    }
  });
});
