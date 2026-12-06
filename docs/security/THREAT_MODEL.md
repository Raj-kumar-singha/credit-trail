# Privacy and security boundaries

- **Assets:** locally entered kWh, INR, non-identifying DISCOM metadata, policy JSON, audit reports.
- **Adversary:** malicious imported JSON, publicly hosted repo secrets, compromised browser extensions, misleading tariff interpretation.
- **Mitigations in current prototype:** max file size on JSON import; validated workspace version, month formats, input counts and selected regions; deterministic numeric guards; no server-side document store; explicit unverified region banner; download-only drafts.
- **Limitations:** localStorage not encrypted, other device users/extensions can access it. Prototype import validation needs security review; no strong sandboxing for any future PDF parser.
- **Never store:** Aadhaar, bank details, real bill scans, account identifiers in repository/telemetry.
- **Next security milestone:** Playwright malicious import tests, dependency scan, CSP audit, a11y smoke tests, privacy and delete-data test.
