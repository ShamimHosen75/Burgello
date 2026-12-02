# Deployment guide

The site is a static build (`dist/`) and can be hosted anywhere that serves files.
It is configured for **Vercel**. Nothing has been deployed yet: a public deployment
needs the owner's approval and the business details below.

## Before the first public deploy

- [ ] WhatsApp number and contact details in `src/config/store.ts`
- [ ] Approved prices, delivery zones and fees; `pricesAreDemo: false`
- [ ] Canonical domain in `index.html`, `public/sitemap.xml`, `public/robots.txt`
- [ ] Address / phone / hours added to the JSON-LD in `index.html` (only once confirmed)
- [ ] Privacy and terms copy reviewed (footer dialogs)
- [ ] Analytics IDs (optional); events fire only after the visitor consents

## Vercel (recommended)

**Current setup:** the repo is connected to the Vercel project `burgello-store`
(production branch `main`). Every push to a non-main branch or PR builds a
login-protected preview; merging to `main` deploys production. An earlier unlinked
project named `burgello` holds only cancelled builds and can be deleted in Vercel.


1. In Vercel, **Add New → Project** and import the GitHub repository.
2. Vercel reads `vercel.json`: framework Vite, build `npm run build`, output `dist`.
   No environment variables are required.
3. Every pull request gets a **preview URL**; merging to `main` deploys production.
4. Add the custom domain under **Project → Settings → Domains**.

`vercel.json` also sets long-lived caching for hashed `/assets/*`, a week for
`/images/*`, and basic security headers (`nosniff`, referrer policy, permissions policy).

CLI alternative:

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production (only with the owner's go-ahead)
```

## Other static hosts

```bash
npm ci
npm run build   # outputs dist/
```

Upload `dist/`. It is a single page with no client-side routes, so no rewrite rules
are needed. Serve `dist/assets/*` with `Cache-Control: immutable`.

## CI suggestion

```bash
npm ci
npm run typecheck && npm run lint && npm test
npm run build
npx playwright test --trace off   # needs browsers: npx playwright install --with-deps chromium
```

## After deploying

- Run Lighthouse (mobile) on the live URL and record results in `docs/QA_REPORT.md`.
- Place a test order end to end with the real WhatsApp number on a phone.
- Check the Open Graph preview by sharing the URL in WhatsApp / Facebook.
