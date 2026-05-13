import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "./App";
import { getCurrentSession, login, logout, register } from "./lib/auth";

vi.mock("./lib/auth", () => ({
  getCurrentSession: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn()
}));

const user = {
  id: "user-1",
  name: "Alex Morgan",
  email: "alex@example.com",
  role: "owner",
  avatar: null,
  isEmailVerified: true
};

const mockedGetCurrentSession = vi.mocked(getCurrentSession);
const mockedLogin = vi.mocked(login);
const mockedLogout = vi.mocked(logout);
const mockedRegister = vi.mocked(register);
const authOk = () => ({ data: { user }, message: "OK", success: true as const });
const logoutOk = () => ({
  data: { loggedOut: true },
  message: "OK",
  success: true as const
});

describe("App auth flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.history.pushState({}, "", "/");
    mockedGetCurrentSession.mockRejectedValue(new Error("Unauthenticated"));
    mockedLogin.mockResolvedValue(authOk());
    mockedRegister.mockResolvedValue(authOk());
    mockedLogout.mockResolvedValue(logoutOk());
  });

  it("shows the professional TaskPilot landing page with conversion CTAs", async () => {
    render(<App />);

    expect(
      await screen.findByRole("heading", {
        name: "Manage Client Projects Like a Professional Developer"
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "TaskPilot helps freelancers and small agencies organize tasks, client feedback, files, and project progress in one simple dashboard."
      )
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Start Free" })[0]).toHaveAttribute("href", "/register");
    expect(screen.getAllByRole("link", { name: "View Demo" })[0]).toHaveAttribute("href", "#demo");
    expect(screen.getByRole("heading", { name: /Client work breaks down/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Everything around the client project/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Give clients clarity/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Start lean, upgrade/i })).toBeInTheDocument();
    expect(screen.getAllByText("FAQ").length).toBeGreaterThan(0);
    expect(screen.getByText("White Label")).toBeInTheDocument();
    expect(screen.getByText("$99")).toBeInTheDocument();
  });

  it("shows a dedicated pricing page with upgrade placeholders", async () => {
    window.history.pushState({}, "", "/pricing");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Choose the plan that fits your client workload" })).toBeInTheDocument();
    expect(screen.getByText("2 active projects")).toBeInTheDocument();
    expect(screen.getByText("Client portal")).toBeInTheDocument();
    expect(screen.getByText("Custom domain placeholder")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Upgrade placeholder/i }).length).toBeGreaterThan(0);
  });

  it("redirects unauthenticated dashboard visitors to login", async () => {
    window.history.pushState({}, "", "/dashboard");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /Project control/i })).not.toBeInTheDocument();
  });

  it("redirects authenticated users away from login", async () => {
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/login");

    render(<App />);

    expect(await screen.findByRole("heading", { name: /Project control/i })).toBeInTheDocument();
    expect(screen.getByText("Alex Morgan")).toBeInTheDocument();
  });

  it("logs in with validated credentials and opens the dashboard", async () => {
    const tester = userEvent.setup();
    window.history.pushState({}, "", "/login");

    render(<App />);

    await tester.type(await screen.findByLabelText("Email"), "alex@example.com");
    await tester.type(screen.getByLabelText("Password"), "password123");
    await tester.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() =>
      expect(mockedLogin).toHaveBeenCalledWith({
        email: "alex@example.com",
        password: "password123"
      })
    );
    expect(await screen.findByRole("heading", { name: /Project control/i })).toBeInTheDocument();
  });

  it("registers a new account and opens the dashboard", async () => {
    const tester = userEvent.setup();
    window.history.pushState({}, "", "/register");

    render(<App />);

    await tester.type(await screen.findByLabelText("Your name"), "Alex Morgan");
    await tester.type(screen.getByLabelText("Email"), "alex@example.com");
    await tester.type(screen.getByLabelText("Password"), "password123");
    await tester.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() =>
      expect(mockedRegister).toHaveBeenCalledWith({
        name: "Alex Morgan",
        email: "alex@example.com",
        password: "password123"
      })
    );
    expect(await screen.findByRole("heading", { name: /Project control/i })).toBeInTheDocument();
  });

  it("logs out from the dashboard and returns to login", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/dashboard");

    render(<App />);

    await tester.click(await screen.findByRole("button", { name: "Log out" }));

    await waitFor(() => expect(mockedLogout).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });

  it("shows dashboard project and client summary cards", async () => {
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/dashboard");

    render(<App />);

    expect(await screen.findByText("Total projects")).toBeInTheDocument();
    expect(screen.getByText("Active projects")).toBeInTheDocument();
    expect(screen.getByText("Completed projects")).toBeInTheDocument();
    expect(screen.getByText("Total clients")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Recent projects" })).toBeInTheDocument();
  });

  it("shows notification bell unread count and marks notifications read", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/dashboard");

    render(<App />);

    const bell = await screen.findByRole("button", { name: /Notifications/i });
    expect(bell).toHaveTextContent("3");

    await tester.click(bell);

    expect(await screen.findByRole("heading", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByText("Task assigned")).toBeInTheDocument();
    expect(screen.getByText("Client feedback received")).toBeInTheDocument();

    await tester.click(screen.getByRole("button", { name: "Mark Task assigned as read" }));

    await waitFor(() => expect(screen.getByRole("button", { name: /Notifications/i })).toHaveTextContent("2"));
  });

  it("shows the billing settings placeholder for future payment integration", async () => {
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/settings/billing");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Billing settings" })).toBeInTheDocument();
    expect(screen.getByText("Paystack and Stripe integration placeholder")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Upgrade placeholder" })).toBeDisabled();
  });

  it("lets workspace owners manage settings pages and member removal", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/settings/profile");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Profile settings" })).toBeInTheDocument();
    expect(screen.getByLabelText("Display name")).toHaveValue("Alex Morgan");
    await tester.clear(screen.getByLabelText("Display name"));
    await tester.type(screen.getByLabelText("Display name"), "Alex Studio");
    await tester.click(screen.getByRole("button", { name: "Save profile" }));
    expect(await screen.findByText("Profile changes saved locally.")).toBeInTheDocument();

    await tester.click(screen.getByRole("link", { name: "Workspace" }));
    expect(await screen.findByRole("heading", { name: "Workspace settings" })).toBeInTheDocument();
    expect(screen.getByText("agency")).toBeInTheDocument();
    expect(screen.getByText("Usage limits")).toBeInTheDocument();
    await tester.clear(screen.getByLabelText("Workspace name"));
    await tester.type(screen.getByLabelText("Workspace name"), "Launch Studio");
    await tester.click(screen.getByRole("button", { name: "Save workspace" }));
    expect(await screen.findByText("Workspace settings saved.")).toBeInTheDocument();

    await tester.click(screen.getByRole("link", { name: "Team members" }));
    expect(await screen.findByRole("heading", { name: "Team members" })).toBeInTheDocument();
    expect(screen.getByText("Jamie Rivera")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Invite member placeholder" })).toBeDisabled();
    await tester.click(screen.getByRole("button", { name: "Remove Jamie Rivera" }));
    await waitFor(() => expect(screen.queryByText("Jamie Rivera")).not.toBeInTheDocument());

    await tester.click(screen.getByRole("link", { name: "Branding" }));
    expect(await screen.findByRole("heading", { name: "Client portal branding settings" })).toBeInTheDocument();
    expect(screen.getByText("Upload logo placeholder")).toBeInTheDocument();
    expect(screen.getByText("Set brand color placeholder")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Remove TaskPilot branding from client portal" })).toBeDisabled();
  });

  it("protects owner-only settings actions for non-owner workspace members", async () => {
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.localStorage.setItem(
      "taskpilot.demo.v1",
      JSON.stringify({
        workspaces: [
          {
            id: "workspace-member",
            name: "Member Studio",
            role: "member",
            plan: "pro",
            projectCount: 1,
            members: [
              {
                id: "member-current",
                name: "Alex Morgan",
                email: "alex@example.com",
                role: "member",
                status: "active",
                joinedAt: new Date().toISOString()
              }
            ]
          }
        ]
      })
    );
    window.history.pushState({}, "", "/settings/workspace");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Workspace settings" })).toBeInTheDocument();
    expect(screen.getByText("Owner permission required")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save workspace" })).toBeDisabled();

    await userEvent.setup().click(screen.getByRole("link", { name: "Team members" }));
    expect(await screen.findByRole("heading", { name: "Team members" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Invite member placeholder" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Remove/i })).not.toBeInTheDocument();
  });

  it("shows a clear free plan upgrade message when a client limit is reached", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.localStorage.setItem(
      "taskpilot.demo.v1",
      JSON.stringify({
        clients: [
          {
            id: "client-one",
            name: "Maya Chen",
            company: "Aster Labs",
            email: "maya@aster.test",
            createdAt: new Date().toISOString()
          },
          {
            id: "client-two",
            name: "Owen Patel",
            company: "BrightDesk",
            email: "owen@brightdesk.test",
            createdAt: new Date().toISOString()
          }
        ],
        workspaces: [
          {
            id: "workspace-free",
            name: "Solo Studio",
            role: "owner",
            plan: "free",
            projectCount: 2
          }
        ]
      })
    );
    window.history.pushState({}, "", "/clients");

    render(<App />);

    await tester.click(await screen.findByRole("button", { name: "New client" }));
    await tester.type(screen.getByLabelText("Client name"), "Nova Retail");
    await tester.type(screen.getByLabelText("Company"), "Nova Retail LLC");
    await tester.type(screen.getByLabelText("Email"), "hello@nova.test");
    await tester.click(screen.getByRole("button", { name: "Create client" }));

    expect(
      await screen.findByText("Free plan limit reached: 2 clients included. Upgrade to Pro to add unlimited clients.")
    ).toBeInTheDocument();
  });

  it("creates a client from the clients page", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/clients");

    render(<App />);

    await tester.click(await screen.findByRole("button", { name: "New client" }));
    await tester.type(screen.getByLabelText("Client name"), "Nova Retail");
    await tester.type(screen.getByLabelText("Company"), "Nova Retail LLC");
    await tester.type(screen.getByLabelText("Email"), "hello@nova.test");
    await tester.click(screen.getByRole("button", { name: "Create client" }));

    expect(await screen.findByText("Nova Retail")).toBeInTheDocument();
    expect(screen.getByText("hello@nova.test")).toBeInTheDocument();
  });

  it("creates a project from the projects page and opens project details", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/projects");

    render(<App />);

    await tester.click(await screen.findByRole("button", { name: "New project" }));
    await tester.type(screen.getByLabelText("Project name"), "Analytics rebuild");
    await tester.click(screen.getByRole("button", { name: "Create project" }));

    expect(await screen.findByText("Analytics rebuild")).toBeInTheDocument();

    await tester.click(screen.getByRole("link", { name: "Analytics rebuild" }));

    expect(await screen.findByRole("heading", { name: "Analytics rebuild" })).toBeInTheDocument();
    expect(screen.getByText("Project details")).toBeInTheDocument();
  });

  it("manages project tasks on the Kanban board", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/projects/project-portal");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Client portal rebuild" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Task board" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Backlog" })).toBeInTheDocument();

    await tester.click(screen.getByRole("button", { name: "New task" }));
    await tester.type(screen.getByLabelText("Task title"), "Build invoice audit trail");
    await tester.type(screen.getByLabelText("Description"), "Track invoice changes for client approvals.");
    await tester.selectOptions(screen.getByLabelText("Priority"), "high");
    await tester.type(screen.getByLabelText("Due date"), "2026-06-18");
    await tester.click(screen.getByRole("button", { name: "Create task" }));

    expect(await screen.findByText("Build invoice audit trail")).toBeInTheDocument();
    expect(screen.getAllByText("High").length).toBeGreaterThan(0);

    await tester.selectOptions(screen.getByLabelText("Status for Build invoice audit trail"), "review");
    await waitFor(() =>
      expect(screen.getByLabelText("Status for Build invoice audit trail")).toHaveValue("review")
    );

    await tester.click(screen.getByRole("button", { name: "Edit Build invoice audit trail" }));
    await tester.clear(screen.getByLabelText("Task title"));
    await tester.type(screen.getByLabelText("Task title"), "Build billing audit trail");
    await tester.click(screen.getByRole("button", { name: "Save task" }));

    expect(await screen.findByText("Build billing audit trail")).toBeInTheDocument();

    await tester.click(screen.getByRole("button", { name: "Edit Build billing audit trail" }));
    expect(await screen.findByRole("heading", { name: "Comments and feedback" })).toBeInTheDocument();
    await tester.type(screen.getByLabelText("Comment"), "Client asked to include invoice approval notes.");
    await tester.selectOptions(screen.getByLabelText("Comment type"), "client_feedback");
    await tester.click(screen.getByRole("button", { name: "Add comment" }));

    expect(await screen.findByText("Client asked to include invoice approval notes.")).toBeInTheDocument();
    expect(screen.getByText("Alex Morgan")).toBeInTheDocument();

    await tester.click(await screen.findByRole("button", { name: "Mark feedback resolved" }));

    expect(await screen.findByText("Resolved")).toBeInTheDocument();
    await tester.click(screen.getByRole("button", { name: "Cancel" }));

    await tester.click(screen.getByRole("button", { name: "Delete Build billing audit trail" }));

    await waitFor(() => expect(screen.queryByText("Build billing audit trail")).not.toBeInTheDocument());
  }, 15000);

  it("generates a client portal link and shows a public project status page", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/projects/project-portal");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Client portal rebuild" })).toBeInTheDocument();

    await tester.click(screen.getByRole("button", { name: "Generate client portal link" }));

    const portalLink = await screen.findByRole("link", { name: /Open client portal/i });
    expect(portalLink).toHaveAttribute("href", expect.stringContaining("/client-portal/"));

    await tester.click(portalLink);

    expect(await screen.findByRole("heading", { name: "Client portal rebuild" })).toBeInTheDocument();
    expect(screen.getByText("Project status")).toBeInTheDocument();
    expect(screen.getAllByText("Completed tasks").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Tasks in progress").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Tasks awaiting review").length).toBeGreaterThan(0);
    expect(screen.queryByText("Internal launch note")).not.toBeInTheDocument();

    await tester.type(screen.getByLabelText("Feedback"), "The review notes look clear for our team.");
    await tester.click(screen.getByRole("button", { name: "Send feedback" }));

    expect(await screen.findByText("The review notes look clear for our team.")).toBeInTheDocument();
  });

  it("uploads and deletes a task attachment from the task modal", async () => {
    const tester = userEvent.setup();
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/projects/project-portal");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Client portal rebuild" })).toBeInTheDocument();
    await tester.click(await screen.findByRole("button", { name: "Edit Map existing client approval flows" }));

    expect(await screen.findByRole("heading", { name: "Attachments" })).toBeInTheDocument();

    const file = new File(["handoff notes"], "handoff-notes.txt", { type: "text/plain" });
    await tester.upload(screen.getByLabelText("Upload attachment"), file);

    expect(await screen.findByText("handoff-notes.txt")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open handoff-notes.txt" })).toHaveAttribute("href", expect.stringContaining("handoff-notes.txt"));

    await tester.click(screen.getByRole("button", { name: "Delete handoff-notes.txt" }));

    await waitFor(() => expect(screen.queryByText("handoff-notes.txt")).not.toBeInTheDocument());
  });

  it("shows a professional project progress report", async () => {
    const tester = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText
      }
    });
    vi.spyOn(window, "print").mockImplementation(() => undefined);
    mockedGetCurrentSession.mockResolvedValue(authOk());
    window.history.pushState({}, "", "/projects/project-portal/report");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Client portal rebuild" })).toBeInTheDocument();
    expect(screen.getByText("Progress report")).toBeInTheDocument();
    expect(screen.getByText("Aster Labs")).toBeInTheDocument();
    expect(screen.getByText("Total tasks")).toBeInTheDocument();
    expect(screen.getByText("Completion percentage")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Recent client feedback" })).toBeInTheDocument();

    await tester.click(screen.getByRole("button", { name: "Copy Report Summary" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Client portal rebuild"));

    await tester.click(screen.getByRole("button", { name: "Print Report" }));
    expect(window.print).toHaveBeenCalledTimes(1);
  });
});
