# Privacy & Security

- **Local Processing**: All 15 tools run inside the visitor's browser without uploading inputs to a backend.
- **XSS & Safe Rendering**: Regex match highlighting renders React text spans rather than raw HTML. All user-supplied URLs in meta tags, Open Graph preview, and sitemaps are restricted to `http:` / `https:` (blocking `javascript:` and `data:` schemes). XML/HTML attributes are escaped.
- **ReDoS Guard**: Regex Tester blocks obvious nested-quantifier patterns and enforces a 25,000-character / 500-match / 250ms budget.
- **Database Security**: Optional Supabase client accepts only the public publishable key (`VITE_SUPABASE_PUBLISHABLE_KEY`). Never place `service_role` keys in client bundles. `supabase/migrations/001_initial_schema.sql` enables Row Level Security (RLS) on every user-owned table with `auth.uid()` ownership policies.
- **AdSense & EEA/UK/Switzerland Consent**: Ads remain off until a live `VITE_ADSENSE_CLIENT_ID` is configured after approval. Serving ads to EEA, UK, or Switzerland visitors requires a Google-certified CMP integrating with IAB TCF v2.2+.
