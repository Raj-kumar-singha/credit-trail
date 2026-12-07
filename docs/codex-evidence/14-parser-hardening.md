# Parser hardening evidence

Date: 7 December 2026. Branch: `feat/smart-bill-import`.

Added multi-page source-page assertions, duplicate-field ambiguity handling, and pre-PDF.js file-boundary tests for oversized and non-PDF inputs. Duplicate explicit candidates are withheld rather than guessed; users receive manual-entry guidance. Existing parser identity, page/text evidence, kWh/INR separation, and reconciliation behavior remain unchanged.

Results: 33 Node tests, 18 Playwright tests, typecheck, and production build passed. Model identifier and reasoning-effort metadata were not exposed by the Codex runtime and were not invented.
