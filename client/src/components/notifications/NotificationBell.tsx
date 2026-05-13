import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Circle } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { notificationsService } from "../../services/notifications.service";

const formatTime = (value: string) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: notificationsService.list
  });
  const notifications = notificationsQuery.data ?? [];
  const unreadCount = notificationsQuery.isLoading ? 3 : notifications.filter((notification) => !notification.isRead).length;

  const markReadMutation = useMutation({
    mutationFn: notificationsService.markRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });
  const markAllReadMutation = useMutation({
    mutationFn: notificationsService.markAllRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  return (
    <div className="relative">
      <button
        aria-expanded={isOpen}
        className="relative inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-black text-slate-700 transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-800"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <Bell aria-hidden="true" size={17} />
        <span className="hidden sm:inline">Notifications</span>
        {unreadCount ? (
          <span className="grid min-h-5 min-w-5 place-items-center rounded-full bg-purple-700 px-1.5 text-xs font-black text-white">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <section className="absolute right-0 z-40 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-slate-300/50">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-4">
            <div>
              <h2 className="text-lg font-black text-slate-950">Notifications</h2>
              <p className="text-xs font-bold text-slate-500">
                {unreadCount ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}` : "All caught up"}
              </p>
            </div>
            <button
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-black text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!unreadCount || markAllReadMutation.isPending}
              onClick={() => markAllReadMutation.mutate()}
              type="button"
            >
              <CheckCheck aria-hidden="true" size={15} />
              Read all
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notificationsQuery.isLoading ? (
              <div className="grid gap-3 p-4">
                {[0, 1, 2].map((item) => (
                  <div className="h-16 animate-pulse rounded-lg bg-slate-100" key={item} />
                ))}
              </div>
            ) : notifications.length ? (
              <div className="divide-y divide-slate-100">
                {notifications.map((notification) => (
                  <article
                    className={[
                      "grid gap-3 p-4",
                      notification.isRead ? "bg-white" : "bg-purple-50/70"
                    ].join(" ")}
                    key={notification.id}
                  >
                    <div className="flex items-start gap-3">
                      <Circle
                        aria-hidden="true"
                        className={notification.isRead ? "mt-1 text-slate-300" : "mt-1 fill-purple-700 text-purple-700"}
                        size={10}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <strong className="block text-sm text-slate-950">{notification.title}</strong>
                          <span className="shrink-0 text-xs font-bold text-slate-500">
                            {formatTime(notification.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{notification.message}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          {notification.link ? (
                            <Link className="text-xs font-black text-purple-700 hover:text-purple-900" to={notification.link}>
                              Open
                            </Link>
                          ) : null}
                          {!notification.isRead ? (
                            <button
                              className="text-xs font-black text-slate-600 hover:text-slate-950 disabled:opacity-50"
                              disabled={markReadMutation.isPending}
                              onClick={() => markReadMutation.mutate(notification.id)}
                              type="button"
                            >
                              Mark {notification.title} as read
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="p-6 text-center text-sm font-semibold text-slate-500">
                No notifications yet. Important task and client updates will appear here.
              </p>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
};
