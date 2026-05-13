import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, LockKeyhole, Palette, ShieldAlert, Upload, UserRound, UsersRound } from "lucide-react";

import { Button, Card, StateBlock } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { planDefinitions } from "../../lib/plans";
import { clientsService } from "../../services/clients.service";
import { projectsService } from "../../services/projects.service";
import { workspacesService } from "../../services/workspaces.service";
import type { PlanKey, Workspace, WorkspaceMember } from "../../types/domain";
import { BillingSettingsPage } from "./BillingSettingsPage";

const settingsNav = [
  { label: "Profile", to: "/settings/profile" },
  { label: "Workspace", to: "/settings/workspace" },
  { label: "Team members", to: "/settings/team" },
  { label: "Billing", to: "/settings/billing" },
  { label: "Branding", to: "/settings/branding" }
];

const formatPlan = (value: string) => value.replace("_", " ");

const planCaps: Record<PlanKey, Array<[string, string]>> = {
  free: [
    ["Workspaces", "1"],
    ["Active projects", "2"],
    ["Clients", "2"],
    ["Tasks", "20"],
    ["White label", "No"]
  ],
  pro: [
    ["Projects", "Unlimited"],
    ["Clients", "Unlimited"],
    ["Tasks", "Unlimited"],
    ["Client portal", "Included"],
    ["Reports", "Included"]
  ],
  agency: [
    ["Everything in Pro", "Included"],
    ["Team members", "Included"],
    ["Advanced reports", "Included"],
    ["Branded client portal", "Included"]
  ],
  white_label: [
    ["Everything in Agency", "Included"],
    ["Custom logo", "Included"],
    ["Custom domain", "Placeholder"],
    ["TaskPilot branding", "Can be removed"]
  ]
};

const defaultMembers = (workspace?: Workspace): WorkspaceMember[] =>
  workspace?.members?.length
    ? workspace.members
    : [
        {
          id: "member-current",
          name: "Alex Morgan",
          email: "alex@example.com",
          role: workspace?.role ?? "owner",
          status: "active",
          joinedAt: new Date().toISOString()
        }
      ];

const OwnerNotice = ({ isOwner }: { isOwner: boolean }) =>
  isOwner ? null : (
    <div className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-black text-amber-800">
      <ShieldAlert aria-hidden="true" size={16} />
      Owner permission required
    </div>
  );

const SettingsShell = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-6">
    <header>
      <p className="text-sm font-black uppercase tracking-wide text-teal-700">Settings</p>
      <h1 className="mt-2 text-4xl font-black text-slate-950">Account and workspace controls</h1>
      <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-slate-600">
        Manage profile preferences, workspace operations, team access, billing readiness, and client portal presentation.
      </p>
    </header>
    <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
      <nav aria-label="Settings navigation" className="grid content-start gap-2">
        {settingsNav.map((item) => (
          <NavLink
            className={({ isActive }) =>
              [
                "rounded-lg px-3 py-2 text-sm font-black transition",
                isActive ? "bg-teal-700 text-white" : "bg-white text-slate-600 hover:bg-teal-50 hover:text-teal-800"
              ].join(" ")
            }
            key={item.to}
            to={item.to}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div>{children}</div>
    </div>
  </div>
);

const useWorkspaceSettings = () => {
  const workspacesQuery = useQuery({ queryKey: ["workspaces"], queryFn: workspacesService.list });
  const clientsQuery = useQuery({ queryKey: ["clients"], queryFn: clientsService.list });
  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: projectsService.list });
  const workspace = workspacesQuery.data?.[0];
  const activeProjects = (projectsQuery.data ?? []).filter((project) =>
    ["planning", "active", "review"].includes(project.status)
  ).length;

  return {
    activeProjects,
    clients: clientsQuery.data ?? [],
    clientsQuery,
    projects: projectsQuery.data ?? [],
    projectsQuery,
    workspace,
    workspacesQuery
  };
};

const ProfileSettings = () => {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(user?.name ?? "");
  const [message, setMessage] = useState("");

  return (
    <div className="grid gap-4">
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-lg bg-teal-700 text-lg font-black text-white">
            {(displayName || "Account")
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-teal-700">Profile</p>
            <h2 className="mt-1 text-3xl font-black text-slate-950">Profile settings</h2>
            <p className="mt-2 text-sm font-semibold text-slate-600">{user?.email}</p>
          </div>
        </div>
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            setMessage("Profile changes saved locally.");
          }}
        >
          <label className="grid gap-2 text-sm font-black text-slate-700">
            Display name
            <input
              className="min-h-11 rounded-lg border border-slate-200 px-3"
              onChange={(event) => setDisplayName(event.target.value)}
              value={displayName}
            />
          </label>
          <div className="grid gap-3 md:grid-cols-2">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-500"
              disabled
              type="button"
            >
              <Camera aria-hidden="true" size={17} />
              Update avatar placeholder
            </button>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-500"
              disabled
              type="button"
            >
              <LockKeyhole aria-hidden="true" size={17} />
              Update password placeholder
            </button>
          </div>
          {message ? <p className="rounded-lg bg-emerald-50 p-3 text-sm font-black text-emerald-700">{message}</p> : null}
          <Button className="w-fit bg-teal-700 hover:bg-teal-800" type="submit">
            Save profile
          </Button>
        </form>
      </Card>
    </div>
  );
};

const WorkspaceSettings = () => {
  const queryClient = useQueryClient();
  const { activeProjects, clients, workspace, workspacesQuery } = useWorkspaceSettings();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const isOwner = workspace?.role === "owner";

  useEffect(() => {
    if (workspace && !name) {
      setName(workspace.name);
    }
  }, [name, workspace]);

  const updateWorkspace = useMutation({
    mutationFn: () => workspacesService.update(workspace!.id, { name }),
    onSuccess: async () => {
      setMessage("Workspace settings saved.");
      await queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    }
  });

  if (workspacesQuery.isLoading) {
    return <div className="h-72 animate-pulse rounded-lg bg-slate-200" />;
  }

  if (!workspace) {
    return <StateBlock title="Workspace unavailable" description="No active workspace could be found." />;
  }

  return (
    <div className="grid gap-4">
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-teal-700">Workspace</p>
            <h2 className="mt-1 text-3xl font-black text-slate-950">Workspace settings</h2>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Current plan: <span className="capitalize">{formatPlan(workspace.plan)}</span>
            </p>
          </div>
          <OwnerNotice isOwner={isOwner} />
        </div>
        <form
          className="mt-6 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            updateWorkspace.mutate();
          }}
        >
          <label className="grid gap-2 text-sm font-black text-slate-700">
            Workspace name
            <input
              className="min-h-11 rounded-lg border border-slate-200 px-3 disabled:bg-slate-50 disabled:text-slate-500"
              disabled={!isOwner}
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
          </label>
          {message ? <p className="rounded-lg bg-emerald-50 p-3 text-sm font-black text-emerald-700">{message}</p> : null}
          <Button className="w-fit bg-teal-700 hover:bg-teal-800" disabled={!isOwner} isLoading={updateWorkspace.isPending} type="submit">
            Save workspace
          </Button>
        </form>
      </Card>

      <Card className="p-5">
        <h3 className="text-xl font-black text-slate-950">Usage limits</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            ["Active projects", activeProjects],
            ["Clients", clients.length],
            ["Workspace members", defaultMembers(workspace).filter((member) => member.status !== "removed").length]
          ].map(([label, value]) => (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4" key={label}>
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">{label}</span>
              <strong className="mt-2 block text-3xl font-black text-slate-950">{value}</strong>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {planCaps[workspace.plan].map(([label, value]) => (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3" key={label}>
              <span className="text-sm font-bold text-slate-600">{label}</span>
              <strong className="text-sm font-black text-slate-950">{value}</strong>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

const TeamMembersSettings = () => {
  const queryClient = useQueryClient();
  const { workspace, workspacesQuery } = useWorkspaceSettings();
  const isOwner = workspace?.role === "owner";
  const members = defaultMembers(workspace).filter((member) => member.status !== "removed");
  const removeMember = useMutation({
    mutationFn: (memberId: string) => workspacesService.removeMember(workspace!.id, memberId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    }
  });

  if (workspacesQuery.isLoading) {
    return <div className="h-72 animate-pulse rounded-lg bg-slate-200" />;
  }

  return (
    <Card className="p-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Access</p>
          <h2 className="mt-1 text-3xl font-black text-slate-950">Team members</h2>
          <p className="mt-2 text-sm font-semibold text-slate-600">Invite collaborators later; remove active members when you own the workspace.</p>
        </div>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-500 disabled:cursor-not-allowed disabled:opacity-60"
          disabled
          type="button"
        >
          <UsersRound aria-hidden="true" size={17} />
          Invite member placeholder
        </button>
      </div>
      <div className="mt-5 grid gap-3">
        {members.map((member) => (
          <article className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 md:flex-row md:items-center" key={member.id}>
            <div>
              <h3 className="font-black text-slate-950">{member.name}</h3>
              <p className="mt-1 text-sm font-semibold text-slate-600">{member.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black capitalize text-slate-700">{member.role}</span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black capitalize text-emerald-700">{member.status}</span>
              {isOwner && member.role !== "owner" ? (
                <button
                  className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-black text-rose-700 hover:bg-rose-50"
                  disabled={removeMember.isPending}
                  onClick={() => removeMember.mutate(member.id)}
                  type="button"
                >
                  Remove {member.name}
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <div className="mt-4">
        <OwnerNotice isOwner={Boolean(isOwner)} />
      </div>
    </Card>
  );
};

const BrandingSettings = () => {
  const { workspace, workspacesQuery } = useWorkspaceSettings();
  const isOwner = workspace?.role === "owner";
  const canWhiteLabel = workspace?.plan === "white_label";

  if (workspacesQuery.isLoading) {
    return <div className="h-72 animate-pulse rounded-lg bg-slate-200" />;
  }

  return (
    <div className="grid gap-4">
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-teal-700">Client portal</p>
            <h2 className="mt-1 text-3xl font-black text-slate-950">Client portal branding settings</h2>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              White Label workspaces can remove TaskPilot branding from the client-facing portal.
            </p>
          </div>
          <OwnerNotice isOwner={Boolean(isOwner)} />
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <button
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-500"
            disabled
            type="button"
          >
            <Upload aria-hidden="true" size={17} />
            Upload logo placeholder
          </button>
          <button
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-black text-slate-500"
            disabled
            type="button"
          >
            <Palette aria-hidden="true" size={17} />
            Set brand color placeholder
          </button>
        </div>
        <label className="mt-6 flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm font-black text-slate-800">
          <input
            aria-label="Remove TaskPilot branding from client portal"
            className="mt-1 h-4 w-4 accent-teal-700"
            defaultChecked={Boolean(workspace?.branding?.removeTaskPilotBranding)}
            disabled={!isOwner || !canWhiteLabel}
            type="checkbox"
          />
          <span>
            Remove TaskPilot branding from client portal
            <span className="mt-1 block text-xs font-bold text-slate-500">
              {canWhiteLabel ? "Available on this plan." : "Requires the White Label plan."}
            </span>
          </span>
        </label>
      </Card>

      <Card className="p-5">
        <h3 className="text-xl font-black text-slate-950">Plan capability</h3>
        <p className="mt-2 text-sm font-semibold capitalize text-slate-600">
          {workspace?.plan ? formatPlan(workspace.plan) : "No plan"} workspace
        </p>
        <div className="mt-4 grid gap-2">
          {planDefinitions
            .find((plan) => plan.key === workspace?.plan)
            ?.features.map((feature) => (
              <div className="rounded-lg border border-slate-200 p-3 text-sm font-bold text-slate-700" key={feature}>
                {feature}
              </div>
            ))}
        </div>
      </Card>
    </div>
  );
};

export const SettingsPage = () => (
  <SettingsShell>
    <Routes>
      <Route path="/" element={<Navigate replace to="profile" />} />
      <Route path="profile" element={<ProfileSettings />} />
      <Route path="workspace" element={<WorkspaceSettings />} />
      <Route path="team" element={<TeamMembersSettings />} />
      <Route path="billing" element={<BillingSettingsPage />} />
      <Route path="branding" element={<BrandingSettings />} />
      <Route path="*" element={<Navigate replace to="profile" />} />
    </Routes>
  </SettingsShell>
);
