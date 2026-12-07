# Milestone 2 — implementation evidence

Date: 7 December 2026. Branch: `feat/smart-bill-import`.

Implemented browser-local PDF.js extraction and a typed `BillParserAdapter` interface in `src/lib/pdf-import.ts`. Three synthetic text layouts are supported: generic solar, net metering, and net billing. Each candidate retains page number, exact source line, confidence guidance, and a review prompt.

The UI keeps extraction drafts separate from the reconciliation input. A user must review/correct the month, imported/exported kWh and opening credit, then explicitly confirm. Closing credit may remain blank only when absent; it becomes `null` rather than being invented. Net-metering stays kWh and net-billing stays INR; tariff rates are never inferred from a PDF.

PDFs remain in browser memory. The extractor enforces a 10 MB limit, rejects non-PDFs, handles PDF.js read/password errors safely, rejects no-text/scanned files without OCR, and rejects unsupported layouts without inference. No bill content is logged, uploaded, or sent to telemetry.

Codex runtime metadata: model identifier and reasoning-effort setting were not exposed to this session, so they are intentionally not fabricated here. This evidence records only work performed in this session.
