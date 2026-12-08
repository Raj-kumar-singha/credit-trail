# Report download E2E fix

Actual session date: 8 December 2026. Runtime model, effort setting, and external session URL were not exposed and are not inferred.

Finding: failure snapshots rendered the old `Download evidence report` button while current source rendered `Download text report`. `reuseExistingServer: true` allowed a stale Next server on port 3104 to serve the old bundle. The fix disables reuse so each Playwright run builds and starts the configured app. A discrepancy test expectation was updated because mismatched bill openings are preserved and visibly flagged rather than rejected.

Actual verification: focused report tests passed 4/4; full Playwright passed 30/30; Node passed 37/37; typecheck and build passed. No push, merge, or deploy was performed.
