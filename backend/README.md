# CropNutrient AI — Backend API

Enterprise orchestration layer for the CropNutrient-AI platform. Built with **Express**, **TypeScript**, **Prisma**, **PostgreSQL**, **Redis**, **BullMQ**, and **AWS S3**.

## Architecture

```
Frontend → Backend API → AI Service → PostgreSQL
                ↓
         BullMQ Workers → Reports / Notifications
```

The backend does **not** run ML inference. It validates requests, stores metadata, queues jobs, calls the Python AI service, and persists results.

## Quick Start

```bash
cp .env.example .env
# Edit DATABASE_URL, REDIS_URL, JWT secrets, AWS credentials

# If npm fails with UNABLE_TO_VERIFY_LEAF_SIGNATURE (corporate proxy):
#   $env:NODE_OPTIONS="--use-system-ca"   # PowerShell
#   export NODE_OPTIONS=--use-system-ca  # bash
npm install
npx prisma migrate dev
npm run dev          # API on :4000
npm run dev:worker   # BullMQ workers (separate terminal)
```

## API (`/api/v1`)

| Module | Endpoints |
|--------|-----------|
| Auth | `POST /auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`, `/change-password`, `GET /me` |
| Analysis | `POST /analysis/predict`, `GET /analysis`, `GET /analysis/:id`, `POST /analysis/:id/review`, `GET /analysis/:id/report` |
| Upload | `POST /upload/validate`, `POST /upload/presigned` |
| Analytics | `GET /analytics/health`, `/dashboard`, `/model-metrics` |

Swagger UI: `http://localhost:4000/api/docs`

## Shared Types

`src/types/` mirrors the frontend exactly:

- `auth.types.ts`
- `analysis.types.ts`
- `upload.types.ts`
- `api.types.ts`
- `constants.ts`

## Docker

```bash
docker compose up --build
```

## Tests

```bash
npm test
npm run test:coverage
```

## Project Structure

```
src/
├── api/          # routes, controllers, schemas, services
├── config/       # env, db, redis, logger, swagger
├── integrations/ # AI, S3, Redis, Email
├── jobs/         # BullMQ queues
├── middleware/   # auth, validation, upload, errors
├── types/        # shared contracts (sync with frontend)
├── utils/        # helpers
├── workers/      # queue processors
├── app.ts
├── server.ts
└── worker.ts
```
