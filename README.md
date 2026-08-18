# Portway — Role-Based Job Portal

A job portal built with **React 19 + TypeScript + Tailwind CSS v4**, backed by **json-server** as a mock REST API. Two roles — **Candidate** and **HR** — each get their own protected area of the app with role-based access control (RBAC) enforced at the routing layer.

## Features

### Candidate
- Search and browse open job listings
- Filter by location, salary, and job type
- Paginated job listings
- Job details view
- Apply to jobs with an optional cover note
- Save / unsave jobs for later
- Track application status on a visual stage tracker (Applied → Under Review → Interview → Offer → Hired, or Rejected)
- Manage profile: headline, bio, skills, experience, resume filename

### HR
- Create, edit, and close/reopen job postings
- Delete job postings
- View and filter applicants per posting by pipeline stage
- Update an applicant's status (moves them along the same stage tracker candidates see)
- View a candidate's full profile from the applicant list
- **Recruitment pipeline** board: a kanban-style view of every applicant across all of your postings, grouped by stage, with quick-move controls

### Access control
Routes are split into a candidate subtree and an HR subtree, each wrapped in a `ProtectedRoute` that checks the logged-in user's role. An unauthenticated visitor is redirected to `/login`; a logged-in user of the wrong role is redirected to their own home instead of seeing the other role's screens.

## Getting started

```bash
npm install
npm run dev
```

This runs **both** the Vite dev server (`http://localhost:5173`) and json-server (`http://localhost:4000`) together via `concurrently`. Open `http://localhost:5173`. In dev, API calls go through a Vite proxy (`/api` → `localhost:4000`), so no env config is needed locally.

If you'd rather run them separately:

```bash
npm run server   # json-server on :4000
npm run web       # vite on :5173
```

## Deployment

`json-server` is a mock API meant for development — it stores data in a flat `db.json` file with no auth, no validation, and (on most hosts) no persistence across restarts or redeploys. That's fine for a demo/portfolio deployment, but treat it accordingly. Deploy it as two separate pieces: a small Node **backend** running json-server, and a static **frontend** build.

### 1. Deploy the json-server backend

Any host that runs a persistent Node process works — Render, Railway, Fly.io, a small VPS, etc. Steps for **Render** (has a free tier):

1. Push this repo to GitHub.
2. Render → **New → Web Service** → connect the repo.
3. Build command: `npm install`
4. Start command: `npm run server:start`
   (this binds `0.0.0.0` and reads Render's `PORT` env var automatically)
5. Deploy, then copy the resulting URL, e.g. `https://job-portal-api.onrender.com`.

**Persistence caveat:** Render's free tier (and most PaaS free tiers) use an ephemeral filesystem — any writes to `db.json` (new applications, saved jobs, edited postings) are lost on restart or redeploy. For a demo this is usually acceptable. If you need writes to stick, either add a paid persistent disk on your host, or swap `db.json` for a real database later — the `src/api/*` files are the only place that would need to change, since the rest of the app talks to them, not to json-server directly.

### 2. Deploy the frontend

Any static host works — Vercel, Netlify, Cloudflare Pages, GitHub Pages, etc. Steps for **Vercel**:

1. Vercel → **New Project** → import the repo.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add an environment variable: `VITE_API_URL` = the backend URL from step 1 (e.g. `https://job-portal-api.onrender.com`).
4. Deploy.

The frontend reads `VITE_API_URL` at build time (see `src/api/client.ts`) and calls that URL directly — json-server allows all origins by default, so no CORS setup is needed.

### Local dev vs. production, at a glance

| | Local dev | Production |
|---|---|---|
| Frontend → API calls | `/api/*`, proxied by Vite to `localhost:4000` (see `vite.config.ts`) | Direct calls to `VITE_API_URL` |
| Start command | `npm run dev` (runs both servers) | Backend: `npm run server:start` · Frontend: static `dist/` build |

### Demo accounts

All seeded users share the password `password123`.

| Role      | Email               |
|-----------|---------------------|
| Candidate | candidate@demo.com  |
| Candidate | vikram@demo.com     |
| Candidate | priya@demo.com      |
| HR        | hr@demo.com         |
| HR        | sara@demo.com       |

The login screen also has one-click buttons to fill in the candidate/HR demo credentials. You can also register a new account as either role.

## Project structure

```
src/
  api/           axios calls to json-server (auth, jobs, applications, savedJobs, users)
  components/    shared UI: AppShell (nav), ProtectedRoute, JobCard, StageTracker, etc.
  context/       AuthContext (session) and ToastContext (notifications)
  hooks/         useAuth, useToast
  pages/
    auth/        Login, Register
    candidate/   JobsList, JobDetails, SavedJobsPage, ApplicationsPage, ProfilePage
    hr/          HrJobPostings, HrJobForm, HrApplicants, HrPipeline
  types/         shared TypeScript types
  utils/         formatting helpers
db.json          mock database (users, jobs, applications, savedJobs)
```

## How auth works (mock)

There's no real backend auth — `db.json` stores plaintext passwords for demo purposes only, and login/register check them against `/users` via json-server. The logged-in user's id is kept in `localStorage` and re-hydrated on load. **Do not use this pattern in a real product** — it's purely for a mock-API demo.

## Notes on json-server v1 (beta)

This project pins `json-server@1.0.0-beta.15`. A few of its query conventions are used directly:
- `?field=value` for exact-match filtering (e.g. `jobType`, `status`, `postedBy`)
- `?field_gte=value` for range filtering (used for minimum salary)
- `?_sort=-field` for descending sort

Free-text search (title/company/skills) and location matching aren't covered by json-server's query operators, so those are applied client-side against the filtered result set before pagination.
