# TaskPilot Security Notes

## Authentication and Cookies

- JWTs are stored only in the `taskpilot_token` httpOnly cookie.
- Production cookies are `secure`, `httpOnly`, `sameSite=none`, scoped to `/`, and marked high priority.
- `sameSite=none` is used so a hosted API and hosted React app can work across separate HTTPS origins. Do not run production auth over plain HTTP.
- Unknown JWT verification failures return `Authentication required` without exposing token parsing details.

## CORS

- `CLIENT_URL` must contain one or more comma-separated allowed origins.
- Production `CLIENT_URL` values must use HTTPS.
- Requests from unconfigured origins are rejected with a `403` CORS error.
- Do not use `*` with credentials. TaskPilot requires explicit origins because cookies are used.

## Input Validation and Sanitization

- Request bodies are sanitized before Zod validation.
- Sanitization removes prototype-pollution keys, Mongo operator keys that start with `$`, dotted-path keys, and unsafe control characters.
- Validation errors are returned centrally as clean JSON with `message: "Validation failed"`.
- Unexpected server errors return `Internal server error` and do not include stack traces, database details, or thrown secret strings.

## Workspace Isolation

- Private workspace, client, project, task, comment, attachment, report, and notification routes require JWT authentication.
- Workspace-scoped data is always resolved through active `WorkspaceMember` records before use.
- Task list and task reorder operations first authorize access to the requested project, then operate only inside that project workspace.
- Task assignees must be active members of the task workspace.
- Owner-only workspace actions are guarded by workspace role middleware.

## Client Portal Exposure

- Client portal token routes are intentionally public but require a valid active token.
- Public portal responses must not expose workspace IDs, client IDs, invite tokens, invite email addresses, creator IDs, internal comment type, or internal task/project object IDs.
- Public portal comments return only display-safe fields needed by the client-facing UI.
- Public portal routes have a dedicated rate limit.

## File Uploads

- Uploads require authentication and a stricter upload rate limit.
- Allowed uploads are limited to common images, PDF, Word documents, and plain text.
- Archives and executable/script-like files are blocked.
- Filenames are checked for path traversal, null bytes, and suspicious executable fragments even when the final extension looks safe.
- Cloudinary credentials must stay server-side only.

## Environment Variables

- Required server variables: `CLIENT_URL`, `MONGODB_URI`, and `JWT_SECRET`.
- `JWT_SECRET` must be at least 32 characters.
- Never expose `MONGODB_URI`, `JWT_SECRET`, Cloudinary secrets, Paystack keys, Stripe secrets, or email provider keys to the frontend.
- Frontend environment variables must not contain server secrets.

## Rate Limits

- General API routes, auth routes, upload routes, and public client portal routes have separate limits.
- Authentication limits skip successful requests so legitimate users are less likely to be blocked after a correct login.
- Health checks are excluded from the general API limiter for uptime monitoring.

## Production Checklist

- Set `NODE_ENV=production`.
- Use HTTPS for the API and every `CLIENT_URL` origin.
- Set a strong unique `JWT_SECRET`.
- Use a production MongoDB user with least-privilege access.
- Configure Cloudinary upload presets and account restrictions outside the app.
- Confirm no `.env` files, secrets, logs, or generated reports are committed.
- Keep `CLIENT_URL` limited to the deployed frontend origins only.
