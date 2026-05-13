import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { Card, StateBlock } from "../../components/ui";
import { ClientPortalInvitePanel } from "../../components/clientPortal/ClientPortalInvitePanel";
import { formatStatus } from "../../components/projects/ProjectCard";
import { KanbanBoard } from "../../components/tasks/KanbanBoard";
import { projectsService } from "../../services/projects.service";

export const ProjectDetailsPage = () => {
  const { projectId = "" } = useParams();
  const projectQuery = useQuery({
    queryKey: ["projects", projectId],
    queryFn: () => projectsService.getById(projectId),
    enabled: Boolean(projectId)
  });

  if (projectQuery.isLoading) {
    return <div className="h-72 animate-pulse rounded-lg bg-slate-200" />;
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <StateBlock
        title="Project could not load"
        description="The project may have been removed or you may not have access."
        action={
          <Link className="font-black text-teal-700 hover:text-teal-900" to="/projects">
            Back to projects
          </Link>
        }
      />
    );
  }

  const project = projectQuery.data;

  return (
    <div className="grid gap-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Project details</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">{project.name}</h1>
          <p className="mt-2 text-sm font-semibold text-slate-600">{project.clientName}</p>
        </div>
        <Link className="text-sm font-black text-teal-700 hover:text-teal-900" to="/projects">
          Back to projects
        </Link>
        <Link
          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-black text-white transition hover:bg-teal-800"
          to={`/projects/${project.id}/report`}
        >
          View progress report
        </Link>
      </header>
      <div className="grid gap-4 lg:grid-cols-[0.65fr_0.35fr]">
        <Card className="p-5">
          <h2 className="text-xl font-black text-slate-950">Project brief</h2>
          <p className="mt-3 leading-7 text-slate-600">{project.description || "No description has been added yet."}</p>
        </Card>
        <Card className="grid gap-4 p-5">
          <div>
            <span className="text-sm font-black text-slate-500">Status</span>
            <p className="mt-1 text-lg font-black capitalize text-slate-950">{formatStatus(project.status)}</p>
          </div>
          <div>
            <span className="text-sm font-black text-slate-500">Due date</span>
            <p className="mt-1 text-lg font-black text-slate-950">{project.dueDate}</p>
          </div>
          <div>
            <span className="text-sm font-black text-slate-500">Progress</span>
            <p className="mt-1 text-lg font-black text-slate-950">{project.progress}%</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-teal-600" style={{ width: `${project.progress}%` }} />
            </div>
          </div>
        </Card>
      </div>
      <ClientPortalInvitePanel project={project} />
      <KanbanBoard projectId={project.id} />
    </div>
  );
};
