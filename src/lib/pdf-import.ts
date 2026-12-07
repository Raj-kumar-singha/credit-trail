import type { MeteringMode } from "./reconcile";

export type ImportConfidence = "high" | "medium" | "low";

export interface SourceEvidence {
  page: number;
  text: string;
}

export interface ExtractedField<T extends string | number> {
  value: T;
  parserId: string;
  confidence: ImportConfidence;
  source: SourceEvidence;
  review: string;
}

export interface ParsedBill {
  adapterId: string;
  layoutLabel: string;
  mode?: MeteringMode;
  month?: ExtractedField<string>;
  importedKwh?: ExtractedField<number>;
  exportedKwh?: ExtractedField<number>;
  openingCredit?: ExtractedField<number>;
  closingCredit?: ExtractedField<number>;
  creditUnit?: ExtractedField<"kWh" | "INR">;
  warnings: string[];
}

export interface ConfirmedPdfFieldEvidence {
  month: string;
  field: "month" | "importedKwh" | "exportedKwh" | "openingCredit" | "closingCredit" | "creditUnit";
  parserId: string;
  sourcePage: number;
  sourceText: string;
  extractedValue: string | number | null;
  correctedValue: string | number | null;
  correctionStatus: "unchanged" | "corrected" | "manually-entered";
  validity?: "active" | "invalidated";
}

export interface ExtractedPage {
  page: number;
  text: string;
}

export interface BillParserAdapter {
  readonly id: string;
  readonly label: string;
  canParse(pages: ExtractedPage[]): boolean;
  parse(pages: ExtractedPage[]): ParsedBill;
}

const field = <T extends string | number>(value: T, parserId: string, page: number, text: string, review: string, confidence: ImportConfidence = "high"): ExtractedField<T> => ({
  value, parserId, confidence, source: { page, text }, review,
});

const monthNames: Record<string, string> = {
  jan: "01", january: "01", feb: "02", february: "02", mar: "03", march: "03",
  apr: "04", april: "04", may: "05", jun: "06", june: "06", jul: "07", july: "07",
  aug: "08", august: "08", sep: "09", september: "09", oct: "10", october: "10",
  nov: "11", november: "11", dec: "12", december: "12",
};

const monthValue = (raw: string) => {
  const numeric = raw.match(/(20\d{2})[-/]([01]?\d)/);
  if (numeric && Number(numeric[2]) >= 1 && Number(numeric[2]) <= 12) return `${numeric[1]}-${numeric[2].padStart(2, "0")}`;
  const named = raw.match(/([A-Za-z]+)\s+(20\d{2})/);
  if (!named || !monthNames[named[1].toLowerCase()]) return null;
  return `${named[2]}-${monthNames[named[1].toLowerCase()]}`;
};

const numberValue = (raw: string) => Number(raw.replace(/,/g, ""));
const MAX_PDF_BYTES = 10_000_000;
const MAX_PDF_PAGES = 24;
const MAX_PAGE_TEXT = 100_000;
const MAX_TOTAL_TEXT = 1_000_000;
const lines = (pages: ExtractedPage[]) => pages.flatMap(page => page.text.split(/\r?\n/).map(text => ({ page: page.page, text: text.trim() })).filter(x => x.text));
const parseCommon = (pages: ExtractedPage[], patterns: { month: RegExp; imported: RegExp; exported: RegExp; opening?: RegExp; closing?: RegExp; unit?: RegExp }, adapterId: string, layoutLabel: string, mode?: MeteringMode): ParsedBill => {
  const result: ParsedBill = { adapterId, layoutLabel, mode, warnings: [] };
  const pick = (pattern: RegExp, label: string) => {
    const matches = lines(pages).map(line => ({ ...line, match: line.text.match(pattern) })).filter(x => x.match);
    if (matches.length > 1) {
      result.warnings.push(`Ambiguous ${label}: found ${matches.length} explicit candidates. No value was selected; review and enter it manually.`);
      return undefined;
    }
    return matches[0];
  };
  const month = pick(patterns.month, "billing month");
  const imported = pick(patterns.imported, "imported energy");
  const exported = pick(patterns.exported, "exported energy");
  const opening = patterns.opening && pick(patterns.opening, "opening credit");
  const closing = patterns.closing && pick(patterns.closing, "closing credit");
  const unit = patterns.unit && pick(patterns.unit, "credit unit");
  if (month?.match) { const value = monthValue(month.match[1]); if (value) result.month = field(value, adapterId, month.page, month.text, "Confirm the billing month matches the bill."); }
  if (imported?.match) result.importedKwh = field(numberValue(imported.match[1]), adapterId, imported.page, imported.text, "Confirm this is imported energy, not a charge or meter reading.");
  if (exported?.match) result.exportedKwh = field(numberValue(exported.match[1]), adapterId, exported.page, exported.text, "Confirm this is exported energy, not a rupee credit.");
  if (opening?.match) result.openingCredit = field(numberValue(opening.match[1]), adapterId, opening.page, opening.text, "Confirm the unit and that this is the opening carried balance.");
  if (closing?.match) result.closingCredit = field(numberValue(closing.match[1]), adapterId, closing.page, closing.text, "Confirm the unit and that this is the closing carried balance.");
  if (unit?.match) { const value = /inr|₹|rupee/i.test(unit.match[1]) ? "INR" : "kWh"; result.creditUnit = field(value, adapterId, unit.page, unit.text, "Confirm the bill's credit unit; it is not converted automatically."); }
  if (!result.month || !result.importedKwh || !result.exportedKwh) result.warnings.push("Required month, imported kWh and exported kWh fields were not all found. Review or enter missing values manually.");
  if (!result.closingCredit) result.warnings.push("No explicit closing credit was found; it remains unknown until you enter it.");
  return result;
};

const genericAdapter: BillParserAdapter = {
  id: "synthetic-generic-solar",
  label: "Synthetic generic solar bill",
  canParse: pages => pages.some(page => /CreditTrail Synthetic Solar Bill/i.test(page.text)),
  parse: pages => parseCommon(pages, {
    month: /Billing Month\s*:\s*([^|]+)/i, imported: /Imported(?: from grid)?\s*:\s*([\d,.]+)\s*kWh/i,
    exported: /Exported(?: to grid)?\s*:\s*([\d,.]+)\s*kWh/i, opening: /Opening Credit\s*:\s*([\d,.]+)\s*(kWh|INR|₹)?/i,
    closing: /Closing Credit\s*:\s*([\d,.]+)\s*(kWh|INR|₹)?/i, unit: /Credit Unit\s*:\s*(kWh|INR|₹)/i,
  }, "synthetic-generic-solar", "Synthetic generic solar bill"),
};

const meteringAdapter: BillParserAdapter = {
  id: "synthetic-net-metering",
  label: "Synthetic utility net-metering bill",
  canParse: pages => pages.some(page => /Synthetic Net Metering Statement/i.test(page.text)),
  parse: pages => parseCommon(pages, {
    month: /Billing Period\s*:\s*([^|]+)/i, imported: /Energy Imported\s*:\s*([\d,.]+)\s*kWh/i,
    exported: /Energy Exported\s*:\s*([\d,.]+)\s*kWh/i, opening: /Opening Energy Credit\s*:\s*([\d,.]+)\s*kWh/i,
    closing: /Closing Energy Credit\s*:\s*([\d,.]+)\s*kWh/i, unit: /Credit Unit\s*:\s*(kWh)/i,
  }, "synthetic-net-metering", "Synthetic utility net-metering bill", "net-metering"),
};

const billingAdapter: BillParserAdapter = {
  id: "synthetic-net-billing",
  label: "Synthetic utility net-billing bill",
  canParse: pages => pages.some(page => /Synthetic Net Billing Statement/i.test(page.text)),
  parse: pages => parseCommon(pages, {
    month: /Bill Month\s*:\s*([^|]+)/i, imported: /Grid Import Energy\s*:\s*([\d,.]+)\s*kWh/i,
    exported: /Solar Export Energy\s*:\s*([\d,.]+)\s*kWh/i, opening: /Opening Monetary Credit\s*:\s*(?:INR|₹)?\s*([\d,.]+)/i,
    closing: /Closing Monetary Credit\s*:\s*(?:INR|₹)?\s*([\d,.]+)/i, unit: /Credit Unit\s*:\s*(INR|₹)/i,
  }, "synthetic-net-billing", "Synthetic utility net-billing bill", "net-billing"),
};

export const BILL_PARSER_ADAPTERS: readonly BillParserAdapter[] = [genericAdapter, meteringAdapter, billingAdapter];

export function parseExtractedPages(pages: ExtractedPage[]): ParsedBill {
  if (!pages.length || pages.every(page => !page.text.trim())) return { adapterId: "none", layoutLabel: "No selectable text", warnings: ["This PDF has no selectable text. Scanned/image PDFs are not supported because OCR is intentionally not used in this milestone."] };
  const adapter = BILL_PARSER_ADAPTERS.find(candidate => candidate.canParse(pages));
  if (!adapter) return { adapterId: "none", layoutLabel: "Unsupported layout", warnings: ["This selectable-text PDF does not match one of the supported synthetic layouts. No values were inferred."] };
  const parsed = adapter.parse(pages);
  if (pages.length > 1) parsed.warnings.push("Only explicitly labeled values were considered; inspect every source page before confirming.");
  return parsed;
}

export async function extractPdfText(file: File): Promise<ExtractedPage[]> {
  if (file.size > MAX_PDF_BYTES) throw new Error("PDF must be smaller than 10 MB.");
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) throw new Error("Choose a PDF file.");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url).toString();
  const data = new Uint8Array(await file.arrayBuffer());
  const document = await pdfjs.getDocument({ data, isEvalSupported: false, onPassword: () => { throw new Error("PDF is password-protected or encrypted."); } } as Parameters<typeof pdfjs.getDocument>[0]).promise;
  if (document.numPages > MAX_PDF_PAGES) throw new Error("PDF has too many pages; use a PDF with 24 pages or fewer.");
  const pages: ExtractedPage[] = [];
  let totalText = 0;
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const rows = new Map<number, Array<{ x: number; text: string }>>();
    for (const item of content.items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const x = item.transform?.[4] ?? 0;
      const y = Math.round((item.transform?.[5] ?? 0) / 2) * 2;
      const row = rows.get(y) ?? [];
      row.push({ x, text: item.str });
      rows.set(y, row);
    }
    const text = [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, row]) => row.sort((a, b) => a.x - b.x).map(item => item.text).join(" ")).join("\n");
    if (text.length > MAX_PAGE_TEXT) throw new Error(`PDF page ${pageNumber} contains too much text.`);
    totalText += text.length;
    if (totalText > MAX_TOTAL_TEXT) throw new Error("PDF contains too much selectable text.");
    pages.push({ page: pageNumber, text });
  }
  return pages;
}
