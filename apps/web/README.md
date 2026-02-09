# Agentic Finance Web (GUI)

Minimal GUI for:

- onboarding humans (create agent + wallet)
- onboarding agents (export tools schema + show API usage)
- approvals (review pending transfers / payment requests)

## Run

Prereq: Node 18+.

```bash
npm install
npm run dev
```

Open:

- `http://localhost:3000` (landing)
- `http://localhost:3000/app` (dashboard)

## Connect to the PoC API

Start the API in `../../poc` first, then in the dashboard set:

- `API Base URL` (default `http://127.0.0.1:8787`)
- `API Key` (must match `poc/.env` `API_KEY`)

