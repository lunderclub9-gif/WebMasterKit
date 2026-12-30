# Architecture

## Stack

- **Frontend**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (adapted to the native AI Studio static SPA environment; builds cleanly to static files for Cloudflare Pages Free).
- **Tool Libraries (MIT)**: `js-yaml` (YAML ↔ JSON), `papaparse` (CSV ↔ JSON), `lucide-react` (UI icons), `@supabase/supabase-js` (optional cloud/hybrid DB provider).

## Directory Layout

- `src/lib/tools/` — Pure, decoupled logic modules for all 15 tools + `tools.test.ts`
- `src/lib/database/` — Shared `DatabaseProvider` interface, `local-provider.ts`, `supabase-provider.ts`, `hybrid-provider.ts`, `migration.ts`, and `database.test.ts`
- `src/lib/i18n/translations.ts` — Centralized English, French, and RTL-ready Arabic UI dictionaries
- `src/lib/ads/config.ts` — Environment-gated AdSense boundary (disabled when unconfigured)
- `src/data/` — Central tool registry (`tools.ts`), connected workflows (`workflows.ts`), practical guides (`guides.ts`)
- `src/components/` — Reusable UI shell (`Header`, `Footer`, `ToolCard`, `ActionButton`, `ToolWorkspace`)
- `src/pages/` — Home, Directory, Tool Detail, Workflows, Guides, Data & Sync, Info/Legal pages, and 404
- `supabase/migrations/001_initial_schema.sql` — Versioned PostgreSQL schema with strict RLS policies

## Database Modes

Selected via `VITE_DATABASE_MODE`:

1. `local` (default): IndexedDB (`webmasterkit_local_v1`) + small `localStorage` preferences key (`wmk_prefs_v1`). Works offline with zero config.
2. `supabase`: Optional `@supabase/supabase-js` client using publishable key only. Falls back safely to `local` when env vars are missing, invalid, or unreachable.
3. `hybrid`: Local-first writes with explicit user-initiated `syncNow()`, timestamp-based conflict resolution, deduplication, and JSON backup export/import.
