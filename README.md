# AI Workspace

A professional full-stack GenAI productivity workspace with authentication, AI copilot, task management, automation, scheduler, analytics, notifications, reports, and team collaboration modules.

## Project Structure

```text
frontend/       React, Tailwind-ready CSS, Chart.js, Framer Motion UI
backend-node/   Express API for auth, AI, tasks, scheduler, analytics, reports
backend-go/     Go services for scheduled analytics and background jobs
database/       MySQL production schema
docs/           Architecture and setup notes
```

## Quick Start

```bash
npm install
npm run install:all
npm run dev
```

This starts:

- Frontend: `http://127.0.0.1:5173`
- Backend API: `http://127.0.0.1:4000`

For one full-stack link:

```bash
npm run dev:single
```

Open `http://127.0.0.1:4000`.

For live AI responses, copy `backend-node/.env.example` to `backend-node/.env` and set `OPENAI_API_KEY`.

Optional Go service:

```bash
cd backend-go
go run ./...
```

## Core Idea

This project is shaped as an AI productivity workspace. It can:

- Authenticate users with JWT-ready secure flows.
- Manage tasks through Kanban, table, and calendar views.
- Break tasks into AI-generated subtasks.
- Generate productivity recommendations and weekly reports.
- Track focus hours, completion rates, work patterns, and team progress.
- Serve the entire full-stack app from one localhost link.

## Feature Coverage

- Authentication and role-ready security
- AI Copilot and prompt history
- Task management and AI task automation
- Smart scheduler and reminders
- Productivity analytics and charts
- Notifications, reports, and team collaboration
- OpenAI-ready provider layer with Gemini extension point
- ChatGPT/Gemini-style AI Copilot with provider selection, prompt history, and workspace context
