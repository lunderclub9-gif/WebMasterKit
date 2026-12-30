# Known Limitations

1. **Client-side SPA routing**: This workspace runs React + Vite SPA. Adding pre-rendered static HTML per route (e.g., via Astro or Vite SSG) is recommended before scaling organic SEO further.
2. **Search Volume Data**: Authenticated Google Keyword Planner / Ahrefs credentials were unavailable, so unverified metrics are marked `Not available` in `research/keyword-research.csv`.
3. **AdSense & Optional Ad-Free Support**: Neither is active. AdSense requires an approved custom domain and Google-certified CMP for EEA/UK/CH visitors. Optional ad-free support requires a real Algerian-compatible payment gateway (such as Chargily Pay or SlickPay) with server-side webhook verification.
4. **External Supabase Project**: No live Supabase URL/key is attached, so Hybrid/Supabase sync defaults safely to Local mode and cross-user RLS execution must be tested once a real test project is provisioned.
5. **Owner Identity Placeholders**: About, Contact, and `public/sitemap.xml` contain explicit placeholders requiring the site owner's real domain and contact details prior to launch.
6. **Arabic Translations**: UI shell and RTL direction support Arabic; full per-tool documentation prose is currently in English with French UI chrome and tool summaries.
