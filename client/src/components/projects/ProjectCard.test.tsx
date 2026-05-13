import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ProjectCard, formatStatus } from "./ProjectCard";
import type { Project } from "../../types/domain";

const project: Project = {
  id: "project-1",
  clientId: "client-1",
  clientName: "Aster Labs",
  name: "Client portal rebuild",
  status: "review",
  dueDate: "2026-06-15",
  progress: 45,
  description: "Rebuild the client portal experience.",
  createdAt: "2026-05-01T00:00:00.000Z"
};

describe("ProjectCard", () => {
  it("formats underscore statuses for display", () => {
    expect(formatStatus("on_hold")).toBe("on hold");
  });

  it("renders project summary details and links to project details", () => {
    render(
      <MemoryRouter>
        <ProjectCard project={project} />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Client portal rebuild" })).toHaveAttribute("href", "/projects/project-1");
    expect(screen.getByText("Aster Labs")).toBeInTheDocument();
    expect(screen.getByText("review")).toBeInTheDocument();
    expect(screen.getByText("2026-06-15")).toBeInTheDocument();
    expect(screen.getByText("45%")).toBeInTheDocument();
  });
});
