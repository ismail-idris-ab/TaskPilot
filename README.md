# TaskPilot

TaskPilot is a MERN SaaS platform for freelance developers and small agencies to manage client projects, tasks, feedback, files, and communication.

## Stack

- `client`: React, TypeScript, Vite, Tailwind CSS
- `server`: Node.js, Express.js, TypeScript, MongoDB with Mongoose

## Project Structure

```text
taskPilot/
  client/
    src/
      components/
      hooks/
      layouts/
      lib/
      pages/
      services/
      types/
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      utils/
      validators/
      app.ts
      server.ts
```

## Setup

```bash
npm install
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## Development

```bash
npm run dev
```

- Client: `http://localhost:5173`
- Server health check: `http://localhost:5000/api/v1/health`

Run only one side:

```bash
npm run dev:client
npm run dev:server
```

## Quality Checks

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run format:check
```

## Environment

The root `.env.example` documents all variables needed by the initial API. For the first scaffold, `SKIP_DB_CONNECTION=true` allows the Express server and health check to run before MongoDB is started. Set it to `false` once you want the API to connect to MongoDB.
