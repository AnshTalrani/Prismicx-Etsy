# Flow Hub

Monorepo for the Flyn Platform.

## Repo layout

- **`flyn-platform/frontend`**: React (Vite) frontend
- **`flyn-platform/backend`**: NestJS backend
- **`flyn-platform/chatwoot`**: Chatwoot deployment assets/docs
- **`external_repos/*`**: vendored reference repos / experiments (not required to run the core platform)

## Prerequisites

- Node.js 18+
- npm

## Local development

### Frontend

```bash
npm --prefix flyn-platform/frontend install
npm --prefix flyn-platform/frontend run dev
```

- Dev server runs on `http://localhost:8080`.

### Backend

```bash
npm --prefix flyn-platform/backend install
npm --prefix flyn-platform/backend run start:dev
```

- Server listens on `http://localhost:3000`.
- All HTTP routes are prefixed with `/api` (example: `http://localhost:3000/api`).

## Smoke test

```bash
npm --prefix flyn-platform/frontend run lint
npm --prefix flyn-platform/frontend run build
npm --prefix flyn-platform/backend run start
```

## Environment variables

- **Backend**: copy `flyn-platform/backend/.env.example` to `.env` and fill values.
- **Frontend**: configure Firebase / API base URL as required by `flyn-platform/frontend`.

## AWS deployment

- **Platform AWS setup**: see `AWS_SETUP.md`
- **Chatwoot on AWS (ECS Fargate)**: see `flyn-platform/chatwoot/docs/aws-architecture.md`
