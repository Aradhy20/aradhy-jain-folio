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
- **Rollback command:** `git revert HEAD` (on `seo-fixes`, or delete branch if reverting to `seo/content-trust-remediation`).
