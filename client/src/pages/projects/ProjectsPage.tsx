import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";

import { ProjectCard } from "../../components/projects/ProjectCard";
import { Button, StateBlock } from "../../components/ui";
import { getErrorMessage } from "../../lib/errors";
import { clientsService } from "../../services/clients.service";
import { projectsService } from "../../services/projects.service";
import type { ProjectStatus } from "../../types/domain";

const statuses: ProjectStatus[] = ["planning", "active", "review", "completed", "on_hold"];

export const ProjectsPage = () => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: projectsService.list });
  const clientsQuery = useQuery({ queryKey: ["clients"], queryFn: clientsService.list });
  const createProject = useMutation({
    mutationFn: projectsService.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setIsOpen(false);
    }
  });
  const projects = projectsQuery.data ?? [];

  return (
    <div className="grid gap-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Projects</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">Delivery pipeline</h1>
          <p className="mt-2 text-sm font-semibold text-slate-600">See status, due dates, and progress across client work.</p>
        </div>
        <Button className="gap-2 bg-teal-700 hover:bg-teal-800" onClick={() => setIsOpen(true)}>
          <Plus size={18} />
          New project
        </Button>
      </header>

      {projectsQuery.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div className="h-48 animate-pulse rounded-lg bg-slate-200" key={item} />
          ))}
        </div>
      ) : projectsQuery.isError ? (
        <StateBlock title="Projects could not load" description="Refresh the page or try again." />
      ) : projects.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <StateBlock
          title="No projects yet"
          description="Create the first project to start tracking delivery."
          action={<Button onClick={() => setIsOpen(true)}>New project</Button>}
        />
      )}

      {isOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
          <form
            className="grid w-full max-w-2xl gap-4 rounded-lg bg-white p-5 shadow-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              const firstClient = clientsQuery.data?.[0];
              createProject.mutate({
                name: String(formData.get("name") ?? ""),
                clientId: String(formData.get("clientId") || firstClient?.id || ""),
                status: String(formData.get("status") ?? "planning") as ProjectStatus,
                dueDate: String(formData.get("dueDate") || "2026-06-30"),
                progress: Number(formData.get("progress") || 0),
                description: String(formData.get("description") ?? "")
              });
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-teal-700">Create project</p>
                <h2 className="mt-1 text-2xl font-black text-slate-950">New project</h2>
              </div>
              <button aria-label="Close project modal" className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setIsOpen(false)} type="button">
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm font-black text-slate-700">
                Project name
                <input className="min-h-11 rounded-lg border border-slate-200 px-3" name="name" required />
              </label>
              <label className="grid gap-2 text-sm font-black text-slate-700">
                Client
                <select className="min-h-11 rounded-lg border border-slate-200 px-3" name="clientId">
                  {clientsQuery.data?.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.company}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-black text-slate-700">
                Status
                <select className="min-h-11 rounded-lg border border-slate-200 px-3 capitalize" name="status">
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-black text-slate-700">
                Due date
                <input className="min-h-11 rounded-lg border border-slate-200 px-3" name="dueDate" type="date" />
              </label>
              <label className="grid gap-2 text-sm font-black text-slate-700 md:col-span-2">
                Progress percentage
                <input className="min-h-11 rounded-lg border border-slate-200 px-3" max="100" min="0" name="progress" type="number" />
              </label>
              <label className="grid gap-2 text-sm font-black text-slate-700 md:col-span-2">
                Description
                <textarea className="min-h-24 rounded-lg border border-slate-200 p-3" name="description" />
              </label>
            </div>
            {createProject.isError ? (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-800">
                {getErrorMessage(createProject.error, "Project could not be created.")}
              </p>
            ) : null}
            <Button className="bg-teal-700 hover:bg-teal-800" isLoading={createProject.isPending} type="submit">
              Create project
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
};
