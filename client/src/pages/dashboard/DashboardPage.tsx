import { Link } from "react-router-dom";
import { Activity, CheckCircle2, FolderKanban, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Card, StateBlock } from "../../components/ui";
import { ProjectCard } from "../../components/projects/ProjectCard";
import { dashboardService } from "../../services/dashboard.service";

const metricIcons = [FolderKanban, Activity, CheckCircle2, Users];

export const DashboardPage = () => {
  const overviewQuery = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: dashboardService.overview
  });

  if (overviewQuery.isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div className="h-32 animate-pulse rounded-lg bg-slate-200" key={item} />
        ))}
      </div>
    );
  }

  if (overviewQuery.isError) {
    return <StateBlock title="Dashboard could not load" description="Refresh the page or try again in a moment." />;
  }

  const overview = overviewQuery.data;

  if (!overview) {
    return <StateBlock title="Dashboard is empty" description="No dashboard data is available yet." />;
  }

  const metrics = [
    { label: "Total projects", value: overview.totalProjects },
    { label: "Active projects", value: overview.activeProjects },
    { label: "Completed projects", value: overview.completedProjects },
    { label: "Total clients", value: overview.totalClients }
  ];

  return (
    <div className="grid gap-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Dashboard overview</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-black leading-tight text-slate-950 md:text-5xl">
            Project control center
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
            Track clients, project velocity, delivery dates, and the newest work moving through your agency.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-black text-white hover:bg-teal-800"
          to="/projects"
        >
          View projects
        </Link>
      </header>

      <section aria-label="Project status summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metricIcons[index];

          return (
            <Card className="p-5" key={metric.label}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-black text-slate-500">{metric.label}</span>
                <Icon className="text-teal-700" size={20} />
              </div>
              <strong className="mt-4 block text-4xl font-black text-slate-950">{metric.value}</strong>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-teal-700">Pipeline</p>
            <h2 className="mt-1 text-2xl font-black text-slate-950">Recent projects</h2>
          </div>
          <Link className="text-sm font-black text-teal-700 hover:text-teal-900" to="/projects">
            See all
          </Link>
        </div>
        {overview.recentProjects.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {overview.recentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <StateBlock
            title="No projects yet"
            description="Create your first project to start tracking progress, due dates, and client delivery."
            action={
              <Link className="font-black text-teal-700 hover:text-teal-900" to="/projects">
                Create a project
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
};
