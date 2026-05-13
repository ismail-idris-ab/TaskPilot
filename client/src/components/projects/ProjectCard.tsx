import { Link } from "react-router-dom";

import type { Project } from "../../types/domain";

const statusStyles: Record<Project["status"], string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  completed: "bg-slate-100 text-slate-700 ring-slate-200",
  on_hold: "bg-amber-50 text-amber-800 ring-amber-200",
  planning: "bg-sky-50 text-sky-700 ring-sky-200",
  review: "bg-violet-50 text-violet-700 ring-violet-200"
};

export const formatStatus = (status: Project["status"]) => status.replace("_", " ");

export const ProjectCard = ({ project }: { project: Project }) => (
  <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/70">
    <div className="flex items-start justify-between gap-4">
      <div>
        <Link className="text-lg font-black text-slate-950 hover:text-teal-700" to={`/projects/${project.id}`}>
          {project.name}
        </Link>
        <p className="mt-1 text-sm font-semibold text-slate-500">{project.clientName}</p>
      </div>
      <span className={`rounded-full px-3 py-1 text-xs font-black capitalize ring-1 ${statusStyles[project.status]}`}>
        {formatStatus(project.status)}
      </span>
    </div>
    <div className="mt-5 grid gap-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-slate-500">Due date</span>
        <span className="font-black text-slate-900">{project.dueDate}</span>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-bold text-slate-500">Progress</span>
          <span className="font-black text-slate-900">{project.progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-teal-600" style={{ width: `${project.progress}%` }} />
        </div>
      </div>
    </div>
  </article>
);
