# WebMasterKit

Free online SEO, developer, data-conversion, and text tools that process data locally in your browser with no mandatory account, no artificial limits, and no server uploads.

## Key Principles

- **100% Free Core Tools**: All 15 utilities remain freely accessible with no subscriptions, trial timers, or watermarks.
- **Local-First Privacy**: Every calculation runs in JavaScript inside the browser.
- **Modular Database Abstraction**: Supports `local` (default IndexedDB + localStorage prefs), optional `supabase` cloud, and `hybrid` local-first sync modes.
- **Honest Monetization Boundary**: Ads stay disabled until approved and configured via `VITE_ADSENSE_CLIENT_ID`. Optional ad-free support is disabled (no fake checkout).

## Scripts

```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server on port 3000
npm run build        # Production static build to dist/
npm run lint         # TypeScript type-check (tsc --noEmit)
npx --yes tsx --test src/lib/tools/tools.test.ts src/lib/database/database.test.ts
```

## Documentation

- `docs/ARCHITECTURE.md` — System, tool registry, i18n, and Local/Supabase/Hybrid DB architecture
- `docs/PRODUCT_REQUIREMENTS.md` — Non-negotiable rules & launch tool scope
- `docs/SEO_STRATEGY.md` — Technical SEO, Search Console, and multilingual plan
- `docs/PRIVACY_AND_SECURITY.md` — Privacy model, RLS, XSS protections, EEA/UK/CH consent requirements
- `docs/TESTING.md` — Unit tests, manual checks, and verification notes
- `docs/DEPLOYMENT.md` — Cloudflare Pages Free & Supabase setup guide
- `docs/KNOWN_LIMITATIONS.md` — Honest limits & pending owner actions
- `docs/ROADMAP.md` — Next phases & future Algerian payment gateway considerations
- `research/market-analysis.md` — Competitive, payment, and free-tier research
- `research/keyword-research.csv` — 55-query EN/FR keyword matrix (US, France, Algeria)
