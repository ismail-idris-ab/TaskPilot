# TaskPilot Deployment Guide

Target production stack:

- Frontend: Vercel
- Backend API: Render or Railway
- Database: MongoDB Atlas
- File storage: Cloudinary

## Production URLs

Use two HTTPS origins:

- Frontend: `https://taskpilot.vercel.app`
- Backend: `https://taskpilot-api.onrender.com` or `https://taskpilot-api.railway.app`

The frontend should call the backend with the `/api` prefix:

```text
VITE_API_BASE_URL=https://taskpilot-api.onrender.com/api
```

The backend must allow the exact frontend origin:

```text
CLIENT_URL=https://taskpilot.vercel.app
```

For multiple frontend origins, use comma-separated values:

```text
CLIENT_URL=https://taskpilot.vercel.app,https://www.taskpilot.com
```

## Environment Variables

### Backend

Set these in Render or Railway:

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `NODE_ENV` | Yes | `production` | Enables secure cookies and production checks. |
| `PORT` | Usually no | `5000` | Render/Railway normally inject this. The app reads it if present. |
| `CLIENT_URL` | Yes | `https://taskpilot.vercel.app` | Must be HTTPS in production. Comma-separated origins are supported. |
| `MONGODB_URI` | Yes | `mongodb+srv://.../taskpilot` | MongoDB Atlas connection string. |
| `JWT_SECRET` | Yes | long random string | Minimum 32 characters. Use a secret manager value. |
| `SKIP_DB_CONNECTION` | No | `false` | Keep `false` in production. |
| `CLOUDINARY_CLOUD_NAME` | Yes for uploads | `taskpilot-prod` | From Cloudinary dashboard. |
| `CLOUDINARY_API_KEY` | Yes for uploads | `123456789` | Server-side only. |
| `CLOUDINARY_API_SECRET` | Yes for uploads | `********` | Server-side only. Never expose to Vercel frontend vars. |

### Frontend

Set these in Vercel:

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | `https://taskpilot-api.onrender.com/api` | Must include `/api`. |
| `VITE_USE_DEMO_API` | Yes | `false` | Disable demo adapter so the app uses the deployed backend. |

Local demo mode can keep:

```text
VITE_API_BASE_URL=/api
VITE_USE_DEMO_API=true
```

## Build Scripts

From the repo root:

```bash
npm install
npm run build
```

Useful deployment scripts:

```bash
npm run build:server
npm run build:client
npm run start:server
```

Workspace-specific commands:

```bash
npm --workspace server run build
npm --workspace server run start
npm --workspace client run build
```

## Backend Deployment: Render

Option A: create a Render Web Service manually:

- Root directory: leave blank / repository root
- Runtime: Node
- Build command: `npm install && npm run build:server`
- Start command: `npm run start:server`
- Health check path: `/api/health`

Add the backend environment variables listed above.

Important: if Render shows `Root directory "server" does not exist`, the service is not seeing this repository root correctly. Fix it in Render by opening the backend service, going to Settings, and clearing the Root Directory field. This project is a monorepo, and the root-level Render setup expects to run from the repository root where `package.json`, `render.yaml`, `client/`, and `server/` all exist.

Use these root-level settings:

```text
Root Directory: leave empty
Build Command: npm install && npm run build:server
Start Command: npm run start:server
```

Only use `Root Directory: server` if your Render service is connected to the full GitHub repository and you also change the commands to server-local commands:

```text
Root Directory: server
Build Command: npm install && npm run build
Start Command: npm run start
```

Do not mix `Root Directory: server` with root workspace commands like `npm run build:server`; those commands only exist in the repository root `package.json`.

Option B: use the committed Render Blueprint:

- File: `render.yaml`
- Service name: `taskpilot-api`
- Build command: `npm install && npm run build:server`
- Start command: `npm run start:server`
- Health check path: `/api/health`

After creating the Blueprint service, fill in the synced environment variables in the Render dashboard.

After the service deploys, copy the Render URL and set it in Vercel as:

```text
VITE_API_BASE_URL=https://your-render-service.onrender.com/api
```

Then set backend `CLIENT_URL` to the exact Vercel frontend URL.

## Backend Deployment: Railway

Create a Railway service from the repo:

- Install command: `npm install`
- Build command: `npm run build:server`
- Start command: `npm run start:server`
- Health check path: `/api/health`

Add the backend environment variables listed above.

Railway injects `PORT`; do not hard-code a production port unless your Railway service requires it.

## Frontend Deployment: Vercel

Create a Vercel project:

- Root directory: `client`
- Framework preset: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

The file `client/vercel.json` rewrites SPA routes to `index.html`, so direct visits to `/dashboard`, `/projects/:id`, and `/client-portal/:token` work.

Set the frontend environment variables:

```text
VITE_API_BASE_URL=https://your-api-host/api
VITE_USE_DEMO_API=false
```

Redeploy Vercel after changing environment variables.

## MongoDB Atlas Setup

1. Create an Atlas project and cluster.
2. Create a database user with a strong password.
3. Grant the user access only to the TaskPilot database where possible.
4. Add your Render/Railway outbound IPs to Atlas Network Access. During early testing, Atlas can allow all IPs with `0.0.0.0/0`, but lock this down before production launch.
5. Copy the SRV connection string.
6. Replace `<password>` and database name:

```text
mongodb+srv://taskpilot-user:<password>@cluster.mongodb.net/taskpilot?retryWrites=true&w=majority
```

7. Save it as `MONGODB_URI` in Render or Railway.

## Cloudinary Setup

1. Create a Cloudinary account.
2. Copy `cloud_name`, `api_key`, and `api_secret`.
3. Save them only in the backend hosting environment.
4. Confirm upload limits in the backend remain strict. The app allows common images, PDF, Word documents, and text files. Archives and executable-like files are blocked.

## CORS Production Setup

The backend reads `CLIENT_URL` and builds an explicit origin allowlist.

Production rules:

- `CLIENT_URL` must be HTTPS.
- Do not use `*`.
- Include the exact Vercel domain, including any `www` domain you use.
- If you use Vercel preview deployments, add only the preview origins you trust.

Example:

```text
CLIENT_URL=https://taskpilot.vercel.app,https://www.taskpilot.com
```

## Cookie Production Setup

TaskPilot uses JWT auth in an httpOnly cookie named `taskpilot_token`.

In production, cookies are:

- `httpOnly: true`
- `secure: true`
- `sameSite: "none"`
- `path: "/"`

This supports a Vercel frontend talking to a Render/Railway backend across different HTTPS origins.

For cookies to work:

1. The frontend Axios clients must use `withCredentials: true`.
2. `VITE_API_BASE_URL` must point to the backend `/api` URL.
3. Backend CORS must include the frontend origin in `CLIENT_URL`.
4. Both frontend and backend must use HTTPS.

## Health Check

Endpoint:

```http
GET /api/health
```

Expected response:

```json
{
  "success": true,
  "message": "TaskPilot API is healthy",
  "data": {
    "service": "TaskPilot API",
    "status": "ok",
    "database": "not_checked"
  }
}
```

Use `/api/health` for Render or Railway health checks.

## Smoke Test After Deployment

1. Open the backend health URL: `https://your-api-host/api/health`.
2. Open the Vercel frontend.
3. Register a new user.
4. Confirm the browser receives the `taskpilot_token` cookie from the API host.
5. Refresh `/dashboard` and confirm the session persists.
6. Create a workspace, client, project, task, and comment.
7. Upload a safe test file.
8. Generate a client portal link and open it in a logged-out browser.
9. Confirm the backend logs show no CORS errors.

## Common Deployment Issues

### Login works but refresh logs the user out

Check:

- `NODE_ENV=production` on backend.
- Backend is HTTPS.
- `CLIENT_URL` exactly matches the Vercel origin.
- Frontend `VITE_API_BASE_URL` includes the backend `/api`.
- Axios `withCredentials` is enabled.

### Browser shows CORS errors

Check:

- `CLIENT_URL` includes the exact frontend origin.
- There is no trailing path in `CLIENT_URL`; use only the origin.
- Backend was redeployed after env changes.

### MongoDB connection fails

Check:

- Atlas user/password are correct.
- Atlas Network Access allows the deployment provider.
- `MONGODB_URI` includes the database name.

### Render says package.json cannot be found

Example:

```text
npm error path /opt/render/project/src/package.json
npm error enoent Could not read package.json
```

Render is running `npm install` in a folder that does not contain `package.json`.

Fix the Render service settings based on the GitHub repo shape:

If your GitHub repo root contains this project directly:

```text
Root Directory: leave empty
Build Command: npm install && npm run build:server
Start Command: npm run start:server
```

The repo root must contain:

```text
package.json
package-lock.json
server/
client/
render.yaml
```

If your GitHub repo has this project inside a subfolder named `taskPilot`:

```text
Root Directory: taskPilot
Build Command: npm install && npm run build:server
Start Command: npm run start:server
```

If your GitHub repo contains only the backend files from inside the `server` folder:

```text
Root Directory: leave empty
Build Command: npm install && npm run build
Start Command: npm run start
```

That backend-only setup is the right one when your `package.json` starts with:

```json
{
  "name": "@taskpilot/server",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js"
  }
}
```

If you deploy a backend-only repository, use `server/render.yaml` as the Render Blueprint content instead of the root `render.yaml`.

After changing the root directory, trigger `Manual Deploy > Clear build cache & deploy` in Render.

### File uploads fail

Check:

- Cloudinary variables are present on the backend host.
- The file type is allowed by backend upload middleware.
- The file is below the configured upload size limit.
