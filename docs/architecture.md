# AI Workspace Architecture

AI Workspace is a full-stack productivity intelligence platform for individuals and teams. The current implementation is an MVP with a professional React interface, Express API modules, Go background-service scaffolding, and a MySQL schema ready for persistence.

## Module Flow

Authentication -> Dashboard -> Task Management -> AI Copilot -> Scheduler -> Analytics -> Notifications -> Reports -> Team Collaboration

## Frontend

- React powers the application shell and module views.
- Tailwind CSS is enabled through the Vite plugin for utility-first styling support.
- Chart.js renders productivity, focus, and performance charts.
- Framer Motion powers smooth panel transitions.
- Lucide icons provide consistent interface controls.

## Backend

- Node.js and Express expose API modules for auth, AI, tasks, automation, scheduler, analytics, notifications, reports, and team collaboration.
- JWT authentication protects session-aware routes.
- Password hashing uses Node crypto `scrypt`.
- The current API uses in-memory demo data so the app runs immediately; the schema in `database/mysql-schema.sql` maps the production tables.

## AI Providers

- OpenAI is supported through `OPENAI_API_KEY`.
- Gemini is represented in the architecture as a provider slot and can be added beside the existing AI client.
- Demo mode returns deterministic AI responses when no provider key is configured.

## Go Service

The Go module is reserved for scheduled analytics, background jobs, scoring, and heavier productivity computations.

## Production Next Steps

- Connect Express controllers to MySQL with `mysql2`.
- Add persistent refresh/session tokens.
- Add real-time notifications with WebSockets.
- Add Gemini provider implementation.
- Add unit and integration tests for every API module.

