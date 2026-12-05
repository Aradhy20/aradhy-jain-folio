# SEO & Security Remediation Changelog

## Stage 0 – Preflight Baseline (2026-12-05)
- **What changed:** Created `seo-fixes` branch from `seo/content-trust-remediation` and recorded read-only baseline metrics (`npm run lint`, `npm run build` per-route First Load JS, `npm audit`, and notes on Stages 1–8) without modifying application code.
- **Files touched:**
  - `docs/BASELINE.md` (created)
  - `docs/SMOKE_TEST.md` (created)
  - `docs/CHANGELOG_SEO.md` (created)
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated; `/` First Load JS `206 kB`).
  - `npm audit`: exited 1 with 23 vulnerabilities (12 moderate, 9 high, 2 critical).
- **Rollback command:** `git revert 50b5ae6`

## Stage 1 – Next.js Patch (2026-12-05)
- **What changed:** Patched `next`, `eslint-config-next`, and `@next/third-parties` from `14.2.16` to `14.2.35` (patch-level update only).
- **Files touched:**
  - `package.json`
  - `package-lock.json`
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed on Next.js `14.2.35` (40/40 static pages generated; `/` First Load JS `208 kB`, shared `87.5 kB`).
- **Rollback command:** `git revert 2ec4356`

## Stage 2 – Proposal → Contact Transfer Fix (2026-12-05)
- **What changed:** Replaced direct DOM `.value` mutation in `ClientLeadTools.tsx` with a typed `CustomEvent` (`portfolio:transfer-to-contact`) and service option mapper in `src/lib/contactTransfer.ts`. `Contact.tsx` listens for the event and updates controlled React `form` state (`service`, `message`), ensuring transferred data renders in the UI and is included in `POST /api/inquiry`. Also aligned `Contact.tsx` `initialState.service` with the first `<select>` option.
- **Files touched:**
  - `src/lib/contactTransfer.ts` (created)
  - `src/components/sections/ClientLeadTools.tsx`
  - `src/components/sections/Contact.tsx`
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert 3785150`

## Stage 3 – `/api/inquiry` Hardening & Attribution (2026-12-05)
- **What changed:** Hardened `POST /api/inquiry` with a 16 KB max body limit (`413`), max field lengths, strict allow-lists for `serviceCategory`, `budgetRange`, and `timeline`, HTML-escaping (`escapeHtml`) on all user-supplied and attribution values in email HTML, best-effort per-IP in-memory rate limiting (5 req / 10 min, serverless limitation documented), and non-PII server logging. Added `src/lib/attribution.ts` (`getAttributionData`) and passed `attribution` (`utm_source`, `utm_medium`, `utm_campaign`, `referrer`, `landing_path`) from all three forms without changing form UI.
- **Files touched:**
  - `src/lib/attribution.ts` (created)
  - `src/app/api/inquiry/route.ts`
  - `src/components/sections/Contact.tsx`
  - `src/app/freelance/page.tsx`
  - `src/components/services/ServiceInquiryForm.tsx`
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert bf897e9`

## Stage 4 – Analytics Audit Report (2026-12-05)
- **What changed:** Added `docs/ANALYTICS_REPORT.md` analyzing `GoogleTagManager`, `GoogleAnalytics`, `AnalyticsNavigationTracker`, `SectionViewTracker`, Microsoft Clarity, `@vercel/analytics`, and `@vercel/speed-insights` for duplicate `page_view` / event firing and JS cost, with a proposal awaiting GA4 DebugView confirmation. No scripts were removed.
- **Files touched:**
  - `docs/ANALYTICS_REPORT.md` (created)
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert 4e5f036`

## Stage 5 – Security Headers (2026-12-05)
- **What changed:** Added `Strict-Transport-Security: max-age=31536000` (without `includeSubDomains` or `preload`) and `Content-Security-Policy-Report-Only` to `next.config.mjs`, scoped to `'self'` plus GTM, GA4, Microsoft Clarity, and Vercel Analytics/Speed Insights domains.
- **Files touched:**
  - `next.config.mjs`
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert ec07fd7`

## Stage 6 – `/api/audit` SSRF Redirect Hardening (2026-12-05)
- **What changed:** Switched `fetch` in `src/app/api/audit/route.ts` from `redirect: "follow"` to `redirect: "manual"` with a `MAX_REDIRECTS = 3` hop limit, re-validating scheme (`http:`/`https:`), port (`80`/`443`), domain, DNS, and private/restricted IP ranges at every hop while preserving all existing limits and response shapes.
- **Files touched:**
  - `src/app/api/audit/route.ts`
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert fb94a80`

## Stage 7 – Housekeeping (2026-12-05)
- **What changed:** Updated `src/app/sitemap.ts` to derive `/blog` `lastModified` from `BLOG_POSTS` `updatedAt` and omit `lastModified` on routes without real date fields; fixed `"Service Not Found"` metadata title in `src/app/services/[slug]/page.tsx` to avoid doubling `%s | Aradhy Jain`; moved `@types/three` from `dependencies` to `devDependencies` in `package.json`.
- **Files touched:**
  - `src/app/sitemap.ts`
  - `src/app/services/[slug]/page.tsx`
  - `package.json`
  - `docs/SMOKE_TEST.md`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert 07bfc5e`

## Analytics ID Update (2026-12-05)
- **What changed:** Updated `GA_MEASUREMENT_ID` to `G-ZRE4TWVT03` (matching live GA4 Web Stream `16484513797` for `https://aradhy-jain-portfolio.vercel.app`) and `GTM_CONTAINER_ID` to `GTM-KQSQZ7X9` in `src/lib/analytics.ts`.
- **Files touched:**
  - `src/lib/analytics.ts`
  - `docs/CHANGELOG_SEO.md`
- **Verification results:**
  - `npm run lint`: passed (0 warnings, 0 errors).
  - `npm run build`: passed (40/40 static pages generated).
- **Rollback command:** `git revert HEAD`
