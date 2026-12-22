# 08-automate

Status: Documented from CI configuration.

- Date: 2026-12-22
- User goal: keep checks reproducible for every push and pull request.
- Codex model / effort (actual): Not exposed; not inferred.
- Session reference: Not exposed.
- Prompt summary: inspect `.github/workflows/ci.yml` and Playwright server lifecycle.
- Decision and why: CI installs Chromium, runs tests/typecheck/build/E2E, uploads evidence artifacts; Playwright now refuses stale server reuse.
- Files changed: `.github/workflows/ci.yml` was reviewed; `playwright.config.ts` is changed in this pass.
- Commit / PR link: no commit claimed for this pass.
- Verification command and actual result: local CI-style Playwright command is the required final check.
- Screenshot or log reference: Playwright report artifacts when generated.
- Limitations: remote GitHub Actions execution was not independently observed in this session.
# Automate — CI evidence

GitHub Actions now uses `npm ci`, installs Chromium with `npx playwright install --with-deps chromium`, runs the deterministic Node tests, typecheck, build, and Playwright browser suite. Playwright starts an isolated production Next.js server through `playwright.config.ts`; no manually running localhost service is required.
