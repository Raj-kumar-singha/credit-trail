# 03-build

Status: Documented from implementation history.

- Date: 2026-12-22 review pass
- User goal: preserve the working app while adding evidence explorer, PDF review, redaction, nationwide safeguards and sample bills.
- Codex model / effort (actual): Not exposed; not inferred.
- Session reference: Not exposed.
- Prompt summary: implement focused, test-backed changes in the existing Next.js architecture.
- Decision and why: deterministic `reconcile()` remains the only calculation source; unsupported rules abstain.
- Files changed: `src/lib/reconcile.ts`, `src/lib/pdf-import.ts`, `src/lib/workspace.ts`, `src/app/page.tsx`, `src/app/globals.css`, tests and E2E.
- Commit / PR link: see `git log --oneline`; latest integrated polish commit is `40e50c5`.
- Verification command and actual result: previous release checks passed; current final rerun is recorded in `04-test.md` after completion.
- Screenshot or log reference: local desktop/mobile artifacts.
- Limitations: no nationwide tariff engine or OCR.
