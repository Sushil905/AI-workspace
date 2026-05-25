# Setup

## Requirements

- Node.js 20 or newer
- Go 1.22 or newer
- MySQL 8 or newer

## One-Link Full-Stack Run

```bash
npm install
npm run install:all
npm run dev:single
```

Open:

```text
http://127.0.0.1:4000
```

The Node backend serves both the React production build and the API routes.

## Development Mode

```bash
npm run dev
```

This starts:

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://127.0.0.1:4000`

## Environment

Create `backend-node/.env` from `backend-node/.env.example`.

```bash
cp backend-node/.env.example backend-node/.env
```

Set `OPENAI_API_KEY` for live OpenAI responses. Without a key, the project uses demo AI responses.

For Gemini responses, set `GEMINI_API_KEY`.

```env
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4o-mini
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-1.5-flash
```

In the AI Copilot UI, choose:

- `Auto best available` to use OpenAI first, then Gemini, then demo mode.
- `OpenAI` to force the OpenAI provider.
- `Gemini` to force the Gemini provider.
- `Demo mode` for offline testing.

## Demo Login

```text
Email: sushil@example.com
Password: demo123
```

## Database

```bash
mysql -u root -p < database/mysql-schema.sql
```

## Go Background Service

```bash
cd backend-go
GOCACHE=/private/tmp/go-build-cache go run ./...
```
