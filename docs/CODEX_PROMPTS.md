> **LEGACY v0.1 document:** This file describes the earlier West Bengal-oriented starter. For India-wide v0.2 use `README.md`, `docs/architecture/HLD.md`, `docs/product/PRD.md`, and `docs/DELIVERY_PLAN_DEC_2026.md`.

# Genuine Codex Workflow — Prompts for the Next Steps

**Important:** This starter was authored with ChatGPT before import to Codex. Do **not** attribute this work to Codex. These prompts are for your actual future sessions. Save output links and decisions only after sessions occur.

## Session 1 — Understand + Plan (start today)

```
I'm entering the GeeksforGeeks × OpenAI Build with Codex challenge.
Deadline: 25 December 2026. Project: CreditTrail Audit.
First read AGENTS.md, README.md, docs/PROJECT_PLAN.md and docs/REGULATORY_NOTES.md.
Inspect the actual source and tests. Do NOT assume this starter was produced by Codex.
My core value is a reliable, browser-first, multi-month solar credit reconciliation tool.
For this session, perform an architecture + risk audit. Document user stories, supported vs unsupported billing regimes, a source matrix of WBERC 81/WBERC 2025 sections 14 and 16, and an actionable milestone backlog.
Review the calculation engine for inaccurate financial-year handling and invalid assumptions. Identify at least five realistic edge cases needing tests.
Do not edit the code until you have presented the proposed approach. Save your actual model/reasoning settings and session evidence in docs/codex-evidence/.
```

## Session 2 — Test-first quality improvements

```
Work from AGENTS.md and approved docs/PROJECT_PLAN.md. Expand unit tests for numerical rounding, year boundaries, incorrect reported credits, invalid amounts, skipped months, tariff omissions and consumer status cases. First add failing tests, then minimally change src/lib/reconcile.ts. Run npm run test and npm run typecheck. Record actual changes, commands, test outputs and model/effort settings. Do not invent evidence.
```

## Session 3 — Supported PDF import (only after core is correct)

```
Implement client-side parsing for one consented/redacted, verified bill format, using a clearly documented test fixture. Do not upload files to a server. Extract candidate fields into editable inputs with per-field confirmation. Never treat OCR output as proven true. Add tests for missing fields, corrupt PDFs and unsupported templates. If a reliable format cannot be obtained, prioritize a manual CSV import instead.
```

## Session 4 — Independent review

```
Review the pull request as an adversarial security and correctness reviewer. Specifically attempt to find false positive overbilling claims, wrong settlement-mode logic, mistaken April reset, invalid rates, data leakage and UI accessibility problems. Provide concrete findings with reproduction steps, severity and proposed tests. Do not write a congratulatory review if flaws remain.
```

## Session 5 — Ship + Automate

```
Prepare a tagged release, make CI deterministic using a committed package-lock, run a complete smoke test against the public deployed URL, and build a short source-linked demo scenario. Verify every stage of docs/codex-evidence/ has authentic actual activity. Clearly label this challenge submission's limitations and any remaining bugs.
```
