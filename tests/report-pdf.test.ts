import test from "node:test";
import assert from "node:assert/strict";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { makeTextPdf } from "../src/lib/report-pdf.ts";

const extract = async (pdf: Uint8Array) => {
  const document = await getDocument({ data: pdf }).promise;
  const pages: string[] = [];
  for (let index = 1; index <= document.numPages; index += 1) {
    const page = await document.getPage(index);
    const content = await page.getTextContent();
    pages.push(content.items.map(item => "str" in item ? item.str : "").join(" "));
  }
  return { pages: document.numPages, text: pages.join("\n") };
};

test("PDF wrapping preserves long formulas and Unicode symbols", async () => {
  const formula = `formula max(0, opening + export - import + adjustment) with provenance ${"x".repeat(220)} end-of-formula`;
  const result = await extract(makeTextPdf([formula, "Indian value ₹1,23,456 × 2 – 1 — 0"]));
  assert.match(result.text, /end-of-formula/);
  assert.match(result.text, /₹/);
  assert.match(result.text, /1,23,456/);
  assert.match(result.text, /×/);
  assert.match(result.text, /–/);
  assert.match(result.text, /—/);
  assert.ok(result.pages >= 1);
});

test("PDF report paginates every period and formula without truncation", async () => {
  const lines = Array.from({length: 24}, (_, index) => {
    const month = `${2026 + Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
    return `${month} formula max(0, opening + export - import + adjustment) source page ${index + 1} private provenance ${"p".repeat(120)} ₹ ×`;
  });
  const result = await extract(makeTextPdf(lines));
  assert.equal(result.pages, 2);
  for (const line of lines) {
    assert.match(result.text, new RegExp(line.slice(0, 19)));
  }
  assert.ok((result.text.match(/p/g) ?? []).length >= 24 * 120);
});

test("PDF has valid page structure and redaction marker", async () => {
  const result = await extract(makeTextPdf(["SOURCE: [redacted]", "Page 1 of report"]));
  assert.equal(result.pages, 1);
  assert.match(result.text, /\[redacted\]/);
});
