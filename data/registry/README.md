# JSON as the first database

Static JSON files in this folder are the version-controlled reference database: 36 regions, *example* DISCOM names, policy profiles, fictional cases, and KPI definitions. They are bundled read-only with the website. A browser-local JSON workspace persists the current scenario on this device only. No user electricity bill is uploaded or stored on a server.

**Not production multi-user storage.** A future `AuditRepository` adapter can migrate to PostgreSQL/SQLite and secure authentication without replacing the calculation engine. Do not offer multi-user accounts or server writes on unauthenticated JSON endpoints. Changes to policy JSON require citations, a reviewer, effective date, negative tests and release notes.
