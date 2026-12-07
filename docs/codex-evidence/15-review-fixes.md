# Independent review fixes

Date: 7 December 2026. Branch: `feat/smart-bill-import`.

Resolved findings:

- Removed literal merge markers from `.gitignore` and combined dependency, Next, build, test-report, cache, environment, and synthetic-PDF rules.
- PDF confirmation now appends only consecutive months, preserves existing history, requires a second explicit confirmation for duplicate replacement, rejects gaps, and enforces the 24-period limit.
- Generic layouts require explicit compatible mode and credit-unit selection. Net metering cannot use INR and net billing cannot use kWh.
- Switching modes clears stale tariff assumptions. Net billing requires positive rates and an explicit independent-confirmation checkbox.
- Confirmed PDF evidence preserves parser ID, source page/text, extracted value, corrected value and correction status in JSON evidence/workspace exports, with bounded import validation.
- PDF.js extraction now has page/text limits, encrypted-file failure handling, and coordinate-aware text grouping.
- README and Playwright now document/use port 3104 and the three synthetic selectable-text layouts.
- The model log records that model and effort metadata/session URLs were not exposed; no values were invented.

Verification before the final added non-consecutive-month case: 33 Node tests passed; the 20-test desktop/mobile Playwright run passed; typecheck and production build passed. The final verification includes the added case.
