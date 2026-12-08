import test from "node:test";
import assert from "node:assert/strict";
import { makeTextPdf } from "../src/lib/report-pdf.ts";
test("PDF report paginates a 24-period provenance-heavy report without dropping formulas", () => { const lines = Array.from({length:24},(_,i)=>`2026-${String((i%12)+1).padStart(2,"0")} formula max(0, opening + export - import); source page 1; credit INR`); const pdf = new TextDecoder().decode(makeTextPdf(lines)); assert.match(pdf,/^%PDF-1\.4/); assert.match(pdf,/\/Count 2/); assert.match(pdf,/formula max/); assert.match(pdf,/credit INR/); });
test("PDF report keeps explicit redaction marker and page structure", () => { const pdf = new TextDecoder().decode(makeTextPdf(["SOURCE: [redacted]", "Page 1 of report"])); assert.match(pdf,/\[redacted\]/); assert.match(pdf,/\/Count 1/); });
