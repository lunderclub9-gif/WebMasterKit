# Testing

## Unit Tests

Run all decoupled tool and database tests via Node's built-in test runner:

```bash
npx --yes tsx --test src/lib/tools/tools.test.ts src/lib/database/database.test.ts
```

Coverage includes valid/invalid/empty/Unicode inputs, round-trip conversions (JSON ↔ YAML, CSV ↔ JSON with quoted commas/newlines, UTF-8 Base64, URL codec, HTML entities), ReDoS blocking, HTML `<pre>` preservation, CSS string/comment safety, slug accent normalization, meta tag escaping, robots.txt warnings, XML sitemap deduplication, Local mode CRUD, Supabase missing-credential fallback, Hybrid sync preservation, conflict merging, and backup schema validation.

## Type-Checking & Build

```bash
npm run lint
npm run build
```

## Notes on Live Supabase Multi-User Tests

Because no live Supabase credentials are configured in this workspace, RLS cross-user isolation (User A vs User B) and real remote network sync require an owner-provisioned Supabase test project applying `supabase/migrations/001_initial_schema.sql`.
