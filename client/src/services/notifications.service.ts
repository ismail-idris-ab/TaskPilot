import { apiClient } from "./apiClient";
import type { Notification } from "../types/domain";

const normalizeNotifications = (payload: Notification[] | { notifications: Notification[] }) =>
  Array.isArray(payload) ? payload : payload.notifications;

export const notificationsService = {
  list: async () => {
    const response = await apiClient.get<Notification[] | { notifications: Notification[] }>("/notifications");

    return normalizeNotifications(response.data);
  },

  markRead: async (notificationId: string) => {
    const response = await apiClient.patch<Notification | { notification: Notification }>(
      `/notifications/${notificationId}/read`
    );

    return "notification" in response.data ? response.data.notification : response.data;
  },

  markAllRead: async () => {
    const response = await apiClient.patch<Notification[] | { notifications: Notification[] }>("/notifications/read-all");

    return normalizeNotifications(response.data);
  }
};
