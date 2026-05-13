import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock3, MessageSquareText, Send, TimerReset } from "lucide-react";
import { useParams } from "react-router-dom";

import { clientPortalService } from "../../services/clientPortal.service";

const statusLabel = (status: string) => status.replace("_", " ");

const TaskList = ({ empty, items, title }: { empty: string; items: Array<{ id: string; title: string }>; title: string }) => (
  <section className="rounded-lg border border-slate-200 bg-white p-4">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-sm font-black text-slate-950">{title}</h2>
      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-black text-slate-600">{items.length}</span>
    </div>
    {items.length ? (
      <ul className="mt-4 grid gap-2">
        {items.map((item) => (
          <li className="rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700" key={item.id}>
            {item.title}
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-4 text-sm font-semibold text-slate-500">{empty}</p>
    )}
  </section>
);

export const ClientPortalPage = () => {
  const { token = "" } = useParams();
  const queryClient = useQueryClient();

  const portalQuery = useQuery({
    queryKey: ["client-portal", token],
    queryFn: () => clientPortalService.getPortal(token),
    enabled: Boolean(token)
  });

  const createComment = useMutation({
    mutationFn: (body: string) => clientPortalService.createComment(token, { body, author: "Client" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["client-portal", token] });
    }
  });

  if (portalQuery.isLoading) {
    return <div className="min-h-screen bg-slate-950 p-6 text-white">Loading portal...</div>;
  }

  if (portalQuery.isError || !portalQuery.data) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-white">
        <section className="max-w-md rounded-lg border border-white/10 bg-white/10 p-6">
          <h1 className="text-2xl font-black">Portal link unavailable</h1>
          <p className="mt-3 text-slate-300">This client portal link may be expired, revoked, or incorrect.</p>
        </section>
      </main>
    );
  }

  const portal = portalQuery.data;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-950">
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:px-8 md:py-10">
        <header className="grid gap-6 rounded-lg bg-white p-6 shadow-xl shadow-black/20 lg:grid-cols-[1fr_280px]">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-teal-700">Project status</p>
            <h1 className="mt-3 text-4xl font-black text-slate-950">{portal.project.name}</h1>
            <p className="mt-4 max-w-3xl text-base font-semibold leading-7 text-slate-600">{portal.project.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-black capitalize text-teal-800">
                {statusLabel(portal.project.status)}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-black text-slate-700">
                Due {portal.project.dueDate || "not set"}
              </span>
            </div>
          </div>
          <div className="rounded-lg bg-slate-950 p-5 text-white">
            <span className="text-sm font-black text-teal-200">Progress</span>
            <p className="mt-3 text-5xl font-black">{portal.project.progress}%</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-teal-300" style={{ width: `${portal.project.progress}%` }} />
            </div>
          </div>
        </header>

        <section className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg bg-emerald-50 p-5">
            <CheckCircle2 className="text-emerald-700" size={22} />
            <p className="mt-3 text-sm font-black text-emerald-800">Completed tasks</p>
            <strong className="mt-1 block text-3xl font-black text-slate-950">{portal.tasks.completed.length}</strong>
          </div>
          <div className="rounded-lg bg-amber-50 p-5">
            <TimerReset className="text-amber-700" size={22} />
            <p className="mt-3 text-sm font-black text-amber-800">Tasks in progress</p>
            <strong className="mt-1 block text-3xl font-black text-slate-950">{portal.tasks.inProgress.length}</strong>
          </div>
          <div className="rounded-lg bg-fuchsia-50 p-5">
            <Clock3 className="text-fuchsia-700" size={22} />
            <p className="mt-3 text-sm font-black text-fuchsia-800">Tasks awaiting review</p>
            <strong className="mt-1 block text-3xl font-black text-slate-950">{portal.tasks.awaitingReview.length}</strong>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="grid gap-4">
            <TaskList empty="No completed tasks have been shared yet." items={portal.tasks.completed} title="Completed tasks" />
            <TaskList empty="No tasks are currently in progress." items={portal.tasks.inProgress} title="Tasks in progress" />
            <TaskList empty="Nothing is awaiting review right now." items={portal.tasks.awaitingReview} title="Tasks awaiting review" />
          </div>

          <section className="grid content-start gap-4 rounded-lg bg-white p-5">
            <div className="flex items-center gap-3">
              <MessageSquareText className="text-teal-700" size={22} />
              <div>
                <h2 className="text-xl font-black text-slate-950">Recent comments/updates</h2>
                <p className="text-sm font-semibold text-slate-500">Client feedback only. Internal team notes stay private.</p>
              </div>
            </div>
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const formData = new FormData(form);
                createComment.mutate(String(formData.get("body") ?? ""), {
                  onSuccess: () => form.reset()
                });
              }}
            >
              <label className="grid gap-2 text-sm font-bold text-slate-700" htmlFor="portal-feedback">
                <span>Feedback</span>
                <textarea
                  className="min-h-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-base text-slate-950 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                  id="portal-feedback"
                  name="body"
                  required
                />
              </label>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-black text-white transition hover:bg-teal-800 disabled:opacity-60"
                disabled={createComment.isPending}
                type="submit"
              >
                <Send aria-hidden="true" size={16} />
                Send feedback
              </button>
            </form>
            <div className="grid gap-3">
              {portal.comments.length ? (
                portal.comments.map((comment) => (
                  <article className="rounded-lg border border-slate-200 bg-slate-50 p-4" key={comment.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-sm text-slate-950">{comment.author}</strong>
                      <span className="text-xs font-bold text-slate-500">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{comment.body}</p>
                  </article>
                ))
              ) : (
                <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm font-semibold text-slate-500">
                  No client feedback has been posted yet.
                </p>
              )}
            </div>
          </section>
        </section>
      </section>
    </main>
  );
};
