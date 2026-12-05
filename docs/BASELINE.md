# Stage 0 Baseline Report

**Branch:** `seo-fixes` (created from `seo/content-trust-remediation` at `c6d2b6cc6a952db189a6479f36dab61be66be080`)  
**Date:** 2026-12-05  
**Next.js Version:** `14.2.16`

---

## 1. Lint Results (`npm run lint`)

- **Command:** `npm run lint` (`next lint`)
- **Exit Code:** `0`
- **Output:** `✔ No ESLint warnings or errors`

---

## 2. Production Build & Per-Route First Load JS (`npm run build`)

- **Command:** `npm run build` (`next build`)
- **Exit Code:** `0`
- **Static Pages Generated:** `40/40`
- **Shared First Load JS:** `87.4 kB` (`chunks/117-761fdcda7a7f2872.js` 31.6 kB, `chunks/fd9d1056-6d4c8929044662da.js` 53.6 kB, other shared chunks 2.13 kB)

| Route | Type | Size | First Load JS |
|:---|:---|:---|:---|
| `/` | Static (`○`) | `34 kB` | `206 kB` |
| `/_not-found` | Static (`○`) | `142 B` | `87.5 kB` |
| `/api/audit` | Dynamic (`ƒ`) | `0 B` | `0 B` |
| `/api/inquiry` | Dynamic (`ƒ`) | `0 B` | `0 B` |
| `/blog` | Static (`○`) | `223 B` | `172 kB` |
| `/blog/[slug]` (2 paths) | SSG (`●`) | `223 B` | `172 kB` |
| `/freelance` | Static (`○`) | `9.66 kB` | `182 kB` |
| `/freelance-web-developer-noida` | Static (`○`) | `1.41 kB` | `172 kB` |
| `/google80fa28b362283c56.html` | Static (`○`) | `0 B` | `0 B` |
| `/privacy` | Static (`○`) | `213 B` | `167 kB` |
| `/projects/[slug]` (16 paths) | SSG (`●`) | `223 B` | `172 kB` |
| `/robots.txt` | Static (`○`) | `0 B` | `0 B` |
| `/services` | Static (`○`) | `214 B` | `167 kB` |
| `/services/[slug]` (6 paths) | SSG (`●`) | `464 B` | `176 kB` |
| `/sitemap.xml` | Static (`○`) | `0 B` | `0 B` |
| `/terms` | Static (`○`) | `213 B` | `167 kB` |

---

## 3. `npm audit` Summary

- **Command:** `npm audit`
- **Exit Code:** `1`
- **Total Vulnerabilities:** **23** (`12 moderate`, `9 high`, `2 critical`)
- **Affected Packages Reported:**
  - `next` (`<=16.3.0-preview.10`, critical) & `@next/third-parties`
  - `cross-spawn` (`7.0.0 - 7.1.0`, critical)
  - `brace-expansion` (high), `glob` (high) / `@next/eslint-plugin-next` / `eslint-config-next`, `js-yaml` (high), `nanoid` (high), `postcss` (high), `source-map-js` (high)
  - `minimatch` (moderate), `nodemailer` (`3.0.0 - 10.1.3`, moderate), `postcss-selector-parser` (moderate)

---

## 4. Baseline Notes on Upcoming Stages (1–8)

1. **Stage 1 (Next.js Patch):** `package.json` currently pins `next` to `14.2.16`, `eslint-config-next` to `14.2.16`, and `@next/third-parties` to `^14.2.16`.
2. **Stage 2 (Proposal → Contact Bug):** In `src/components/sections/ClientLeadTools.tsx`, `handleTransferToContact` sets `.value` directly on `#contact-message` and `#contact-service` DOM elements, whereas `src/components/sections/Contact.tsx` uses controlled React `useState` inputs (`form.message`, `form.service`).
3. **Stage 3 (`/api/inquiry` Hardening):** `src/app/api/inquiry/route.ts` currently logs full `cleanData` (including `name`, `email`, `message`) to `console.log`, interpolates user fields unescaped into HTML email, has no body-size/max-length caps or allow-lists for `serviceCategory`/`budgetRange`/`timeline`, and has no per-IP rate limit or UTM/referrer/landing-path attribution fields.
4. **Stage 4 (Analytics Report):** `src/app/layout.tsx` loads `GoogleTagManager`, `GoogleAnalytics`, Microsoft Clarity, `@vercel/analytics`, and `@vercel/speed-insights`, alongside `AnalyticsNavigationTracker` and `SectionViewTracker` using `window.gtag` / `window.dataLayer`.
5. **Stage 5 (Security Headers):** `next.config.mjs` sets `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`, but lacks `Strict-Transport-Security` and `Content-Security-Policy-Report-Only`.
6. **Stage 6 (`/api/audit` SSRF Hardening):** `src/app/api/audit/route.ts` calls `fetch(..., { redirect: "follow" })`, which follows HTTP redirects without re-validating redirect targets' scheme, port, DNS, or IP; DNS validation also runs prior to `fetch` rather than at socket connection time.
7. **Stage 7 (Housekeeping):**
   - `src/app/sitemap.ts` hardcodes `"2026-11-19T00:00:00.000Z"` and `"2026-10-18T00:00:00.000Z"` on static and service routes.
   - `src/app/services/[slug]/page.tsx` line 42 returns `title: "Service Not Found | Aradhy Jain"`, which doubles the `%s | Aradhy Jain` template.
   - `package.json` lists `@types/three` in `dependencies` instead of `devDependencies`.
   - Three Google verification mechanisms exist: `metadata.verification.google` in `src/app/layout.tsx`, `public/google80fa28b362283c56.html`, and `src/app/google80fa28b362283c56.html/route.ts`.
8. **Stage 8 (`/services/marketplace-management`):** Route does not exist yet; requires user-supplied verified facts before authoring.
