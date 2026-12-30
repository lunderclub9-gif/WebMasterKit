# SEO Strategy

## Implemented Technical SEO

- Semantic HTML (`<header>`, `<nav>`, `<main>`, `<footer>`, proper heading hierarchy).
- Per-route `<title>`, `<meta name="description">`, `og:title`, and `og:description` updated on navigation.
- Base `public/robots.txt`, `public/sitemap.xml`, `public/favicon.svg`, `public/site.webmanifest`, and JSON-LD `WebApplication` schema.
- Original educational content on all 15 tool pages (what it does, how to use, practical example, common mistakes, limitations, FAQs, related links).

## Connecting Google Search Console (Owner Action)

1. Deploy WebMasterKit to a custom domain on Cloudflare Pages Free.
2. Replace `https://example.com` in `public/sitemap.xml` and add the full `Sitemap:` URL to `public/robots.txt`.
3. Add a real Search Console verification meta tag or DNS TXT record (never fabricate tokens).
4. Submit `https://yourdomain.tld/sitemap.xml`. Submitting a sitemap helps discovery but does not guarantee indexing or rankings.

## Google Analytics

Not added by default to minimize cookies and third-party tracking. If introduced later, configure Consent Mode v2 and update Privacy/Cookie policies first.
