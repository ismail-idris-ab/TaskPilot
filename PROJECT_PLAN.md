# TaskPilot Technical Plan

## 1. Project Structure

TaskPilot will use a split MERN structure with a React frontend and an Express API backend. The first version should keep the app simple and explicit rather than introducing a monorepo tool before it is needed.

```text
taskPilot/
  client/
    public/
    src/
      assets/
      components/
        common/
        layout/
        forms/
        project/
        task/
        feedback/
        files/
      contexts/
      hooks/
      lib/
        api.ts
        auth.ts
        cloudinary.ts
        constants.ts
      pages/
        auth/
        dashboard/
        projects/
        clients/
        tasks/
        feedback/
        files/
        settings/
      routes/
      types/
      utils/
      App.tsx
      main.tsx
      index.css
    tailwind.config.ts
    vite.config.ts
    tsconfig.json
    package.json

  server/
    src/
      config/
        cloudinary.ts
        cors.ts
        database.ts
        env.ts
      controllers/
      middleware/
        auth.middleware.ts
        error.middleware.ts
        rateLimit.middleware.ts
        role.middleware.ts
        validate.middleware.ts
      models/
      routes/
      services/
        auth.service.ts
        upload.service.ts
        activity.service.ts
      types/
      utils/
        apiError.ts
        asyncHandler.ts
        jwt.ts
        password.ts
      app.ts
      server.ts
    tsconfig.json
    package.json

  docs/
  .env.example
  .gitignore
  README.md
  PROJECT_PLAN.md
```

Recommended tooling:

- Frontend: Vite, React, TypeScript, React Router, Tailwind CSS, Axios or Fetch wrapper, React Hook Form, Zod.
- Backend: Node.js, Express.js, TypeScript, Mongoose, Zod or Joi validation, bcrypt, jsonwebtoken, cookie-parser, cors, helmet, express-rate-limit, multer, Cloudinary SDK.
- Testing: Vitest and React Testing Library on the frontend, Jest or Vitest with Supertest on the backend.

## 2. Main Features

MVP features:

- User registration, login, logout, refresh session, and protected dashboard access.
- Workspace or agency profile for each freelancer or agency account.
- Client management with contact details and project history.
- Project management with status, timeline, budget metadata, client assignment, and progress.
- Task management with assignees, priority, status, due dates, comments, and attachments.
- Client feedback area for approvals, revision requests, and project notes.
- File uploads through Cloudinary for project files, task files, and feedback attachments.
- Project activity feed to show important changes in one place.
- Role-based access for workspace owners, internal members, and clients.
- Dashboard summaries for active projects, overdue tasks, pending feedback, and recent activity.

Post-MVP features:

- Paystack and Stripe subscriptions.
- Email invitations, notifications, and project updates through Resend or Nodemailer.
- Real-time comments or notifications with Socket.IO.
- Advanced reporting, invoices, and time tracking.
- Public client portal branding.

## 3. Database Models

### User

Represents anyone who can sign in.

Fields:

- `name`
- `email`
- `passwordHash`
- `avatarUrl`
- `globalRole`: `user` or `platform_admin`
- `isEmailVerified`
- `lastLoginAt`
- `createdAt`
- `updatedAt`

Indexes:

- Unique index on `email`.

### Workspace

Represents a freelancer account or agency.

Fields:

- `name`
- `slug`
- `ownerId`
- `logoUrl`
- `timezone`
- `plan`: `free`, `pro`, `agency`
- `billingStatus`: `inactive`, `trialing`, `active`, `past_due`, `cancelled`
- `createdAt`
- `updatedAt`

Indexes:

- Unique index on `slug`.
- Index on `ownerId`.

### WorkspaceMember

Links users to a workspace and defines internal permissions.

Fields:

- `workspaceId`
- `userId`
- `role`: `owner`, `admin`, `member`
- `status`: `active`, `invited`, `removed`
- `invitedBy`
- `joinedAt`
- `createdAt`
- `updatedAt`

Indexes:

- Unique compound index on `workspaceId` and `userId`.

### Client

Represents a client organization or person.

Fields:

- `workspaceId`
- `name`
- `companyName`
- `email`
- `phone`
- `notes`
- `portalUserId`
- `status`: `active`, `archived`
- `createdAt`
- `updatedAt`

Indexes:

- Index on `workspaceId`.
- Optional compound index on `workspaceId` and `email`.

### Project

Represents a client project.

Fields:

- `workspaceId`
- `clientId`
- `name`
- `description`
- `status`: `planning`, `active`, `on_hold`, `review`, `completed`, `cancelled`
- `priority`: `low`, `medium`, `high`, `urgent`
- `startDate`
- `dueDate`
- `budget`
- `progress`
- `createdBy`
- `createdAt`
- `updatedAt`

Indexes:

- Index on `workspaceId`.
- Index on `clientId`.
- Index on `status`.

### ProjectMember

Links internal users or client users to a project.

Fields:

- `projectId`
- `userId`
- `role`: `manager`, `developer`, `viewer`, `client`
- `createdAt`
- `updatedAt`

Indexes:

- Unique compound index on `projectId` and `userId`.

### Task

Represents project work.

Fields:

- `workspaceId`
- `projectId`
- `title`
- `description`
- `status`: `todo`, `in_progress`, `blocked`, `review`, `done`
- `priority`: `low`, `medium`, `high`, `urgent`
- `assigneeIds`
- `createdBy`
- `dueDate`
- `completedAt`
- `position`
- `createdAt`
- `updatedAt`

Indexes:

- Index on `workspaceId`.
- Index on `projectId`.
- Index on `status`.
- Index on `dueDate`.

### Comment

Supports discussion on tasks, feedback, and files.

Fields:

- `workspaceId`
- `authorId`
- `entityType`: `task`, `project`, `feedback`, `file`
- `entityId`
- `body`
- `visibility`: `internal`, `client`
- `createdAt`
- `updatedAt`

Indexes:

- Compound index on `entityType` and `entityId`.
- Index on `workspaceId`.

### Feedback

Tracks client feedback and approval requests.

Fields:

- `workspaceId`
- `projectId`
- `clientId`
- `title`
- `description`
- `status`: `open`, `in_review`, `approved`, `changes_requested`, `closed`
- `requestedBy`
- `resolvedBy`
- `resolvedAt`
- `createdAt`
- `updatedAt`

Indexes:

- Index on `projectId`.
- Index on `clientId`.
- Index on `status`.

### FileAsset

Stores metadata for files uploaded to Cloudinary.

Fields:

- `workspaceId`
- `projectId`
- `taskId`
- `feedbackId`
- `uploadedBy`
- `originalName`
- `publicId`
- `secureUrl`
- `resourceType`
- `mimeType`
- `bytes`
- `folder`
- `visibility`: `internal`, `client`
- `createdAt`
- `updatedAt`

Indexes:

- Index on `workspaceId`.
- Index on `projectId`.
- Index on optional parent fields.

### ActivityLog

Stores auditable project and workspace events.

Fields:

- `workspaceId`
- `actorId`
- `entityType`
- `entityId`
- `action`
- `metadata`
- `createdAt`

Indexes:

- Index on `workspaceId`.
- Compound index on `entityType` and `entityId`.

### RefreshToken

Supports secure session rotation.

Fields:

- `userId`
- `tokenHash`
- `expiresAt`
- `revokedAt`
- `createdAt`

Indexes:

- Index on `userId`.
- TTL index on `expiresAt`.

### Invitation

Used later for inviting team members and clients.

Fields:

- `workspaceId`
- `email`
- `role`
- `projectId`
- `tokenHash`
- `expiresAt`
- `acceptedAt`
- `createdBy`
- `createdAt`

Indexes:

- Index on `workspaceId`.
- TTL index on `expiresAt`.

## 4. API Routes

Base path: `/api/v1`

### Auth

- `POST /auth/register`: Create user, workspace, owner membership, and auth cookies.
- `POST /auth/login`: Validate credentials and set auth cookies.
- `POST /auth/logout`: Revoke refresh token and clear cookies.
- `POST /auth/refresh`: Rotate refresh token and issue a new access token.
- `GET /auth/me`: Return current user and workspace memberships.

### Workspaces

- `GET /workspaces`: List workspaces for the current user.
- `GET /workspaces/:workspaceId`: Get workspace details.
- `PATCH /workspaces/:workspaceId`: Update workspace settings.
- `GET /workspaces/:workspaceId/members`: List workspace members.
- `POST /workspaces/:workspaceId/invitations`: Invite member or client.
- `PATCH /workspaces/:workspaceId/members/:memberId`: Change member role or status.

### Clients

- `GET /workspaces/:workspaceId/clients`: List clients.
- `POST /workspaces/:workspaceId/clients`: Create client.
- `GET /workspaces/:workspaceId/clients/:clientId`: Get client details.
- `PATCH /workspaces/:workspaceId/clients/:clientId`: Update client.
- `DELETE /workspaces/:workspaceId/clients/:clientId`: Archive client.

### Projects

- `GET /workspaces/:workspaceId/projects`: List projects with filters.
- `POST /workspaces/:workspaceId/projects`: Create project.
- `GET /workspaces/:workspaceId/projects/:projectId`: Get project details.
- `PATCH /workspaces/:workspaceId/projects/:projectId`: Update project.
- `DELETE /workspaces/:workspaceId/projects/:projectId`: Archive or cancel project.
- `GET /workspaces/:workspaceId/projects/:projectId/activity`: Get project activity.

### Tasks

- `GET /workspaces/:workspaceId/projects/:projectId/tasks`: List project tasks.
- `POST /workspaces/:workspaceId/projects/:projectId/tasks`: Create task.
- `GET /workspaces/:workspaceId/tasks/:taskId`: Get task details.
- `PATCH /workspaces/:workspaceId/tasks/:taskId`: Update task.
- `DELETE /workspaces/:workspaceId/tasks/:taskId`: Delete or archive task.
- `POST /workspaces/:workspaceId/tasks/:taskId/comments`: Add task comment.

### Feedback

- `GET /workspaces/:workspaceId/projects/:projectId/feedback`: List feedback.
- `POST /workspaces/:workspaceId/projects/:projectId/feedback`: Create feedback item.
- `GET /workspaces/:workspaceId/feedback/:feedbackId`: Get feedback details.
- `PATCH /workspaces/:workspaceId/feedback/:feedbackId`: Update feedback status or content.
- `POST /workspaces/:workspaceId/feedback/:feedbackId/comments`: Add feedback comment.

### Files

- `POST /workspaces/:workspaceId/files`: Upload file to Cloudinary and create metadata.
- `GET /workspaces/:workspaceId/files`: List files by project, task, or feedback.
- `GET /workspaces/:workspaceId/files/:fileId`: Get file metadata.
- `DELETE /workspaces/:workspaceId/files/:fileId`: Delete metadata and optionally destroy Cloudinary asset.

### Dashboard

- `GET /workspaces/:workspaceId/dashboard/summary`: Counts and high-level metrics.
- `GET /workspaces/:workspaceId/dashboard/recent-activity`: Recent activity feed.
- `GET /workspaces/:workspaceId/dashboard/my-tasks`: Current user's assigned tasks.

### Later Payments

- `POST /billing/stripe/checkout`
- `POST /billing/stripe/webhook`
- `POST /billing/paystack/initialize`
- `POST /billing/paystack/webhook`
- `GET /workspaces/:workspaceId/billing`

## 5. Frontend Pages

### Public and Auth

- `/`: Redirect authenticated users to dashboard; otherwise show login/register entry.
- `/login`: Login form.
- `/register`: Register user and create first workspace.
- `/forgot-password`: Later phase.
- `/reset-password`: Later phase.

### Authenticated App

- `/dashboard`: Workspace overview with active projects, overdue tasks, pending feedback, and recent activity.
- `/clients`: Client list with search, filters, and create client action.
- `/clients/:clientId`: Client profile, projects, contacts, and notes.
- `/projects`: Project list grouped by status.
- `/projects/new`: Create project form.
- `/projects/:projectId`: Project overview, progress, tasks, files, feedback, and activity.
- `/projects/:projectId/tasks`: Project task board or list.
- `/tasks/:taskId`: Task detail with comments, assignees, files, and status updates.
- `/projects/:projectId/feedback`: Project feedback list.
- `/feedback/:feedbackId`: Feedback detail and discussion.
- `/files`: Searchable file library.
- `/settings/profile`: Current user profile.
- `/settings/workspace`: Workspace settings.
- `/settings/members`: Members and invitations.
- `/settings/billing`: Later phase.

### Client Portal

- `/portal/projects`: Client-facing project list.
- `/portal/projects/:projectId`: Client-facing project progress, files, tasks visible to client, and feedback.
- `/portal/feedback/:feedbackId`: Client-facing feedback discussion and approval.

## 6. Authentication Flow

### Registration

1. User submits name, email, password, and workspace name.
2. Server validates input and checks for existing email.
3. Server hashes password with bcrypt.
4. Server creates `User`, `Workspace`, and `WorkspaceMember` with `owner` role.
5. Server creates access token and refresh token.
6. Access token is stored in an httpOnly cookie with a short lifetime.
7. Refresh token is stored in an httpOnly cookie with a longer lifetime and persisted as a hash in MongoDB.
8. Client receives safe user and workspace data.

### Login

1. User submits email and password.
2. Server validates credentials.
3. Server rotates any active refresh token as needed.
4. Server sets secure httpOnly cookies.
5. Client calls `/auth/me` or receives session payload.

### Request Authentication

1. Frontend sends API requests with `credentials: "include"`.
2. Backend reads access token cookie.
3. Auth middleware verifies token and attaches `req.user`.
4. Workspace middleware validates membership for routes containing `workspaceId`.

### Token Refresh

1. If access token expires, frontend calls `/auth/refresh`.
2. Server validates refresh token cookie against hashed token in the database.
3. Server revokes old refresh token and issues a new access and refresh token pair.
4. If refresh fails, client clears local auth state and redirects to `/login`.

### Logout

1. Client calls `/auth/logout`.
2. Server revokes refresh token.
3. Server clears auth cookies.
4. Client redirects to `/login`.

Cookie settings:

- `httpOnly: true`
- `secure: true` in production
- `sameSite: "lax"` for same-site deployments
- Scoped path: `/`
- Short access token lifetime, for example 15 minutes
- Longer refresh token lifetime, for example 7 to 30 days

## 7. Role and Permission Design

### Roles

`owner`:

- Full workspace access.
- Manage billing when payments are added.
- Manage workspace settings.
- Invite, remove, and change roles for all members.
- Create, update, archive, and delete all workspace resources.

`admin`:

- Manage clients, projects, tasks, files, feedback, and members except owner-level changes.
- Cannot transfer ownership or manage billing by default.

`member`:

- Create and update assigned or accessible projects and tasks.
- Upload files.
- Comment internally.
- Cannot manage workspace settings, billing, or member roles.

`client`:

- Access only projects where they are assigned.
- View client-visible tasks, files, feedback, and comments.
- Create feedback and comments marked as client-visible.
- Cannot see internal notes, internal files, team-only comments, billing, or unrelated projects.

### Permission Rules

- Every workspace-scoped route must verify workspace membership.
- Every project-scoped route must verify project access.
- Client users must be filtered by project membership and `visibility`.
- Internal comments and internal files must never be returned to client roles.
- Destructive actions should be limited to `owner` and `admin`.
- Ownership transfer should be a later explicit feature, not part of MVP.

## 8. MVP Build Phases

### Phase 1: Foundation

- Create frontend and backend TypeScript projects.
- Configure Tailwind CSS, React Router, and base layout.
- Configure Express app, MongoDB connection, environment validation, error handling, and API response conventions.
- Add shared conventions for pagination, filtering, and validation.

### Phase 2: Authentication and Workspace

- Implement register, login, logout, refresh, and `/auth/me`.
- Implement httpOnly cookie JWT flow.
- Create workspace automatically during registration.
- Add workspace membership middleware and role checks.
- Build login, register, dashboard shell, and protected route handling.

### Phase 3: Clients and Projects

- Implement client CRUD.
- Implement project CRUD and project status tracking.
- Build clients list/detail pages and projects list/detail pages.
- Add project activity logging for major actions.

### Phase 4: Tasks and Comments

- Implement task CRUD, assignment, status updates, priorities, and due dates.
- Implement comments with internal/client visibility.
- Build task list or board, task detail page, and project task view.
- Add dashboard widgets for my tasks and overdue tasks.

### Phase 5: Feedback and Files

- Implement feedback requests, approvals, and change requests.
- Integrate Cloudinary uploads through backend-controlled upload flow.
- Build feedback pages and file library.
- Enforce file visibility rules.

### Phase 6: Client Portal MVP

- Add client role access.
- Build client-facing project, feedback, and file views.
- Ensure client users only receive client-visible data.
- Add invitation flow if email is not implemented yet by using manually generated invite links in the admin UI.

### Phase 7: Hardening and Release Prep

- Add rate limiting, stronger validation, audit-friendly activity logs, and production cookie settings.
- Add backend integration tests and frontend flow tests.
- Prepare deployment environment variables and production build checks.
- Document setup, seed data, and deployment steps.

### Later Phases

- Add Stripe and Paystack subscriptions.
- Add Resend or Nodemailer notifications.
- Add password reset and email verification.
- Add real-time updates.
- Add reporting, invoices, time tracking, and advanced permissions.

## 9. Security Considerations

- Store JWTs only in httpOnly cookies, not localStorage.
- Hash passwords with bcrypt using a strong cost factor.
- Hash refresh tokens before storing them in MongoDB.
- Rotate refresh tokens on refresh.
- Revoke refresh tokens on logout.
- Use `helmet` for secure HTTP headers.
- Use strict CORS with an allowlist for frontend origins.
- Use `credentials: true` only for approved origins.
- Use CSRF protection if frontend and backend are deployed on separate domains or if same-site cookie assumptions change.
- Validate all request bodies, params, and query strings.
- Sanitize user-generated content before rendering.
- Escape or safely render comments and feedback to prevent XSS.
- Enforce server-side authorization on every workspace, project, task, feedback, and file route.
- Never trust client-provided `workspaceId`, `projectId`, role, or user identity without server-side checks.
- Limit upload size and allowed file types.
- Store Cloudinary `publicId` and avoid relying only on external URLs.
- Keep secrets in environment variables and provide `.env.example` without real values.
- Add rate limits for auth routes and upload routes.
- Use centralized error handling that avoids leaking stack traces in production.
- Log important security events such as failed logins, role changes, invitations, and deletes.
- Protect payment webhooks later with provider signature verification.

## 10. Testing Checklist

### Backend

- Auth registration creates user, workspace, and owner membership.
- Login rejects invalid credentials.
- Login sets httpOnly cookies.
- Logout clears cookies and revokes refresh token.
- Refresh rotates refresh tokens and rejects reused or revoked tokens.
- Protected routes reject unauthenticated requests.
- Workspace routes reject users who are not workspace members.
- Role middleware allows owner/admin and rejects unauthorized member/client actions.
- Client users cannot access internal comments or files.
- Client CRUD validates required fields and workspace ownership.
- Project CRUD validates client ownership within the same workspace.
- Task CRUD validates project ownership and assignee workspace membership.
- Feedback status transitions work for open, approved, changes requested, and closed states.
- File upload creates Cloudinary asset metadata and enforces file limits.
- Delete file route removes or archives file metadata according to chosen policy.
- Dashboard summary returns correct counts for active projects, overdue tasks, and pending feedback.
- Validation errors return consistent response shape.

### Frontend

- Register flow creates account and redirects to dashboard.
- Login flow authenticates and redirects to dashboard.
- Refresh flow keeps the session active after access token expiry.
- Logout clears UI session state.
- Protected routes redirect unauthenticated users.
- Dashboard loads summary, recent activity, and assigned tasks.
- Client list supports loading, empty, error, and populated states.
- Project list supports filters by status.
- Project detail displays progress, tasks, feedback, files, and activity.
- Task create/edit forms validate required fields.
- Task status changes update the UI.
- Comments render visibility correctly.
- Feedback approval and change request flows update status.
- File upload handles progress, success, validation failure, and upload failure states.
- Client portal hides internal-only resources.
- Settings pages enforce role restrictions in the UI while backend remains the source of truth.

### Security and Integration

- Auth cookies use production-safe settings in production.
- CORS only allows approved frontend origins.
- Rate limits apply to auth and upload endpoints.
- Invalid MongoDB IDs return safe validation errors.
- API never returns password hashes, refresh token hashes, or secret provider data.
- Cloudinary credentials are never exposed to the frontend.
- Payment webhook routes are excluded from regular JSON parsing later when provider signature verification requires raw body access.

### Manual Acceptance Tests

- A new freelancer can register, create a client, create a project, add tasks, upload a file, request feedback, and see activity in the dashboard.
- An internal member can work on assigned projects without accessing workspace billing or owner settings.
- A client can log in to the portal, view only their project, download visible files, and submit feedback.
- A client cannot access internal comments, other clients, other projects, or admin routes by changing URLs.
- An owner can archive a client or project without breaking historical activity records.
