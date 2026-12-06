> **LEGACY v0.1 document:** This file describes the earlier West Bengal-oriented starter. For India-wide v0.2 use `README.md`, `docs/architecture/HLD.md`, `docs/product/PRD.md`, and `docs/DELIVERY_PLAN_DEC_2026.md`.

# CreditTrail Audit — Compressed Competition Plan

**Reference date:** 6 December 2026. **User-stated submission deadline:** 25 December 2026. **Target submission:** 23 December 2026.

## Product promise
No account, no payment, no opaque AI verdict. Enter rooftop solar bill figures and see whether reported carried-forward energy/rupee credits agree with the supported accounting model, with an exact explanation and primary source citation.

## MVP completion boundaries
- [x] Net metering single-block model (starter)
- [x] Net billing single-block model (starter; user-supplied rates are placeholders)
- [x] Multi-month reconciliation and April reset (starter, calendar-month caveat)
- [x] Mismatch / matched / missing decision states (starter)
- [x] Transparent chart/dashboard & JSON/print export (starter source; **browser build not verified here**)
- [x] Initial pure-engine tests (starter: **14 passed locally**)
- [ ] Actual Codex Understand session and proof
- [ ] Codex design review and architecture review
- [ ] Source-backed net metering and net billing edge-case review with domain expert
- [ ] User-tested bill workflow for one utility and one bill template
- [ ] Client-side PDF field extraction with user confirmation (stretch)
- [ ] Expanded test suite, Playwright browser tests, safety checks
- [ ] Real Codex code review results and recorded fixes
- [ ] Deploy and validate production public URL
- [ ] Real 8-stage Codex Evidence Pack
- [ ] Submit by 23 December if possible

## Timeline
| Dates | Work | Acceptance evidence |
|---|---|---|
| Dec 6 | Import starter; initialize Git; run npm install/test/dev; record actual baseline | Public commit, screenshots, test output |
| Dec 7–8 | Codex Understand + Plan: user story, risks, sources, architecture | Sessions, signed-off task plan |
| Dec 9–11 | Codex implementation: engine extensions, sources, UI fixes | Commits, tests, source notes |
| Dec 12–14 | Realistic bill sample parser or guided manual import, user confirmation | End-to-end case recorded |
| Dec 15–17 | Negative cases, property-based or table tests, accessibility, review | Green CI, PR reviews and fixes |
| Dec 18–20 | Deploy, document, video demo, performance and security passes | Live URL, public README |
| Dec 21–22 | Codex evidence synthesis and acceptance test | 8-stage pack, independent smoke test |
| Dec 23 | Final submission | Confirmation |
| Dec 24–25 | Buffer only | No planned core functionality |

## Real-user validation (parallel)
Find three rooftop solar owners or installers who can explain their bills. Obtain redacted, consented examples. Record only aggregate findings in the repo. Check if the tool's monthly ledger is useful and where it is wrong. If none are available, do not claim real-world validation.

## Production acceptance criteria
1. Sample net-metering and net-billing checks work end-to-end.
2. April reset is not falsely called a billing error.
3. Unsupported ToD, gross mode, invalid input and missing periods yield no verdict.
4. Every finding is reproducible with test fixtures and cited rule.
5. No personal IDs stored or sent without consent.
6. CI passes tests, typecheck and production build.
7. Public URL and evidence-pack URL can be opened by a judge anonymously.

## Scoring focus
Official distribution: lifecycle 30, Codex capabilities 25, model discipline 20, working result 15, originality/problem 10. Work on all eight phases; do not treat generated documentation as a substitute for authentic activity.
