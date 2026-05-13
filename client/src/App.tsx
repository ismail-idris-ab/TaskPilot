import {
  BarChart3,
  BriefcaseBusiness,
  CheckSquare,
  Files,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Users,
  Building2,
  CreditCard,
  LogOut,
  Search
} from "lucide-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";

import { GuestRoute } from "./components/routing/GuestRoute";
import { Logo } from "./components/brand/Logo";
import { NotificationBell } from "./components/notifications/NotificationBell";
import { ProtectedRoute } from "./components/routing/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { useAuth } from "./hooks/useAuth";
import { LandingPage } from "./pages/LandingPage";
import { PricingPage } from "./pages/PricingPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ClientPortalPage } from "./pages/clientPortal/ClientPortalPage";
import { ClientsPage } from "./pages/clients/ClientsPage";
import { DashboardPage } from "./pages/dashboard/DashboardPage";
import { ProjectDetailsPage } from "./pages/projects/ProjectDetailsPage";
import { ProjectReportPage } from "./pages/projects/ProjectReportPage";
import { ProjectsPage } from "./pages/projects/ProjectsPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { WorkspacesPage } from "./pages/workspaces/WorkspacesPage";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Workspaces", href: "/workspaces", icon: Building2 },
  { label: "Projects", href: "/projects", icon: BriefcaseBusiness },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Tasks", href: "/tasks", icon: CheckSquare },
  { label: "Feedback", href: "/feedback", icon: MessageSquareText },
  { label: "Files", href: "/files", icon: Files },
  { label: "Billing", href: "/settings/billing", icon: CreditCard },
  { label: "Settings", href: "/settings/profile", icon: Settings }
];

const PlaceholderPage = ({ title }: { title: string }) => (
  <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60">
    <p className="text-sm font-black uppercase tracking-wide text-purple-700">Workspace</p>
    <h1 className="mt-2 text-3xl font-black text-slate-950">{title}</h1>
    <p className="mt-3 text-slate-600">This area is reserved for the next MVP phase.</p>
  </section>
);

const AppLayout = () => {
  const { logout, status, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="sticky top-0 z-30 flex flex-col gap-5 border-b border-slate-200 bg-white/95 p-4 backdrop-blur lg:h-screen lg:border-b-0 lg:border-r lg:p-5">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">
            Client project command center
          </p>
          <Logo className="mt-2" />
        </div>
        <nav aria-label="Main navigation" className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                className={({ isActive }) =>
                  [
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold transition",
                    isActive
                      ? "bg-teal-700 text-white"
                      : "text-slate-600 hover:bg-teal-50 hover:text-teal-800"
                  ].join(" ")
                }
                key={item.href}
                to={item.href}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={2} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="hidden items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 lg:mt-auto lg:flex">
          <BarChart3 aria-hidden="true" className="text-teal-700" size={18} />
          <div>
            <span className="block text-xs font-bold text-slate-500">Workspace</span>
            <strong className="block text-sm text-slate-950">Northstar Studio</strong>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 lg:w-[420px]">
              <Search className="text-slate-400" size={18} />
              <span className="text-sm font-semibold text-slate-500">Search projects, clients, or files</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <NotificationBell />
              <label className="sr-only" htmlFor="workspace-switcher">
                Workspace switcher
              </label>
              <select
                className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-black text-slate-700"
                id="workspace-switcher"
              >
                <option>Northstar Studio</option>
                <option>Sidecar Builds</option>
              </select>
              <div className="flex min-h-10 items-center gap-3 rounded-lg border border-slate-200 bg-white px-2 py-1.5">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                  {(user?.name ?? "Account")
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="hidden min-w-0 sm:block">
                  <strong className="block truncate text-sm text-slate-950">{user?.name ?? "Account"}</strong>
                  <span className="block truncate text-xs font-semibold text-slate-500">
                    {user?.email ?? "Signed in"}
                  </span>
                </div>
              </div>
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-black text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={status === "loading"}
                onClick={() => void logout()}
                type="button"
              >
                <LogOut aria-hidden="true" size={16} />
                Log out
              </button>
            </div>
          </div>
        </header>
        <main className="min-w-0 p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export const App = () => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false
          },
          mutations: {
            retry: false
          }
        }
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/workspaces" element={<WorkspacesPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:projectId" element={<ProjectDetailsPage />} />
                <Route path="/projects/:projectId/report" element={<ProjectReportPage />} />
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/tasks" element={<PlaceholderPage title="Tasks" />} />
                <Route path="/feedback" element={<PlaceholderPage title="Feedback" />} />
                <Route path="/files" element={<PlaceholderPage title="Files" />} />
                <Route path="/settings/*" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="/client-portal/:token" element={<ClientPortalPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/" element={<LandingPage />} />
            <Route path="*" element={<Navigate replace to="/" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};
