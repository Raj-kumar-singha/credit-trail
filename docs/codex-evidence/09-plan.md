# Milestone 1 plan and acceptance criteria

## Implementation plan

1. Extend the deterministic reconciliation result with explicit calculation inputs, formula text, settlement-boundary metadata, and safe limitation notes without changing the existing arithmetic contract.
2. Add a focused `CreditEvidenceExplorer` UI section to the existing workspace: responsive movement timeline, keyboard-accessible month selectors, a monthly evidence table, and a detail panel for the selected month.
3. Keep kWh and INR display paths separate, and surface unsupported, missing, invalid, annual-boundary, and unverified-policy states as warnings rather than conclusions.
4. Add unit coverage for formula metadata and boundary/unsupported scenarios, then add a lightweight browser check using the running Next.js page and native DOM interactions.
5. Run tests, typecheck, production build, review the diff for security/accessibility/math, and record the actual results and remaining limitations.

## Acceptance criteria

- Every calculated month exposes opening credit, imported/exported energy, adjustments, calculated closing credit, reported closing credit, difference, unit, and exact formula inputs.
- A responsive timeline/chart makes monthly credit movement understandable and selecting a month updates an accessible detail view.
- Net metering is labeled in kWh; net billing is labeled in INR; no unit conversion is implied.
- Differences are clearly described as investigation questions, never regulatory proof or overbilling findings.
- Unsupported modes, invalid/missing/non-consecutive data, unknown policy conditions, and annual settlement boundaries do not produce fabricated figures.
- Existing JSON-first data, localStorage, import/export, print behavior, and no-signup workflow remain intact.
- Unit tests, browser checks, typecheck, and production build pass, with limitations documented.
