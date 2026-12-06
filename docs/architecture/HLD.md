# High-level design (HLD) — India-wide JSON-first edition

## Deployment / logical architecture
```mermaid
flowchart TD
    U[Homeowner on phone or desktop] --> UI[Next.js responsive client UI]
    UI --> J[Local JSON workspace adapter]
    J --> L[(Browser localStorage)]
    UI --> R[Immutable JSON reference catalog]
    R --> S[36 regions and sample DISCOM names]
    R --> P[Policy profiles + official source IDs]
    UI --> V[Input validator / mode gate]
    V --> E[Pure deterministic reconciliation engine]
    P --> V
    E --> X[Transparent monthly findings]
    X --> O[JSON report / browser print]
    T[Node test runner] --> E
    G[GitHub Actions] --> T
    G --> B[Build / typecheck]
```

See `docs/architecture/credittrail-hld.svg` for a stand-alone visual diagram.

## Data flows
1. Visitor picks a state/UT and *example* DISCOM or enters their exact provider.
2. UI loads a JSON profile: West Bengal has a constrained reviewed demonstration, all other regions have only unverified illustrative arithmetic.
3. User edits manually entered, non-identifying figures. `AuditInput` is checked for ordering, finite values, support limitations and tariff inputs.
4. Reconciliation engine computes kWh or rupee estimates without LLM inference. No external service calls.
5. Workspace is retained on **this device only** in localStorage. User can export/import a versioned JSON file, print, or clear data.
6. CI runs deterministic tests. The app can deploy as a standard Next.js website, with no JSON-write server.

## Data layer
- `data/registry/regions.json`: 28 states + 8 UTs.
- `data/registry/discoms.json`: **non-exhaustive** example provider names for convenience.
- `data/registry/policy-profiles.json`: policy lifecycle and provenance. No automatically fetched tariffs.
- `data/registry/synthetic-cases.json`: fictional inputs for reproducible user testing.
- `data/registry/kpi-definitions.json`: KPI definitions, targets and measurement methods.
- `src/lib/registry.ts`: read-only reference adapter.
- `src/lib/workspace.ts`: validates JSON workspace imports.
- `src/lib/reconcile.ts`: pure calculation engine. No network or database side effects.

**Why JSON and not MongoDB now?** The one-user contest demo needs no server-managed personal data. Versioned JSON is inspectable, portable and reviewable. For scale, introduce `AuditRepository` with authenticated PostgreSQL and a regulatory-review workflow. Do NOT use unauthenticated Next.js API endpoints writing JSON files in production.

## Trust boundary
- Web page is public; treat all visitor input and imported JSON as untrusted.
- No credentials, Aadhaar, meter or payment account IDs necessary.
- No claims of verification where regional rules are not reviewed; technical calculation and regulatory conclusion are separate.
- No third-party AI call on a user's document without explicit informed consent.
- Do not introduce OCR or PDF upload without size, MIME validation, browser security checks, privacy design and actual tests.

## Domain scalability
- Add states one **region × DISCOM × consumer type × mode × period** at a time after official regulatory research, test fixtures and independent review.
- Future tariff adapters return structured rule IDs and effective-date ranges, not scraped, unversioned values.
- Add analytics only in privacy-safe aggregate, opt-in fashion; no bill data by default.
- Separate domain engine package from UI as the project grows; don't start with microservices.

## Known limitations
- No production grade DISCOM billing verification in any state yet. WB assumptions are reviewed as a narrow instructional case only.
- No OCR, bill PDF parser, login, share link, PDF server rendering, accurate tariff-specific all-India computations or policy change automation.
- Calendar-month approximation cannot correctly interpret every real bill's financial-year cutoff.
