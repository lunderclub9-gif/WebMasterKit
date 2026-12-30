# WebMasterKit — Market & Competitive Analysis

Date collected: 2026-12-30

## Executive Summary

WebMasterKit targets developers, website owners, and creators looking for fast, trustworthy browser-side utilities with zero sign-up requirements and zero upload risk. Based on live competitive review, major opportunities exist in:

1. **Consistent local-first privacy** — unlike cloud file converters that upload payloads to remote servers, all 15 launch tools execute locally inside the browser.
2. **Connected workflows** — rather than isolating utilities on single-purpose domains, WebMasterKit links adjacent steps (CSV → JSON → Formatter → YAML, Meta Tags → OG Preview → Robots.txt → XML Sitemap, URL → Base64 → Regex) with explicit user-triggered handoffs.
3. **Bilingual EN/FR readiness with Arabic RTL structure** — serving US, France, and Algeria without low-quality machine-translated duplicates.
4. **Restrained, distraction-free UX** — avoiding intrusive pop-ups, ad-blocker walls, or fake download buttons.

## Algerian Merchant & Payment Investigation

Because optional future ad-free support must never rely on unsupported payment rails:

- **Stripe**: Does **not** officially support domestic Algerian merchant accounts or local CIB/Edahabia cards. Do not implement Stripe assuming Algerian merchant eligibility.
- **CIB & Edahabia**: Domestic Algerian cards (Edahabia issued by Algérie Poste, CIB via SATIM member banks) operate on local networks.
- **Local Gateways**: **Chargily Pay** and **SlickPay** provide APIs, plugins, and checkout links supporting CIB and Edahabia payments. Direct SATIM agreements are also possible but require formal merchant paperwork.
- **Product decision**: Optional ad-free support remains **disabled** in this release until a real merchant account and server-side webhook verification are ready. No fake checkout buttons or client-side payment flags exist.

## Hosting & Free-Tier Verification

- **Cloudflare Pages Free**: Commercial use and Google AdSense are permitted on the Free tier. Static assets have unlimited bandwidth and requests on the free tier, with 500 builds/month, 1 concurrent build, 20,000 files per project, and 25 MiB max file size. No SLA or priority support is included.
- **Supabase Free Plan (Optional Cloud / Hybrid DB)**:
  - Database size: 500 MB per project.
  - Egress: 5 GB standard + 5 GB cached egress per month.
  - Auth: 50,000 Monthly Active Users (MAUs).
  - File storage: 1 GB (50 MB max per file).
  - Active projects: 2 per organization.
  - Inactivity pause: Free projects pause after 7 days of inactivity and can be manually resumed.
  - Automated backups: Not included on the Free plan.
  - Note: WebMasterKit core tools work completely offline in Local mode and never depend on Supabase availability.

## Recommended Launch Priority

1. **Tier 1 (Highest daily utility & search intent)**: JSON Formatter & Validator, CSV ↔ JSON, YAML ↔ JSON, Base64, URL Encoder, Word & Character Counter, Slug Generator.
2. **Tier 2 (Developer & debugging staples)**: Regex Tester, HTML Formatter, CSS Formatter, HTML Entity Converter.
3. **Tier 3 (Technical SEO workflow)**: Meta Tag Generator, Open Graph Preview, Robots.txt Generator, XML Sitemap Generator.

## Honest Data Caveat

Verified third-party monthly search volumes, CPC, and keyword difficulty figures require authenticated keyword planner accounts and are marked `Not available` inside `research/keyword-research.csv`. No figures have been fabricated.
