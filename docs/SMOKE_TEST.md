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
