# AP Vision Outreach

Full-stack platform for managing Andhra Pradesh's Vision Outreach Programme — tracking vision screenings, eye examinations, spectacle distribution, and delivery across all 26 districts.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied to `/api`)
- `pnpm --filter @workspace/ap-vision run dev` — run the React frontend (proxied to `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, Recharts, Wouter routing, Framer Motion
- API: Express 5, Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/ap-vision/src/pages/` — all page components
- `artifacts/ap-vision/src/components/layout.tsx` — sidebar nav layout
- `artifacts/api-server/src/routes/` — Express route handlers (dashboard, districts, patients, examinations, spectacles, reports)
- `lib/db/src/schema/` — Drizzle ORM table definitions (districts, patients, examinations, spectacle_orders)
- `lib/api-spec/src/openapi.yaml` — single source of truth for API contract
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed hooks + Zod validators. Never edit generated files.
- Orval config: `indexFiles: false` on zod output, `lib/api-zod/src/index.ts` manually exports `./generated/api` only (avoids duplicate export conflict).
- All routes prefixed `/api/` via artifact.toml path routing; services never call each other on localhost directly.
- Patient status progression: `screened → examined → prescribed → delivered` — automatically updated when examinations/spectacle orders are created.
- Spectacle delivery auto-sets expected delivery = ordered_at + 21 days; delivery time calculated on the fly.

## Product

- **Dashboard** — live KPIs (screened, examined, delivered, active districts), recent activity feed, delivery rate ring
- **Districts** — all 26 AP districts with per-district stats and monthly trend charts
- **Patients** — paginated beneficiary registry with status badges; register new patient form
- **Examinations** — clinical exam records with visual acuity (UCVA/BCVA/Pinhole), refraction (sphere/cylinder/axis/add), IOP, diagnosis, referral flags
- **Spectacles** — order tracking (pending → manufacturing → dispatched → delivered) with status filter tabs; advance status inline
- **Reports** — 6-month bar chart trend + district-wise summary table for government submission

## User preferences

- Warm saffron/amber primary color `hsl(22 100% 56%)`, government-tech command center aesthetic
- All 26 AP districts seeded with real region data and population figures

## Gotchas

- Drizzle returns SQL aggregate values (COUNT, AVG) as strings — always wrap with `Number()` before arithmetic or `.toFixed()`
- Orval must not have `schemas` in zod output config or it creates a conflicting `./generated/schemas` barrel
- Do not run `pnpm dev` at workspace root — use workflow restart or `pnpm --filter` commands

## Pointers

- See `.local/skills/pnpm-workspace` for monorepo conventions
- See `.local/skills/react-vite` for frontend patterns
