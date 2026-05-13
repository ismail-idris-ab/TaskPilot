import { CreditCard, ExternalLink, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Card } from "../../components/ui";
import { planDefinitions } from "../../lib/plans";
import { clientsService } from "../../services/clients.service";
import { projectsService } from "../../services/projects.service";
import { workspacesService } from "../../services/workspaces.service";

const formatPlan = (value: string) => value.replace("_", " ");

export const BillingSettingsPage = () => {
  const workspacesQuery = useQuery({ queryKey: ["workspaces"], queryFn: workspacesService.list });
  const clientsQuery = useQuery({ queryKey: ["clients"], queryFn: clientsService.list });
  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: projectsService.list });
  const workspace = workspacesQuery.data?.[0];
  const activeProjects = (projectsQuery.data ?? []).filter((project) =>
    ["planning", "active", "review"].includes(project.status)
  ).length;

  return (
    <div className="grid gap-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Billing</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">Billing settings</h1>
          <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-600">
            <span className="block">Paystack and Stripe integration placeholder</span>
            <span className="block">Checkout, subscription sync, webhooks, and invoices will attach here later.</span>
          </p>
        </div>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled
          type="button"
        >
          <CreditCard aria-hidden="true" size={18} />
          Upgrade placeholder
        </button>
      </header>

      <section className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
        <Card className="p-5">
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">Current workspace plan</p>
          <h2 className="mt-3 text-3xl font-black capitalize text-slate-950">
            {workspace ? formatPlan(workspace.plan) : "Loading"}
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-600">{workspace?.name ?? "Fetching workspace details"}</p>
          <div className="mt-5 grid gap-3">
            {[
              ["Workspaces", workspacesQuery.data?.length ?? 0],
              ["Active projects", activeProjects],
              ["Clients", clientsQuery.data?.length ?? 0]
            ].map(([label, value]) => (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3" key={label}>
                <span className="text-sm font-bold text-slate-600">{label}</span>
                <strong className="text-sm font-black text-slate-950">{value}</strong>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {planDefinitions
            .filter((plan) => plan.key !== "free")
            .map((plan) => (
              <Card className="grid content-between gap-5 p-5" key={plan.key}>
                <div>
                  <h2 className="text-xl font-black text-slate-950">{plan.name}</h2>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{plan.description}</p>
                  <ul className="mt-4 grid gap-2">
                    {[...plan.limits, ...plan.features].slice(0, 4).map((item) => (
                      <li className="flex gap-2 text-sm font-bold text-slate-700" key={item}>
                        <ShieldCheck aria-hidden="true" className="shrink-0 text-emerald-600" size={17} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-black text-slate-500"
                  disabled
                  type="button"
                >
                  <ExternalLink aria-hidden="true" size={16} />
                  Connect checkout later
                </button>
              </Card>
            ))}
        </div>
      </section>
    </div>
  );
};
