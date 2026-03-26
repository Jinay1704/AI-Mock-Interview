# AI Mock Interview Platform

This project helps users prepare for interviews by:

- taking a job description,
- generating a unique job context (`jobId`),
- generating interview questions with Gemini,
- running AI voice interview interactions with Hume AI,
- adjusting question depth by difficulty (`easy`, `medium`, `hard`),
- analyzing resumes,
- and handling authentication + SaaS workflows with Clerk (including webhooks).

Your current implementation is Next.js + TypeScript + Drizzle. This guide shows how to move to a **MERN stack** while keeping **Gemini API**, **Hume API**, and **Clerk**.

---

## Current to Target Architecture

### Current (now)

- **Frontend + backend together:** Next.js (App Router)
- **Database access:** Drizzle ORM
- **Auth + billing hooks:** Clerk + webhooks
- **AI services:** Gemini + Hume

### Target (MERN)

- **Frontend:** React (Vite or CRA, Vite recommended)
- **Backend API:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Auth + billing hooks:** Clerk + Clerk webhooks (kept)
- **AI services:** Gemini + Hume (kept)

---

## Recommended Migration Strategy (Low Risk)

Do this in phases so your app keeps working.

### Phase 1 — Extract backend first

1. Create an `Express` backend service.
2. Move Next.js API routes into Express routes.
3. Keep the Next.js frontend temporarily calling the new Express APIs.
4. Verify Gemini/Hume features still work.

### Phase 2 — Replace Drizzle/Postgres with MongoDB

1. Design MongoDB collections (see suggested schema below).
2. Implement Mongoose models.
3. Migrate existing data (script-based export/import).
4. Switch read/write paths feature by feature.

### Phase 3 — Move frontend to React client

1. Create React app (Vite + TypeScript).
2. Rebuild pages/components from Next.js into React routes.
3. Keep Clerk frontend SDK for auth.
4. Point all frontend data access to Express APIs.

### Phase 4 — Production hardening

- Add request validation (Zod/Joi).
- Add rate limits and retry handling for AI APIs.
- Add logs/monitoring and error tracing.
- Add test coverage for interview and resume-analysis flows.

---

## Suggested MERN Backend Structure

```txt
server/
  src/
    app.ts
    server.ts
    config/
      env.ts
      db.ts
      clerk.ts
    modules/
      auth/
      users/
      jobInfos/
      interviews/
      questions/
      resumes/
      webhooks/
    services/
      gemini/
      hume/
    middleware/
      auth.ts
      error.ts
      validate.ts
```

---

## API Mapping (Next Route -> Express Route)

Use this mapping for your migration checklist:

- `src/app/api/ai/questions/generate-question/route.ts`
  -> `POST /api/ai/questions/generate-question`
- `src/app/api/ai/questions/generate-feedback/route.ts`
  -> `POST /api/ai/questions/generate-feedback`
- `src/app/api/ai/resumes/analyze/route.ts`
  -> `POST /api/ai/resumes/analyze`
- `src/app/api/webhooks/clerk/route.ts`
  -> `POST /api/webhooks/clerk`

---

## MongoDB Schema Suggestions

### `users`

- `_id`
- `clerkUserId` (unique)
- `email`
- `name`
- `imageUrl`
- `createdAt`
- `updatedAt`

### `jobInfos`

- `_id` (your `jobId`)
- `userId` (ref `users`)
- `title`
- `company`
- `description`
- `difficulty` (`easy|medium|hard`)
- `createdAt`
- `updatedAt`

### `questions`

- `_id`
- `jobInfoId` (ref `jobInfos`)
- `text`
- `difficulty`
- `source` (`gemini|manual`)
- `createdAt`

### `interviews`

- `_id`
- `jobInfoId`
- `userId`
- `status` (`scheduled|active|completed`)
- `humeSessionId`
- `transcript`
- `score`
- `feedback`
- `createdAt`
- `updatedAt`

### `resumeAnalyses`

- `_id`
- `userId`
- `jobInfoId`
- `resumeText`
- `analysis`
- `keywordsMissing`
- `overallScore`
- `createdAt`

---

## Gemini + Hume Service Design

Keep vendor-specific code isolated so it is easy to update models/providers.

- `services/gemini/client.ts`
- `services/gemini/questions.ts`
- `services/gemini/feedback.ts`
- `services/gemini/resume.ts`
- `services/hume/client.ts`
- `services/hume/interview.ts`

Best practices:

- Use strict request/response schemas.
- Centralize prompts and model names in config.
- Add timeout + retry wrappers.
- Add per-user/API-key rate limiting.

---

## Clerk in MERN

### Frontend (React)

- Use Clerk React SDK for sign-in/sign-up/session UI.
- Send Clerk session token in `Authorization` header.

### Backend (Express)

- Verify tokens using Clerk server SDK middleware.
- Resolve local user from `clerkUserId`.
- Keep your webhook endpoint for user lifecycle + billing/subscription events.

Important:

- Webhook endpoint must use raw body verification before JSON parsing.
- Keep webhook secrets in backend-only env vars.

---

## Step-by-step Implementation Plan (Practical)

1. **Create Express app** with health route and env validation.
2. **Implement Clerk auth middleware** in Express.
3. **Move Gemini question generation endpoint** first.
4. **Move resume analysis endpoint** second.
5. **Move Hume interview session/control endpoints**.
6. **Create Mongo models** for users/jobInfos/questions/interviews/resumeAnalyses.
7. **Replace Drizzle repository calls** with Mongoose service methods.
8. **Move Clerk webhook route** and test signature verification.
9. **Swap frontend calls** from Next API routes to Express APIs.
10. **Remove old Next API routes** after parity testing.

---

## Environment Variables (Example)

```env
# App
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:5173

# MongoDB
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview

# Clerk
CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
CLERK_WEBHOOK_SECRET=...

# Gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-1.5-pro

# Hume
HUME_API_KEY=...
HUME_SECRET_KEY=...
```

---

## Common Pitfalls During This Migration

- Mixing auth logic between frontend and backend (keep verification backend-only).
- Migrating DB + frontend at the same time (do backend-first for safety).
- Not preserving request payload contracts (define DTOs early).
- Missing idempotency in webhook handlers.
- No fallback for AI API timeouts/rate-limits.

---

## What to Keep Exactly the Same

- Your core product flow:
  - job description -> job context/jobId,
  - difficulty-based question generation,
  - AI voice interview via Hume,
  - resume analysis,
  - Clerk authentication + webhook-driven SaaS flow.

Only the **application architecture** changes; your **business logic and AI capabilities** stay intact.

---

## Nice Next Step

If you want, the next step is to generate a ready-to-run MERN starter structure (Express + Mongoose + Clerk middleware + Gemini/Hume service wrappers) matching your existing routes so migration is mostly copy/paste.
