import test from "node:test";
import assert from "node:assert/strict";
import { parseExtractedPages } from "../src/lib/pdf-import.ts";

test("synthetic net-metering PDF layout extracts explicit fields with page evidence", () => {
  const result = parseExtractedPages([{ page: 2, text: [
    "CreditTrail Synthetic Net Metering Statement",
    "Billing Period: January 2026",
    "Energy Imported: 200 kWh",
    "Energy Exported: 320 kWh",
    "Opening Energy Credit: 0 kWh",
    "Closing Energy Credit: 120 kWh",
    "Credit Unit: kWh",
  ].join("\n") }]);
  assert.equal(result.mode, "net-metering");
  assert.equal(result.month?.value, "2026-01");
  assert.equal(result.closingCredit?.value, 120);
  assert.deepEqual(result.closingCredit?.source, { page: 2, text: "Closing Energy Credit: 120 kWh" });
});

test("synthetic net-billing layout preserves INR and does not convert it to kWh", () => {
  const result = parseExtractedPages([{ page: 1, text: [
    "CreditTrail Synthetic Net Billing Statement",
    "Bill Month: 2026-08",
    "Grid Import Energy: 120 kWh",
    "Solar Export Energy: 300 kWh",
    "Opening Monetary Credit: INR 0",
    "Closing Monetary Credit: INR 180",
    "Credit Unit: INR",
  ].join("\n") }]);
  assert.equal(result.mode, "net-billing");
  assert.equal(result.creditUnit?.value, "INR");
  assert.equal(result.closingCredit?.value, 180);
  assert.equal(result.closingCredit?.source.text, "Closing Monetary Credit: INR 180");
});

test("generic layout allows correction guidance and reports missing explicit values", () => {
  const result = parseExtractedPages([{ page: 1, text: "CreditTrail Synthetic Solar Bill\nBilling Month: 2026-02\nImported: 10 kWh\nExported: 20 kWh" }]);
  assert.equal(result.adapterId, "synthetic-generic-solar");
  assert.equal(result.closingCredit, undefined);
  assert.ok(result.warnings.some(warning => /closing credit/i.test(warning)));
  assert.equal(result.importedKwh?.confidence, "high");
});

test("scanned and unsupported text are rejected without inference", () => {
  const scanned = parseExtractedPages([{ page: 1, text: "" }]);
  assert.match(scanned.warnings[0], /OCR|selectable text/i);
  const unsupported = parseExtractedPages([{ page: 1, text: "A real-looking bill with Import 200 and Export 300" }]);
  assert.equal(unsupported.adapterId, "none");
  assert.equal(unsupported.month, undefined);
});
