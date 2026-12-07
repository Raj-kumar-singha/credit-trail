# 08-automate

Status: NOT YET DOCUMENTED — enter actual Codex work after performing it.

- Date:
- User goal:
- Codex model / effort (actual):
- Session reference:
- Prompt summary:
- Decision and why:
- Files changed:
- Commit / PR link:
- Verification command and actual result:
- Screenshot or log reference:
- Limitations:
# Automate — CI evidence

GitHub Actions now uses `npm ci`, installs Chromium with `npx playwright install --with-deps chromium`, runs the deterministic Node tests, typecheck, build, and Playwright browser suite. Playwright starts an isolated production Next.js server through `playwright.config.ts`; no manually running localhost service is required.
