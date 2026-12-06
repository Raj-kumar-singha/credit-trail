# Codex instructions — CreditTrail India

1. Treat `data/registry/` as **JSON-first reference data**, not validated nationwide tariff coverage. All states/UTs are selectable but all except a narrow West Bengal illustration have **unverified** billing-rule support.
2. Never call this tool a certified audit or claim 'overcharge' from simple arithmetic. No refund or legal claims.
3. Before editing calculation logic, write a failing unit test. Use deterministic math; no LLM interpretation for credit totals.
4. Never apply a West Bengal April reset to another state. Fiscal resets and financial settlements require source, applicability, effective date, user type and a verified local rule profile.
5. Preserve the difference between net metering (kWh carry) and net billing (INR carry); never silently convert units.
6. JSON imports are untrusted. Validate structure, number ranges, monthly ordering, and maximum size. Never expose a server-side mutable public JSON database without auth.
7. Browser-local storage is not encrypted; do not store real account numbers, IDs, or unredacted bills for public demos.
8. Ensure the site is mobile-first (360px), keyboard navigable, color-contrast legible, and fully usable without signup.
9. Use small independent commits and reviewable PRs. For Codex contest, actually perform and document Understand, Plan, Build, Test, Review, Document, Ship, Automate.
10. Record actual session IDs/links, selected model, reasoning effort, date, testing results, mistakes and improvements. These initial starter files came from ChatGPT, **not Codex**; do not fabricate provenance.
11. Read `docs/architecture/HLD.md`, `docs/product/PRD.md`, `docs/research/COMPETITOR_AND_MARKET_ANALYSIS.md`, `docs/kpi/KPI_SCORECARD.md`, and `docs/DELIVERY_PLAN_DEC_2026.md` before large changes.
12. Keep production release target before 23 Dec 2026; avoid unvalidated OCR, nationwide tariffs, paid login, payments or new infrastructure in contest MVP.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
