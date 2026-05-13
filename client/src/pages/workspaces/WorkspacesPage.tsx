import { useQuery } from "@tanstack/react-query";

import { Card, StateBlock } from "../../components/ui";
import { workspacesService } from "../../services/workspaces.service";

export const WorkspacesPage = () => {
  const workspacesQuery = useQuery({
    queryKey: ["workspaces"],
    queryFn: workspacesService.list
  });
  const workspaces = workspacesQuery.data ?? [];

  if (workspacesQuery.isLoading) {
    return <div className="h-48 animate-pulse rounded-lg bg-slate-200" />;
  }

  if (workspacesQuery.isError) {
    return <StateBlock title="Workspaces could not load" description="Your workspace list is temporarily unavailable." />;
  }

  return (
    <div className="grid gap-6">
      <header>
        <p className="text-sm font-black uppercase tracking-wide text-teal-700">Workspaces</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950">Agency spaces</h1>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        {workspaces.map((workspace) => (
          <Card className="p-5" key={workspace.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-950">{workspace.name}</h2>
                <p className="mt-1 text-sm font-semibold capitalize text-slate-500">{workspace.role}</p>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black capitalize text-teal-700">
                {workspace.plan.replace("_", " ")}
              </span>
            </div>
            <p className="mt-6 text-sm font-bold text-slate-600">{workspace.projectCount} active records</p>
          </Card>
        ))}
      </div>
    </div>
  );
};
