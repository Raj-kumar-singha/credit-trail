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
  assert.equal(result.closingCredit?.parserId, "synthetic-net-metering");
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
  assert.equal(result.creditUnit?.parserId, "synthetic-net-billing");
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

test("multi-page extraction preserves the source page for each unambiguous field", () => {
  const result = parseExtractedPages([
    { page: 1, text: "CreditTrail Synthetic Net Metering Statement\nBilling Period: March 2026\nEnergy Imported: 140 kWh" },
    { page: 2, text: "Energy Exported: 210 kWh\nClosing Energy Credit: 70 kWh\nCredit Unit: kWh" },
  ]);
  assert.equal(result.month?.value, "2026-03");
  assert.equal(result.month?.source.page, 1);
  assert.equal(result.exportedKwh?.source.page, 2);
  assert.equal(result.closingCredit?.source.page, 2);
  assert.ok(result.warnings.some(warning => /every source page/i.test(warning)));
});

test("ambiguous duplicate fields are withheld instead of guessed", () => {
  const result = parseExtractedPages([{ page: 1, text: [
    "CreditTrail Synthetic Solar Bill",
    "Billing Month: 2026-02",
    "Imported: 10 kWh",
    "Imported: 12 kWh",
    "Exported: 20 kWh",
  ].join("\n") }]);
  assert.equal(result.importedKwh, undefined);
  assert.ok(result.warnings.some(warning => /Ambiguous imported energy/i.test(warning)));
});

test("file boundaries reject oversized and non-PDF inputs before PDF.js loads", async () => {
  const { extractPdfText } = await import("../src/lib/pdf-import.ts");
  await assert.rejects(() => extractPdfText(new File([new Uint8Array(10_000_001)], "large.pdf", { type: "application/pdf" })), /smaller than 10 MB/);
  await assert.rejects(() => extractPdfText(new File(["not a pdf"], "bill.txt", { type: "text/plain" })), /Choose a PDF/);
});

