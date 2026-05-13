# TaskPilot Testing Guide

TaskPilot uses Vitest across the backend and frontend. Backend route tests use Supertest against the Express app. Frontend tests use React Testing Library with jsdom.

## Test Commands

Run everything:

```bash
npm test
```

Run backend tests only:

```bash
npm --workspace server run test
```

Run frontend tests only:

```bash
npm --workspace client run test
```

Run type checks:

```bash
npm run typecheck
```

Run production builds:

```bash
npm run build
```

## Backend Testing

Backend tests live under `server/src/**/*.test.ts`.

Current coverage includes:

- Health and not-found responses.
- Auth route validation and protected current-user access.
- Workspace route validation and owner/member permission failures.
- Project list, create, fetch, validation, and unauthenticated failures.
- Task route validation and protected access.
- Comment, notification, attachment, project report, and client portal route protection.
- Service-level workspace isolation for project tasks.
- Public client portal safe-field exposure.
- Input sanitization, centralized validation errors, CORS, env config, cookie config, upload restrictions, plan limits, JWTs, and password utilities.

### API Test Example

Use Supertest against `app` and a signed auth cookie:

```ts
import request from "supertest";

import { app } from "../app.js";
import { authCookie, testIds } from "../test/fixtures.js";

it("fetches one project for an authenticated user", async () => {
  const response = await request(app)
    .get(`/api/projects/${testIds.project}`)
    .set("Cookie", [authCookie()]);

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
});
```

### Permission Test Example

For route permission tests, mock the persistence boundary and assert the protected controller/service is not called:

```ts
vi.mock("../models/workspaceMember.model.js", () => ({
  WorkspaceMember: {
    findOne: vi.fn()
  }
}));

vi.mocked(WorkspaceMember.findOne).mockResolvedValue(null);

const response = await request(app)
  .get(`/api/workspaces/${testIds.workspace}`)
  .set("Cookie", [authCookie()]);

expect(response.status).toBe(403);
expect(response.body.message).toBe("Workspace access denied");
```

### Seed Test Data

Shared deterministic IDs and payloads live in `server/src/test/fixtures.ts`.

Use these for route tests that need stable object IDs, JWT cookies, or example project payloads. Keep fixtures small and explicit so tests remain easy to read.

## Frontend Testing

Frontend tests live under `client/src/**/*.test.tsx` and `client/src/**/*.test.ts`.

Current coverage includes:

- App auth and routing flows.
- Dashboard, clients, projects, tasks, comments, attachments, reports, pricing, settings, and client portal demo flows.
- API client cookie configuration.
- Reusable component examples for `Button` and `ProjectCard`.

Prefer React Testing Library queries by role, label, and visible text. Avoid testing Tailwind class names unless the class is the behavior under test.

## Manual QA Checklist

### Auth

- Register a new user and confirm a default workspace is created.
- Log in with valid credentials.
- Confirm invalid login shows a clean error.
- Refresh a protected page and confirm the user session persists.
- Log out and confirm protected pages redirect to login.

### Workspaces and Permissions

- Create a workspace.
- Switch between available workspaces.
- Confirm a non-member cannot access another workspace URL.
- As owner, update workspace name.
- As non-owner, confirm workspace update and member removal controls are unavailable or rejected.
- Remove a non-owner member and confirm they lose access.

### Clients

- Create a client with valid email.
- Confirm invalid client email is rejected.
- Confirm Free plan client limit messaging appears at the limit.
- Confirm clients from one workspace do not appear in another workspace.

### Projects

- Create a project for a valid client.
- Confirm invalid due dates and progress values are rejected.
- Confirm project cards show client, status, due date, and progress.
- Confirm Free plan active project limits are enforced.
- Confirm projects from another workspace are not accessible by direct URL.

### Tasks and Kanban

- Create a task inside a project.
- Edit title, description, status, priority, assignees, due date, and order.
- Move a task across Backlog, To Do, In Progress, Review, and Completed.
- Delete a task.
- Confirm task counts per column update.
- Confirm tasks from another workspace are not accessible by direct URL.

### Comments and Feedback

- Add an internal comment to a task.
- Add client feedback to a task.
- Resolve and reopen feedback.
- Confirm comments are scoped to the task and workspace.

### Attachments

- Upload an allowed image, PDF, Word document, and text file.
- Confirm executable, script, suspicious double-extension, archive, and oversize files are rejected.
- Delete an attachment.
- Confirm attachment URLs do not expose server secrets.

### Reports

- Open a project progress report.
- Check totals for completed, in-progress, review, overdue, urgent, and blocked tasks.
- Copy the report summary.
- Print/save as PDF from the browser.

### Client Portal

- Generate a client portal invite.
- Open the public portal URL in a logged-out browser.
- Confirm only safe client-facing project fields are visible.
- Confirm internal comments and internal IDs are not visible.
- Submit client feedback from the portal.
- Confirm expired or invalid tokens return a clean not-found response.

### Security Regression

- Confirm private API routes return `401` without a cookie.
- Confirm permission failures return `403` without leaking internal details.
- Confirm validation errors return consistent JSON.
- Confirm unexpected server errors return `Internal server error`.
- Confirm production `CLIENT_URL` uses explicit HTTPS origins only.
