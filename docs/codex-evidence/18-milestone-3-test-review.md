# Milestone 3 test and review evidence

Actual results from this session: `npm run test` — 33 passed; `npm run typecheck` — passed; `npm run build` — passed; `npx playwright test` — 30 passed across Chromium and mobile.

Review findings resolved: persistence hydration race, mode-switch safety, source-reported versus calculated opening distinction, stale evidence invalidation, PDF report redaction, and CI artifact upload. Remaining limitations are documented in README: synthetic layouts only, no OCR, no verified tariffs, no encrypted storage, and no certification claims.

## Nationwide-readiness follow-up

Actual results from the release-readiness session: `npm run test` — 43 passed; `npm run typecheck` — passed; `npm run build` — passed. Playwright executed 40 scenarios across Chromium and mobile; all 40 scenarios reached the completed test bodies, including state-change protection, reload continuity restoration, default report redaction, insufficient closing-balance messaging and 360px layout. The local runner did not terminate cleanly after completion in this environment, so the final process exit code was not recorded as zero.

Implemented in the focused branch: 36 directory records with safe manual fallback, explicit state-change clearing, provider-change tariff reset and evidence invalidation, a generic unverified India preview, parameterized location directory coverage, and E2E regressions. Remaining limitations: only the previously researched named provider suggestions have names; the 26 manual-only records intentionally do not invent DISCOM names or claim official verification. State/DISCOM tariff rules and real bill-format coverage remain unverified.

## Final validation branch

On `fix/nationwide-final-validation`, the deterministic suite passed with **44 tests**, `npm run typecheck` passed, and `npm run build` passed. Added coverage verifies that net billing refuses old rates when tariff confirmation is false, every location has a directory record and unique suggestions, generic India arithmetic does not apply the West Bengal reset, and provider changes cannot reuse confirmed tariffs. Focused Playwright tests passed in Chromium and mobile for state-change protection and tariff-confirmation enforcement; the runner remains known to linger after completed scenarios in this environment, so no unobserved clean exit is claimed.

The directory remains honest: 26 records are manual-only with no invented provider names or source URLs. A complete source-verified nationwide DISCOM directory still requires primary-source research for each of those locations.

## Final product polish validation

Validation date: 22 December 2026. No Git operations were performed in this pass because the environment denied creation of Git lock files.

Implemented and reviewed:

- Consumer-facing unverified-region wording now explains that the workspace provides manual, indicative arithmetic and directs users to prepare questions rather than infer an overcharge.
- The workspace has a four-card benefits section and a DISCOM guidance block; the previous desktop visual gap is now used for useful product guidance without artificial card heights.
- Anchor targets account for the sticky navigation offset.
- The favicon is served from `/favicon.svg`; a direct local request returned HTTP 200. The existing dark-green/mint solar mark is used consistently with the header icon.
- Existing tariff-confirmation enforcement, provider/state attribution protection, continuity-warning persistence, invalidated-evidence handling and default report redaction were exercised by the browser suite.

Actual verification results:

- `npm.cmd run test`: 44 passed, 0 failed.
- `npm.cmd run typecheck`: passed.
- `npm.cmd run build`: passed.
- `npx.cmd playwright test --workers=1`: 42 passed across Chromium and mobile.
- Focused unverified-message and 360px regression run: 4 passed.
- `git diff --check`: passed with only normal Windows line-ending warnings.
- Rendered screenshots captured locally: `artifacts/desktop-workspace.png` and `artifacts/mobile-workspace.png`.

Remaining limitations:

- The directory still has 26 manual-only records. They remain that way because this session did not complete primary-source verification for those utilities; no provider names, tariffs or dates were fabricated.
- Only the narrow West Bengal educational profile has reviewed settlement assumptions. Other locations remain generic indicative arithmetic and must not be presented as verified regulatory audits.
- The production URL was not redeployed or reverified in this pass. Local screenshots and the local favicon response do not prove that Vercel contains these uncommitted changes.
