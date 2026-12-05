# Analytics & Third-Party Scripts Audit Report

**Date:** 2026-12-05  
**Scope:** Analysis only (no third-party scripts removed pending GA4 DebugView verification).  
**Files Inspected:**
- `src/app/layout.tsx`
- `src/lib/analytics.ts`
- `src/components/AnalyticsNavigationTracker.tsx`
- `src/components/SectionViewTracker.tsx`

---

## 1. Current Analytics Stack

`src/app/layout.tsx` currently loads **5 separate analytics / telemetry integrations** on every page:

1. **Google Tag Manager (`GoogleTagManager`)** via `@next/third-parties/google` (`GTM-57JWHC7B`)
2. **Google Analytics 4 (`GoogleAnalytics`)** via `@next/third-parties/google` (`G-QDMZLRNP6B`, loads `gtag.js`)
3. **Microsoft Clarity** via `next/script` (`strategy="afterInteractive"`, project ID `zfwie8vxkv`, script `https://www.clarity.ms/tag/zfwie8vxkv?ref=bwt`)
4. **Vercel Speed Insights** (`<SpeedInsights />` from `@vercel/speed-insights/next`)
5. **Vercel Web Analytics** (`<Analytics />` from `@vercel/analytics/react`)

---

## 2. Likely Duplicate `page_view` & Event Firing

### A. `GoogleTagManager` + `GoogleAnalytics` (`gtag.js`) Overlap
- Both `<GoogleTagManager gtmId="GTM-57JWHC7B" />` and `<GoogleAnalytics gaId="G-QDMZLRNP6B" />` are rendered in `src/app/layout.tsx`.
- Both initialize/use `window.dataLayer`. If container `GTM-57JWHC7B` also contains a Google Tag / GA4 Configuration tag for `G-QDMZLRNP6B` (the standard GTM setup), **every initial page load will fire two `page_view` events** to GA4: one from `<GoogleAnalytics />` and one from GTM.
- Furthermore, on client-side App Router transitions, `AnalyticsNavigationTracker` calls `analytics.trackPageView(...)`, which calls `window.gtag("event", "page_view", ...)` (pushing to `dataLayer`). If GA4 Enhanced Measurement ("Page changes based on browser history events") is enabled **and/or** GTM has a History Change trigger, client-side navigation can fire **2 to 3 `page_view` events per route change**.

### B. Dual-Named Custom Events in `src/lib/analytics.ts`
- `trackServiceCtaClick()` fires `service_cta_click`, and if the label includes `"consultation"`, it also fires `consultation_click`.
- Legacy alias methods (`trackContactFormSubmit`, `trackProjectView`, `trackContactCtaClick`) fire two events per call (`generate_lead` + `contact_form_submit`, `project_case_study_click` + `project_view`, `contact_cta_click` + `consultation_click`). If any component still calls these aliases, GA4 receives paired events for one action.

### C. `SectionViewTracker` Scroll Noise
- `SectionViewTracker.tsx` uses `IntersectionObserver` on `#projects`, `#services`, `#about`, and `#contact` on `/`, dispatching an event named `scroll` (`trackScroll(id)`).
- GA4 Enhanced Measurement already has a built-in `scroll` event (at 90% scroll depth). Using the reserved GA4 event name `scroll` for section-impression tracking mixes section visibility with GA4's native scroll-depth metric.

---

## 3. JavaScript & Network Cost Assessment

- **Parallel Tag Managers:** Loading both `gtm.js` and `gtag/js?id=G-QDMZLRNP6B` downloads, parses, and executes two Google tag runtimes on the main thread.
- **Session Recording (Microsoft Clarity):** `clarity.ms/tag/zfwie8vxkv` injects DOM mutation observers and periodic beacon uploads (`afterInteractive`), adding main-thread work and network overhead alongside Vercel's own RUM scripts (`@vercel/analytics` + `@vercel/speed-insights`).
- **Layout Placement Note:** `<GoogleTagManager />`, `<GoogleAnalytics />`, and `<Script id="microsoft-clarity">` are placed outside `<body>` (inside `<html>` after `</body>`) in `src/app/layout.tsx`. While Next.js hoists `<Script>` / third-party tags, keeping all scripts cleanly inside `<body>` or standard App Router slots avoids potential hydration/DOM-order surprises.

---

## 4. Proposed Remediation Plan (Awaiting GA4 DebugView Confirmation)

1. **Verify in GA4 DebugView First (No Code Removed Yet):**
   - Open the site with `?gtm_debug=...` / GA4 DebugView enabled.
   - Check whether `GTM-57JWHC7B` already fires `page_view` for `G-QDMZLRNP6B`, and whether History Change triggers or GA4 Enhanced Measurement fire duplicate `page_view` events on Next.js `<Link>` navigation.
2. **Consolidate Google Tagging:**
   - **Option A (Recommended if using GTM):** Keep `<GoogleTagManager />` only, manage `G-QDMZLRNP6B` inside GTM, and remove `<GoogleAnalytics />` + redundant `AnalyticsNavigationTracker` `page_view` calls (relying on GTM History Change or GA4 Enhanced Measurement).
   - **Option B (Recommended if no custom GTM tags are needed):** Remove `<GoogleTagManager />` and keep `<GoogleAnalytics />` + `AnalyticsNavigationTracker` (with GA4 Enhanced Measurement "Page changes based on browser history events" disabled to avoid duplicates).
3. **Rename Custom Section Event:**
   - Rename `trackScroll` event from `"scroll"` to `"section_view"` so it does not collide with GA4's built-in `scroll` event.
4. **Evaluate Clarity Necessity:**
   - Decide whether Microsoft Clarity (`zfwie8vxkv`) is actively reviewed; if not, deferring or removing it reduces third-party JS execution.
