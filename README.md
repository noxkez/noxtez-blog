# Noxtez

A fast, installable publishing site. Pages are plain files; posts, comments, ads and settings live in Supabase.

## Files
| File | What it does |
|---|---|
| `index.html` | The page shell and all styles (colours and spacing are variables at the top). |
| `app.js` | The whole app: reading side, admin, analytics tracking. Search for the section comments (`/* ===== ... ===== */`). |
| `supabase.js` | The Supabase library (pinned version, not edited). |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Installable app files. |
| `404.html` | Sends deep links back to the app (works on Cloudflare and GitHub Pages). |
| `scripts/prerender.mjs` | Builds the site into `dist/` with a real HTML page for every article, page and the deals list, plus `sitemap.xml` and `robots.txt`. |
| `wrangler.jsonc` | Tells Cloudflare to publish `dist/`. |
| `_headers` | Security headers. |
| `.github/workflows/rebuild.yml` | Every 30 minutes asks Cloudflare to rebuild, so new articles get their own page. |

## Cloudflare settings (Workers & Pages -> your project -> Settings -> Build)
- Build command: `node scripts/prerender.mjs`
- Deploy command: `npx wrangler deploy`
- Build variable `SITE_URL` = your public address, e.g. `https://noxtez.com`
- Build variable `NODE_VERSION` = `22`

## Notes
- New articles work immediately for visitors. They get their own static page (for search engines) at the next rebuild.
- Rebuild now: Cloudflare -> your project -> Deployments -> Retry/Deploy, or GitHub -> Actions -> Rebuild Noxtez on Cloudflare -> Run workflow.
- Analytics rows can be cleared with `select prune_events(180);` in the Supabase SQL editor (keeps 180 days).
