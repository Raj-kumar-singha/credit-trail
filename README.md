# CreditTrail India ☀️ — Nationwide JSON-first audit workspace

**v0.2 contest starter, dated 6 December 2026.** India-wide *location selection*, not India-wide *regulatory verification*. Built on the earlier CreditTrail v0.1 starter. It is a functional, manual-entry, deterministic multi-month solar-credit **illustration** with transparent limitations, JSON data and a responsive interface.

> **Provenance:** This starter code and documentation were prepared with ChatGPT, not with a Codex coding session. Don't represent these files as Codex-created evidence. Use Codex now to review, test, extend, ship, and preserve real session details in `docs/codex-evidence/`.

## Run on Windows, Linux or macOS
Node.js 22.16+ / npm required:
```bash
npm install
npm run test
npm run typecheck
npm run dev
```
Open http://localhost:3000. Try the fictional values; select any Indian state/UT, select or type your DISCOM, switch modes, edit multiple months, and export/reimport workspace JSON. **Do not enter identifiers or secrets.** The app is not yet formally verified across the full India regulatory market.

## Testing

Use the deterministic Node suite for calculation and registry coverage, then run the browser workflow suite. Playwright owns its test server: it builds an isolated `.next-playwright` output and starts the app on port 3100, so it does not depend on a manually running localhost:3000 server.

```bash
npm ci
npm run test
npm run typecheck
npm run build
npx playwright install chromium   # first local run
npx playwright test
```

The browser tests use fictional data only. They cover initial render, month inspection, adjustment recalculation, kWh versus INR units, unverified-region warnings, JSON import/export, and a 360px mobile viewport. They do not certify tariffs, prove overbilling, parse PDFs, or validate real utility bills. CI installs Chromium and its system dependencies before running the same suite.

Milestone 2 adds a browser-local Smart Bill Import panel for three synthetic selectable-text PDF layouts. It shows page/text evidence and review guidance, requires confirmation or correction before reconciliation, and rejects OCR/scanned, encrypted, unsupported, or oversized inputs. PDF text and files are not sent to a server. Real DISCOM layouts and tariff verification remain unsupported.

Run `npm run build` before deploying. On this creation environment **npm registry was not accessible**, so dependency installation and a browser-integrated Next.js production build were **not verified here**. Calculation unit tests and JSON integrity checks were run separately.

## How India-wide coverage actually works
- **All 28 states + 8 UTs** are listed in `data/registry/regions.json`.
- Suggested provider names are incomplete **lookup conveniences**, not official tariff coverage.
- West Bengal has a narrow WBERC 2025 calendar-month illustration with explicit assumptions. Other regions return **unverified indicative arithmetic**, never a regulation-approved verdict.
- User-supplied retail / feed-in tariffs are **not verified official rates**.
- Gross metering, Time-of-Day, slab tariffs, fixed charges, end-of-year compensation, real reading periods and company-specific adjustments are **excluded**.
- A mismatch is a **question to investigate**, not evidence of overcharging, fraud, or a refund.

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
│   └── codex-evidence/           # EMPTY templates for real Codex stages
└── .github/workflows/ci.yml
```

## Tests and releases
`npm run test` executes tests with the Node.js built-in runner, no extra test framework required for the pure engine. `npm run typecheck` and `npm run build` need the npm dependencies. Create and commit `package-lock.json` after installing, then switch CI to `npm ci` for reproducible runs. Protect the 25 December 2026 deadline; **aim to submit by 23 December**.

## Market position
Direct overlap exists with INDEM, KikoBits, BillTrends and utility tools. The **research hypothesis**, not a proven unique patentable feature, is an extremely transparent, privacy-first, policy-provenance-driven multi-month solar credit continuity workspace, without mandatory signup. Read `docs/research/COMPETITOR_AND_MARKET_ANALYSIS.md` before making originality claims.

## What remains to build
PDF import beyond the three synthetic text layouts; OCR; true DISCOM/state-by-state verified tariff profiles; end-of-year settlement models across regions; automated official policy refresh/review, full audit trail explanation UI and user-tested reports; live deployment. Do not claim these features work yet.

## Official resources
- Challenge: https://www.geeksforgeeks.org/build-with-codex-access-code#challenge
- Submission form: https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform
- National programme: https://www.pmsuryaghar.gov.in/
- State policy overview: https://www.ceew.in/publications/how-indian-states-are-enabling-rooftop-solar-adoption-with-solar-policies-and-regulations
- WBERC source: https://wberc.gov.in/sites/default/files/Regulation%2081_0.pdf
