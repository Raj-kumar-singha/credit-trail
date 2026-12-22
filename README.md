# CreditTrail India ☀️ — Nationwide JSON-first audit workspace

**Competition MVP.** CreditTrail India is a completed, responsive, no-signup workspace for deterministic multi-month solar-credit continuity checks. It supports manual figures, four fictional sample PDFs, browser-local evidence review, JSON workspace portability, redacted reports and transparent regulatory limitations. India-wide location selection is supported; India-wide regulatory verification is not.

**Production:** https://credit-trail-sqbq.vercel.app/

> **Provenance:** This starter code and documentation were prepared with ChatGPT, not with a Codex coding session. Don't represent these files as Codex-created evidence. Use Codex now to review, test, extend, ship, and preserve real session details in `docs/codex-evidence/`.

Subsequent repository work was reviewed and extended through genuine engineering sessions recorded in the repository history and evidence documents. Runtime model names, reasoning settings and historical session links were not exposed in the available environment and are intentionally not inferred.

## Submission and evidence guide

- [Final submission audit](docs/final-submission-audit.md)
- [Judging scorecard mapping](docs/final-scorecard-mapping.md)
- [Three-minute demonstration guide](docs/submission-demo.md)
- [Architecture overview](docs/architecture/HLD.md) · [architecture diagram](docs/architecture/credittrail-hld.svg)
- [Codex lifecycle evidence index](docs/codex-evidence/README.md): [Understand](docs/codex-evidence/01-understand.md), [Plan](docs/codex-evidence/02-plan.md), [Build](docs/codex-evidence/03-build.md), [Test](docs/codex-evidence/04-test.md), [Review](docs/codex-evidence/05-review.md), [Document](docs/codex-evidence/06-document.md), [Ship](docs/codex-evidence/07-ship.md), [Automate](docs/codex-evidence/08-automate.md)

## Run on Windows, Linux or macOS
Node.js 22.16+ / npm required:
```bash
npm install
npm run test
npm run typecheck
npm run dev
```
Open http://localhost:3104 when using the Playwright production workflow, or use the port shown by `npm run dev`. Try the fictional values; select any Indian state/UT, select or type your DISCOM, switch modes with the explicit safe-reset confirmation, edit multiple months, and export/reimport workspace JSON or PDF evidence reports. **Do not enter identifiers or secrets.** The app is not yet formally verified across the full India regulatory market.

## Testing

Use the deterministic Node suite for calculation, registry and parser coverage, then run the browser workflow suite. Playwright owns its test server: it builds an isolated `.next-playwright` output and starts the app on port 3104, so it does not depend on a manually running localhost:3000 server.

```bash
npm ci
npm run test
npm run typecheck
npm run build
npx playwright install chromium   # first local run
npx playwright test
```

Playwright always starts a fresh production server for each run. Ensure port `3104` is free before running the suite; do not leave a manually started Next.js server on that port.

Verified local baseline: **44 unit tests passed** and **44 Playwright tests passed** across Chromium and mobile, with typecheck and production build passing. The browser tests use fictional data only. They cover initial render, month inspection, adjustment recalculation, kWh versus INR units, unverified-region warnings, JSON import/export, synthetic PDF download/import/rejection, report redaction and a 360px mobile viewport. They do not certify tariffs, prove overbilling or validate real utility bills. CI installs Chromium and its system dependencies before running the same suite; remote Actions status is recorded separately in the final audit.

Milestone 2 adds a browser-local Smart Bill Import panel for three synthetic selectable-text PDF layouts. It shows page/text evidence and review guidance, requires confirmation or correction before reconciliation, and rejects OCR/scanned, encrypted, unsupported, or oversized inputs. PDF text and files are not sent to a server. Real DISCOM layouts and tariff verification remain unsupported.

Run `npm run build` before deploying. The browser importer supports only three synthetic selectable-text PDF layouts; it is not a real DISCOM parser or tariff verifier.

## How India-wide coverage actually works
- **All 28 states + 8 UTs** are listed in `data/registry/regions.json`.
- `data/registry/discoms.json` now has a directory record for all 36 locations. Named suggestions remain limited to the locations with existing source-backed research; the other locations deliberately expose only `Other / not listed` and manual provider entry. This directory is not a verified tariff database.
- West Bengal has a narrow WBERC 2025 calendar-month illustration with explicit assumptions. Other regions return **unverified indicative arithmetic**, never a regulation-approved verdict.
- User-supplied retail / feed-in tariffs are **not verified official rates**.
- Gross metering, Time-of-Day, slab tariffs, fixed charges, end-of-year compensation, real reading periods and company-specific adjustments are **excluded**.
- A mismatch is a **question to investigate**, not evidence of overcharging, fraud, or a refund.
- Changing location with existing history or PDF evidence requires an explicit clear-history confirmation. Changing the provider clears tariff confirmation and invalidates source attribution rather than silently reusing it.

## Synthetic demonstration bills

The workspace provides four browser-generated, clearly fictional PDFs: normal net metering, a continuity discrepancy, net billing with fictional rates, and an unsupported-layout example. They contain no real customer information, utility logos or official bill branding. Supported samples still require field review and explicit confirmation before they enter the workspace; the unsupported sample is rejected safely.

## Privacy / JSON database
- Static, human-reviewable version-controlled policy JSON is the reference database.
- Edited scenario is stored in **browser localStorage**. Users can export/import a small versioned JSON workspace or clear local data. No user-upload backend; no account.
- LocalStorage is **not encrypted** and other users of the same browser/device may see it. Avoid personally identifying data. A browser-private window is sensible for sensitive settings.
- This is **not** a multi-user production datastore. A later adapter can migrate to proper authenticated database storage if users require accounts.

## Project structure
```text
credittrail-audit/
├── AGENTS.md
├── README.md
├── package.json
├── data/registry/
│   ├── regions.json              # 36 selectable states and UTs
│   ├── discoms.json              # partial non-verified suggestion list
│   ├── policy-profiles.json      # explicit policy confidence / source URLs
│   ├── synthetic-cases.json      # fictional reusable scenarios
│   └── kpi-definitions.json      # targets, not measured results
├── src/
│   ├── app/{layout.tsx,page.tsx,globals.css}
│   └── lib/{registry.ts,workspace.ts,reconcile.ts}
├── tests/                       # math and registry / integrity tests
├── docs/
│   ├── architecture/{HLD.md,credittrail-hld.svg}
│   ├── research/COMPETITOR_AND_MARKET_ANALYSIS.md
│   ├── product/PRD.md
│   ├── kpi/KPI_SCORECARD.md
│   ├── skills/SKILLS_SH.md
│   ├── DELIVERY_PLAN_DEC_2026.md
│   ├── CODEX_NEXT_STEPS.md
│   └── codex-evidence/           # Lifecycle evidence, model log and test records
└── .github/workflows/ci.yml
```

## Tests and releases
`npm run test` executes tests with the Node.js built-in runner. `npm run typecheck`, `npm run build`, and `npx playwright test` are also required before a release. Protect the 25 December 2026 deadline; **aim to submit by 23 December**.

## Market position
Direct overlap exists with INDEM, KikoBits, BillTrends and utility tools. The **research hypothesis**, not a proven unique patentable feature, is an extremely transparent, privacy-first, policy-provenance-driven multi-month solar credit continuity workspace, without mandatory signup. Read `docs/research/COMPETITOR_AND_MARKET_ANALYSIS.md` before making originality claims.

## Current features and future scope

Current MVP features include all 36 state/UT selectors, generic indicative arithmetic, a narrow West Bengal educational settlement illustration, net-metering kWh and net-billing INR separation, continuity evidence inspection, four fictional sample PDFs, explicit field confirmation, JSON import/export, redacted text/PDF/JSON reports, clarification questions, responsive layouts, browser-local privacy and CI automation.

Future scope includes OCR; real DISCOM layout coverage beyond the synthetic text layouts; state/DISCOM verified tariff profiles; end-of-year settlement models across regions; automated official policy refresh/review; encrypted storage; and broader human usability research. These are not presented as completed features. Reports remain illustrative evidence exports, not certified audits or legal conclusions.

## Official resources
- Challenge: https://www.geeksforgeeks.org/build-with-codex-access-code#challenge
- Submission form: https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform
- National programme: https://www.pmsuryaghar.gov.in/
- State policy overview: https://www.ceew.in/publications/how-indian-states-are-enabling-rooftop-solar-adoption-with-solar-policies-and-regulations
- WBERC source: https://wberc.gov.in/sites/default/files/Regulation%2081_0.pdf
