# Model and Reasoning-Effort Decision Log

Record actual choices and why; do not infer unavailable metadata.

| Date | Task | Model actually used | Reasoning-effort setting | Why chosen | Result and evaluation | Session URL |
|---|---|---|---|---|---|---|
| 7 December 2026 | Milestone 2 Smart PDF Bill Import and hardening | Not exposed by runtime | Not exposed by runtime | Recorded without inference | Verified in commits `a637f17`, `7d7e99c`, `de9cc42` | No session URL exposed |

## Recoverability audit — 22 December 2026

I inspected this file, all files under `docs/codex-evidence/`, the local `.codex/` and `.agents/` directories, repository commit history and recorded lifecycle summaries. No authentic session ID, share URL, model configuration export or reasoning-effort setting was recoverable from those sources.

One older document, `09-build-review.md`, mentions “GPT-5” and “default” effort, but also says no external session link or commit reference was available and conflicts with later explicit “not exposed” records. It is retained as historical text, not promoted as verified model evidence.

## Recoverable session/work evidence

| Evidence scope | Session ID/reference | Date | Model | Reasoning effort | Task and capabilities | Outcome and supporting evidence |
|---|---|---|---|---|---|---|
| Milestone 2 PDF import | Not recoverable | Repository records 7 December 2026 | Not exposed | Not exposed | PDF parsing, review/correction flow, validation and testing | `11-milestone-2-implementation.md`, `14-parser-hardening.md`, `15-review-fixes.md`; commits `a637f17`, `7d7e99c`, `de9cc42` |
| Milestone 3 continuity and evidence | Not recoverable | Repository records 7 December 2026 | Not exposed | Not exposed | Deterministic reconciliation, continuity warnings, evidence invalidation, report redaction and regression testing | `16-milestone-3-plan.md`, `17-milestone-3-implementation.md`, `18-milestone-3-test-review.md` |
| Nationwide/release hardening | Not recoverable | Git history records 21–22 December 2026 | Not exposed | Not exposed | Repository inspection, focused changes, Playwright debugging, release validation and documentation | Commits `d7abbf1`, `40e50c5`, `b30de4f`, `249b6ab`, `f252fe9`, `e3b698e`, `afc47c8`, `51b8398` |

These rows document repository-supported work scopes, not model attribution. Commit dates and changed files are Git facts; model selection, effort and session identity remain unavailable.

## Manual recovery instructions

If the competition requires model/reasoning proof, retrieve the original Codex conversation export or share page from the account/workspace that ran the sessions. For each session, copy only the session ID or share reference, displayed model, displayed reasoning-effort setting, displayed date, a sanitized prompt/result excerpt and related commit SHA. Do not include credentials, private URLs containing tokens, personal data or unrelated conversation content. If the UI cannot expose these fields, leave them as “Not exposed” and submit with that limitation disclosed.
