# Manual Smoke Test Checklist

## Stage 0 – Preflight Baseline
- [ ] Confirm branch is `seo-fixes` (`git branch --show-current`).
- [ ] Confirm `npm run lint` passes with 0 warnings/errors.
- [ ] Confirm `npm run build` succeeds and generates 40/40 static pages.
- [ ] Review `docs/BASELINE.md` for pre-change First Load JS sizes and `npm audit` findings.
