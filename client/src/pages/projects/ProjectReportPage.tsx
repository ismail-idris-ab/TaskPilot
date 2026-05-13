import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Clipboard, Printer, ShieldAlert } from "lucide-react";

import { Card, StateBlock } from "../../components/ui";
import { reportsService } from "../../services/reports.service";
import type { ProjectReport, ReportFeedbackSummary, ReportTaskSummary } from "../../types/domain";

const statusLabel = (value: string) => value.replace("_", " ");

const formatDate = (value: string) => {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
};

const buildReportSummary = (report: ProjectReport) => [
  `${report.project.name} progress report`,
  `Client: ${report.project.clientName}`,
  `Status: ${statusLabel(report.project.status)}`,
  `Due date: ${formatDate(report.project.dueDate)}`,
  `Completion: ${report.metrics.completionPercentage}%`,
  `Tasks: ${report.metrics.completedTasks}/${report.metrics.totalTasks} completed`,
  `In progress: ${report.metrics.inProgressTasks}`,
  `In review: ${report.metrics.reviewTasks}`,
  `Overdue: ${report.metrics.overdueTasks}`,
  report.blockedOrUrgentTasks.length
    ? `Urgent/blocked: ${report.blockedOrUrgentTasks.map((task) => task.title).join(", ")}`
    : "Urgent/blocked: none",
  report.recentClientFeedback.length
    ? `Recent feedback: ${report.recentClientFeedback.map((feedback) => feedback.body).join(" | ")}`
    : "Recent feedback: none"
].join("\n");

const MetricCard = ({ label, value }: { label: string; value: number | string }) => (
  <Card className="p-4 print:border-slate-300 print:shadow-none">
    <p className="text-xs font-black uppercase tracking-wide text-slate-500">{label}</p>
    <strong className="mt-2 block text-3xl font-black text-slate-950">{value}</strong>
  </Card>
);

const TaskRows = ({ empty, tasks }: { empty: string; tasks: ReportTaskSummary[] }) =>
  tasks.length ? (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      {tasks.map((task) => (
        <div className="grid gap-2 border-b border-slate-100 p-3 last:border-b-0 sm:grid-cols-[1fr_120px_120px]" key={task.id}>
          <span className="font-bold text-slate-900">{task.title}</span>
          <span className="text-sm font-semibold capitalize text-slate-600">{statusLabel(task.status)}</span>
          <span className="text-sm font-semibold capitalize text-slate-600">{task.priority}</span>
        </div>
      ))}
    </div>
  ) : (
    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm font-semibold text-slate-500">{empty}</p>
  );

const FeedbackRows = ({ feedback }: { feedback: ReportFeedbackSummary[] }) =>
  feedback.length ? (
    <div className="grid gap-3">
      {feedback.map((item) => (
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-4 print:bg-white" key={item.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-sm text-slate-950">{item.authorName ?? item.author}</strong>
            <span className="text-xs font-bold text-slate-500">{formatDate(item.createdAt)}</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-700">{item.body}</p>
          <span className="mt-3 inline-flex rounded-full bg-white px-2 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
            {item.isResolved ? "Resolved" : "Open"}
          </span>
        </article>
      ))}
    </div>
  ) : (
    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm font-semibold text-slate-500">
      No recent client feedback.
    </p>
  );

export const ProjectReportPage = () => {
  const { projectId = "" } = useParams();
  const reportQuery = useQuery({
    queryKey: ["projects", projectId, "report"],
    queryFn: () => reportsService.getProjectReport(projectId),
    enabled: Boolean(projectId)
  });

  if (reportQuery.isLoading) {
    return <div className="h-96 animate-pulse rounded-lg bg-slate-200" />;
  }

  if (reportQuery.isError || !reportQuery.data) {
    return (
      <StateBlock
        title="Report could not load"
        description="The project report is temporarily unavailable."
        action={
          <Link className="font-black text-teal-700 hover:text-teal-900" to={`/projects/${projectId}`}>
            Back to project
          </Link>
        }
      />
    );
  }

  const report = reportQuery.data;

  return (
    <article className="mx-auto grid max-w-6xl gap-6 bg-slate-100 text-slate-950 print:bg-white">
      <div className="flex flex-col justify-between gap-3 print:hidden sm:flex-row sm:items-center">
        <Link className="text-sm font-black text-teal-700 hover:text-teal-900" to={`/projects/${projectId}`}>
          Back to project
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            onClick={() => void navigator.clipboard?.writeText(buildReportSummary(report))}
            type="button"
          >
            <Clipboard aria-hidden="true" size={16} />
            Copy Report Summary
          </button>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-black text-white transition hover:bg-teal-800"
            onClick={() => window.print()}
            type="button"
          >
            <Printer aria-hidden="true" size={16} />
            Print Report
          </button>
        </div>
      </div>

      <section className="rounded-lg bg-white p-6 shadow-sm shadow-slate-200/80 print:shadow-none">
        <p className="text-sm font-black uppercase tracking-wide text-teal-700">Progress report</p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_240px] lg:items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-950">{report.project.name}</h1>
            <p className="mt-2 text-lg font-bold text-slate-600">{report.project.clientName}</p>
          </div>
          <div className="rounded-lg bg-slate-950 p-4 text-white print:border print:border-slate-300 print:bg-white print:text-slate-950">
            <span className="text-sm font-black text-teal-200 print:text-slate-500">Completion percentage</span>
            <strong className="mt-2 block text-5xl font-black">{report.metrics.completionPercentage}%</strong>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-slate-500">Status</span>
            <p className="mt-1 font-black capitalize">{statusLabel(report.project.status)}</p>
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-slate-500">Start date</span>
            <p className="mt-1 font-black">{formatDate(report.project.startDate)}</p>
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-slate-500">Due date</span>
            <p className="mt-1 font-black">{formatDate(report.project.dueDate)}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total tasks" value={report.metrics.totalTasks} />
        <MetricCard label="Completed tasks" value={report.metrics.completedTasks} />
        <MetricCard label="In-progress tasks" value={report.metrics.inProgressTasks} />
        <MetricCard label="Review tasks" value={report.metrics.reviewTasks} />
        <MetricCard label="Overdue tasks" value={report.metrics.overdueTasks} />
      </section>

      {report.blockedOrUrgentTasks.length ? (
        <section className="rounded-lg border border-rose-200 bg-rose-50 p-5 print:border-slate-300 print:bg-white">
          <div className="flex items-center gap-2">
            <ShieldAlert aria-hidden="true" className="text-rose-700 print:text-slate-700" size={20} />
            <h2 className="text-xl font-black text-slate-950">Blocked or urgent tasks</h2>
          </div>
          <div className="mt-4">
            <TaskRows empty="No urgent work." tasks={report.blockedOrUrgentTasks} />
          </div>
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 print:shadow-none">
          <h2 className="text-xl font-black text-slate-950">Recent completed tasks</h2>
          <div className="mt-4">
            <TaskRows empty="No completed tasks yet." tasks={report.recentCompletedTasks} />
          </div>
        </Card>
        <Card className="p-5 print:shadow-none">
          <h2 className="text-xl font-black text-slate-950">Recent client feedback</h2>
          <div className="mt-4">
            <FeedbackRows feedback={report.recentClientFeedback} />
          </div>
        </Card>
      </section>
    </article>
  );
};
