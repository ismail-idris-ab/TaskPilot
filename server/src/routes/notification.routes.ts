import { Router } from "express";

import {
  listNotifications,
  readAllNotifications,
  readNotification
} from "../controllers/notification.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";

type NotificationRoutesOptions = {
  jwtSecret: string;
};

export const createNotificationRouter = ({ jwtSecret }: NotificationRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/notifications", protect, listNotifications);
  router.patch("/notifications/read-all", protect, readAllNotifications);
  router.patch("/notifications/:notificationId/read", protect, readNotification);

  return router;
};
