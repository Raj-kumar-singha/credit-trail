# Milestone 2 — Smart Solar Bill Import plan

Date: 7 December 2026. Branch: `feat/smart-bill-import`. Starting commit: `97b3b79`.

## Plan

1. Keep PDF handling browser-local with a small `pdfjs-dist` boundary and no OCR.
2. Define typed parser adapters that return explicit candidate values, page numbers, exact source text, and review guidance.
3. Support three synthetic text layouts: generic solar bill, utility net-metering bill, and utility net-billing bill. Reject scanned, encrypted/password-protected, oversized, unsupported, and ambiguous inputs.
4. Add a review UI requiring confirmation or correction before a period is sent to the existing deterministic reconciliation engine.
5. Test fixtures, parser behavior, review/correction/rejection/confirmation/reconciliation flows, typecheck and build; then perform a separate diff review.

## Acceptance criteria

- The PDF and extracted text remain in browser memory; no backend, logs, telemetry, or analytics receive bill data.
- Only explicit supported fields are surfaced. Missing values remain missing; no tariff, mode, or credit unit is invented.
- Every candidate includes source page and exact source text, with confidence presented as review guidance rather than proof.
- Users must review and confirm or correct all imported fields before reconciliation.
- kWh net-metering and INR net-billing values stay distinct.
- Scanned/no-text, encrypted/password-protected, oversized, unsupported, and ambiguous PDFs fail safely with actionable guidance.
- Existing JSON workspace import/export and the pre-Milestone-2 calculation behavior remain intact.
