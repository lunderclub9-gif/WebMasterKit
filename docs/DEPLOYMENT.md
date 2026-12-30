# Deployment

## Cloudflare Pages Free (Recommended Static Host)

Commercial use and AdSense are allowed on the Cloudflare Pages Free plan (unlimited static requests/bandwidth, 500 builds/month, 1 concurrent build, 20,000 files max, 25 MiB max file size, no SLA).

### Steps

1. Push this repository to a new GitHub repository.
2. In Cloudflare Pages, connect the repository and configure:
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Add a `_redirects` rule (`/* /index.html 200`) if you want deep SPA routes served cleanly on refresh.
4. Set optional environment variables only if needed:
   - `VITE_DATABASE_MODE=local` (default)
   - `VITE_SUPABASE_URL=` (optional)
   - `VITE_SUPABASE_PUBLISHABLE_KEY=` (optional)
   - `VITE_ADSENSE_CLIENT_ID=` (leave empty until AdSense approves your live domain)
5. Replace `https://example.com` in `public/sitemap.xml` and update `public/robots.txt` with your final domain.
6. Verify the live URL across desktop and mobile before applying to AdSense.
