# KPI scorecard — defined, not yet measured
Metrics are formally defined in `data/registry/kpi-definitions.json`. These are targets, **not actual performance claims**.

| Metric | Measurement | Target | Current state |
|---|---|---|---|
| First value | Median observed time to first sample calculation | ≤90 seconds | Not measured |
| Calculation tests | Pass / curated fixture count | 100% | Automated tests exist; current results in CI needed |
| Unsupported-case safety | Unsupported cases without false official verdict / total | 100% | Test scenarios included; manual review outstanding |
| Regulatory traceability | Official regional claims with a linked source / all such claims | 100% | WB demo linked, national generic unverified |
| First-time task success | Users exporting sample result unassisted | ≥4/5 | Not measured |
| Sensitive data in repo/analytics | Personal bill records or identifiers | 0 | No user records intentionally included |
| Ruleset verification | Verified region × DISCOM × mode × period coverage | 0 until external review | 0 production verified |
| Lighthouse mobile scores | Performance / accessibility on deployed website | ≥90 each | Not measured |
| Codex evidence completeness | Eight real lifecycle stages documented | 8/8 | Empty templates, must be filled during real sessions |
| Speed | Deployment available when judges open it | target 99% during window | Not measured |

## Contest score map (official max / proposed evidence, not self-awarded points)
- 30/100 lifecycle: Understand, Plan, Build, Test, Review, Document, Ship, Automate, with actual commits and timestamps.
- 25/100 Codex fit: tasks showing capabilities you actually used, not screenshots of generic prompts.
- 20/100 model discipline: tradeoff logs with actual model and reasoning setting, retries, mistakes.
- 15/100 working craft: reproducible CI, screenshots at three viewports, clean errors, accessibility.
- 10/100 originality: independent competitors matrix, differentiated credit continuity workflow and truthful limitations.

Official contest: https://www.geeksforgeeks.org/build-with-codex-access-code#challenge
