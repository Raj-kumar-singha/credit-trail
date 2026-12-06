# Product requirements document — CreditTrail India v0.2

## Users
- **Primary:** Indian rooftop solar homeowner with 2–6 consecutive bills, little familiarity with carry-forward credit.
- **Secondary:** Solar installer supporting clients after installation.
- **Potential future user:** Independent consultant / consumer association.

## Must ship for contest
- Nationwide state/UT selection and clear distinction between location coverage and verified regulations.
- Net metering vs net billing separate units (kWh vs INR), explicit rates where needed.
- Up to 24 consecutive months, safe error handling, data completeness status, explanatory rows.
- Source-linked method, synthetic sample, local JSON persistence, import/export, browser print.
- Responsive layout, accessible labels, keyboard navigation, basic test coverage, CI, README, evidence structure.

## Will not ship without validation
- Automated India-wide tariff verification; PDF OCR; utility payment API; legal judgments/refunds; live government integrations; personal identity collection; investment or system-performance promises.

## Critical acceptance stories
1. Given a fresh visitor in Gujarat, selecting Gujarat shows **unverified region** and does not cite WBERC as their local billing policy.
2. Given West Bengal sample data, switching net metering/billing changes the credit unit consistently.
3. Given a missing monthly value or gap, the engine declines to calculate rather than invents data.
4. Given a fiscal-year transition in the West Bengal demo, the engine applies the *calendar-month illustrative* reset; in unverified India mode it does not invent a reset, and explicitly warns about annual settlement.
5. Given an unknown user profile, the app allows JSON export and reimport only if the workspace schema is validated.
6. With mobile viewport 360px, the workspace remains usable without an inaccessible horizontal action bar.
7. A judge can open a link and calculate with synthetic data without signup in 90 seconds.

## Definition of done
- All tests run in CI, and no warning/exception is falsely labeled as an official billing error.
- Readable mobile UI, user documentation, real public deployment, source dates, usable `AGENTS.md`.
- Real Codex sessions across all eight lifecycle stages saved separately from ChatGPT-origin starter work.
