# Codex work plan — preserve honest provenance
The pre-filled v0.2 project is **ChatGPT-assisted starter material**, not evidence of Codex execution. This does not meet the contest's Codex usage requirement by itself.

## Copy/paste task 1 — Understand and review
"Review this existing CreditTrail India starter as an independent senior engineer. Read AGENTS.md, docs/research/COMPETITOR_AND_MARKET_ANALYSIS.md, docs/architecture/HLD.md, data/registry/*.json and all tests. Check its 36-region coverage and explain why non-WB regulatory decisions are unverified. Find real gaps or inaccurate claims. Produce a short plan, acceptance criteria, and an ADR. Do not rewrite the entire app, and save your actual model/effort choice, session link and decision in docs/codex-evidence/."

## Task 2 — Build a clear credit continuity drill-down
"Implement a per-period credit movement trace with reasons, reported vs model balances, prior-month continuity and explicit unknown flags. Use deterministic arithmetic, write failing tests first, maintain source links. Do not claim overbilling. Commit the change as a separate logical unit."

## Task 3 — Test and review
"Add adversarial unit tests and Playwright tests for every important journey; use Codex Review or local review on an actual pull request. Fix the real issues, keep the failed checks and their corrections in evidence."

## Task 4 — Ship and automate
"Improve the GitHub Actions pipeline, verify a reproducible install, deployment and mobile accessibility. Create real model-usage notes from recorded Codex work, not fictitious logs."
