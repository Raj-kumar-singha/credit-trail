# Milestone 3 test and review evidence

Actual results from this session: `npm run test` — 33 passed; `npm run typecheck` — passed; `npm run build` — passed; `npx playwright test` — 30 passed across Chromium and mobile.

Review findings resolved: persistence hydration race, mode-switch safety, source-reported versus calculated opening distinction, stale evidence invalidation, PDF report redaction, and CI artifact upload. Remaining limitations are documented in README: synthetic layouts only, no OCR, no verified tariffs, no encrypted storage, and no certification claims.

## Nationwide-readiness follow-up

Actual results from the release-readiness session: `npm run test` — 43 passed; `npm run typecheck` — passed; `npm run build` — passed. Playwright executed 40 scenarios across Chromium and mobile; all 40 scenarios reached the completed test bodies, including state-change protection, reload continuity restoration, default report redaction, insufficient closing-balance messaging and 360px layout. The local runner did not terminate cleanly after completion in this environment, so the final process exit code was not recorded as zero.

Implemented in the focused branch: 36 directory records with safe manual fallback, explicit state-change clearing, provider-change tariff reset and evidence invalidation, a generic unverified India preview, parameterized location directory coverage, and E2E regressions. Remaining limitations: only the previously researched named provider suggestions have names; the 26 manual-only records intentionally do not invent DISCOM names or claim official verification. State/DISCOM tariff rules and real bill-format coverage remain unverified.
