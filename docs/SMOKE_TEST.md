# Manual Smoke Test Checklist

## Stage 0 – Preflight Baseline
- [ ] Confirm branch is `seo-fixes` (`git branch --show-current`).
- [ ] Confirm `npm run lint` passes with 0 warnings/errors.
- [ ] Confirm `npm run build` succeeds and generates 40/40 static pages.
- [ ] Review `docs/BASELINE.md` for pre-change First Load JS sizes and `npm audit` findings.

## Stage 1 – Next.js Patch (`14.2.35`)
- [ ] Start dev server (`npm run dev`) or production server (`npm run start`) locally and verify `/`, `/freelance`, `/services/website-development`, `/blog`, and `/projects/paras-metal` render without console or hydration errors.
- [ ] Confirm `package.json` and `package-lock.json` resolve `next`, `eslint-config-next`, and `@next/third-parties` at `14.2.35`.

## Stage 2 – Proposal → Contact Transfer
- [ ] Open `/` and run a Live Website Audit or build a proposal in the **Proposal & Brief Builder** tab (`#audit-tool`), then click **Request Remediation Plan** / **Submit Proposal to Aradhy** / **Hire Me For Cataloging**.
- [ ] Verify the page scrolls to `#contact`, the **Service / Project Type** dropdown updates to the matching option, and the **Project Description & Scope** textarea is populated.
- [ ] Submit the form (with test name/email) and inspect the Network tab `POST /api/inquiry` payload to confirm both `serviceCategory` and `message` match the transferred values.

## Stage 3 – `/api/inquiry` Hardening & Attribution
- [ ] Submit an inquiry from `/`, `/freelance`, and `/services/website-development` with `?utm_source=test&utm_medium=cpc&utm_campaign=smoke` and verify `POST /api/inquiry` returns `200` and includes `attribution` in the request payload.
- [ ] Test invalid `serviceCategory`, `budgetRange`, or `timeline` via `POST /api/inquiry` and confirm `400` response.
- [ ] Test payload > 16 KB and confirm `413` response; test > 5 submissions in 10 minutes from the same IP and confirm `429` response.
- [ ] Confirm server logs (`[INQUIRY_RECEIVED]`) contain only non-PII metadata (`serviceCategory`, `budgetRange`, `timeline`, `landing_path`, `receivedAt`).

## Stage 4 – Analytics DebugView Verification (Before Any Script Removal)
- [ ] Open the preview deployment in Chrome with the Google Analytics Debugger extension or GTM Preview mode.
- [ ] Check GA4 **Admin → DebugView** on initial load of `/` and confirm whether `page_view` fires once or twice (GTM + `gtag`).
- [ ] Click a Next.js `<Link>` (e.g. `/freelance`) and confirm how many `page_view` events fire on client-side navigation.
- [ ] Review `docs/ANALYTICS_REPORT.md` and confirm whether to keep GTM-only or `gtag`-only.

## Stage 5 – Security Headers (`HSTS` & `CSP-Report-Only`)
- [ ] Inspect HTTP response headers on the Vercel preview (`curl -sI <preview-url>` or DevTools Network tab) and confirm `Strict-Transport-Security: max-age=31536000` (without `includeSubDomains` or `preload`) and `Content-Security-Policy-Report-Only` are present.
- [ ] Open browser DevTools Console on `/`, `/freelance`, `/services/website-development`, and `/projects/paras-metal` and check for any `[Report Only]` CSP violation warnings before enforcing CSP.

## Stage 6 – `/api/audit` SSRF Redirect Hardening
- [ ] Run a Live Website Audit on `/` (`https://dsr.college` or `https://github.com`) and verify `200` JSON response with `finalUrl`, `heuristicScore`, `verifiedStrengths`, and `recommendations`.
- [ ] Test an internal/loopback URL (e.g. `http://127.0.0.1` or `http://localhost`) and confirm `400` rejection.
- [ ] Test a URL that redirects to a private IP or > 3 hops and confirm `400` rejection.

## Stage 7 – Housekeeping
- [ ] Fetch `/sitemap.xml` locally and confirm `<lastmod>` appears only where real dates exist (`/blog`, `/blog/[slug]`, `/privacy`, `/terms`, and projects with `lastModified`) and is omitted elsewhere.
- [ ] Visit `/services/non-existent-slug` and confirm `<title>` is `Service Not Found | Aradhy Jain` (no duplicate suffix).
