/**
 * Pure, auditable reconciliation engine. This is NOT a complete legal/tariff bill audit.
 * References: WBERC Regulation 81/WBERC (31 July 2025), sections 14 and 16,
 * plus Annexures 2 and 3, https://wberc.gov.in/sites/default/files/Regulation%2081_0.pdf
 * Assumes ordinary monthly billing with no ToD, slabs, taxes, minimum or fixed charges.
 */
export type MeteringMode = "net-metering" | "net-billing" | "gross-metering";
export type FindingStatus = "matches" | "difference" | "not-reported";

export interface BillingPeriod {
  month: string; // YYYY-MM
  importedKwh: number;
  exportedKwh: number;
  adjustment?: number;
  reportedOpeningCredit?: number | null;
  reportedClosingCredit: number | null;
}

export interface AuditInput {
  mode: MeteringMode;
  initialCredit: number;
  retailRate?: number;
  feedInRate?: number;
  tariffsConfirmed?: boolean;
  timeOfDay: boolean;
  settlementProfile?: "wb-2025-monthly-demo" | "unverified-arithmetic";
  periods: BillingPeriod[];
}

export interface AuditRow {
  month: string;
  importedKwh: number;
  exportedKwh: number;
  adjustment: number;
  openingCredit: number;
  reportedOpeningCredit: number | null;
  closingCredit: number;
  energyCharge: number;
  reportedClosingCredit: number | null;
  difference: number | null;
  status: FindingStatus;
  creditUnit: "kWh" | "INR";
  notes: string[];
  formula: string;
  formulaInputs: { openingCredit: number; importedKwh: number; exportedKwh: number; adjustment: number; retailRate?: number; feedInRate?: number };
}

export interface AuditResult {
  kind: "supported" | "unsupported";
  mode: MeteringMode;
  rows: AuditRow[];
  issues: string[];
  sources: { label: string; url: string; section: string }[];
}


/** Rebuilds a continuity warning from persisted inputs and deterministic rows. */
export function getContinuityWarning(input: AuditInput, result: AuditResult): string | null {
  for (let index = 1; index < input.periods.length; index += 1) {
    const reportedOpening = input.periods[index].reportedOpeningCredit;
    const priorReportedClosing = input.periods[index - 1].reportedClosingCredit;
    if (reportedOpening === null || reportedOpening === undefined || priorReportedClosing === null) continue;
    const tolerance = input.mode === "net-metering" ? 0.001 : 0.01;
    if (Math.abs(reportedOpening - priorReportedClosing) > tolerance) return `Unresolved continuity discrepancy: bill-reported opening credit ${reportedOpening} differs from preceding calculated carry ${priorReportedClosing}. Both values are preserved; investigate the source bill and billing continuity.`;
  }
  for (let index = 0; index < result.rows.length; index += 1) {
    const reportedOpening = input.periods[index]?.reportedOpeningCredit;
    if (reportedOpening === null || reportedOpening === undefined) continue;
    const calculatedOpening = index === 0 ? input.initialCredit : result.rows[index - 1]?.closingCredit;
    if (calculatedOpening === undefined) continue;
    const tolerance = input.mode === "net-metering" ? 0.001 : 0.01;
    if (Math.abs(reportedOpening - calculatedOpening) <= tolerance) continue;
    const prior = index === 0 ? "initial calculated opening" : "preceding calculated carry";
    return `Unresolved continuity discrepancy: bill-reported opening credit ${reportedOpening} differs from ${prior} ${calculatedOpening}. Both values are preserved; investigate the source bill and billing continuity.`;
  }
  return null;
}

export const WBERC_SOURCE = "https://wberc.gov.in/sites/default/files/Regulation%2081_0.pdf";
export const SOURCES = [
  { label: "WBERC Regulation 81/WBERC (2025)", url: WBERC_SOURCE, section: "14: net metering, 16: net billing, annexures 2–3" },
];

const round3 = (value: number) => Math.round((value + Number.EPSILON) * 1000) / 1000;
const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const isValid = (n: number) => Number.isFinite(n) && n >= 0;
const parseMonth = (month: string) => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return null;
  const [year, m] = month.split("-").map(Number);
  return year * 12 + m - 1;
};
const formatMonth = (value: number) => {
  const year = Math.floor(value / 12);
  const month = (value % 12) + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
};

export function reconcile(input: AuditInput): AuditResult {
  const issues: string[] = [];
  const unsupported = (reason: string): AuditResult => ({
    kind: "unsupported", mode: input.mode, rows: [], issues: [reason], sources: SOURCES,
  });
  if (input.mode === "gross-metering") return unsupported("Gross metering requires a separate generated-energy settlement model and is not supported yet.");
  if (input.timeOfDay) return unsupported("Time-of-Day or multi-block tariffs need block-specific allocation; no verdict is generated.");
  if (!Array.isArray(input.periods) || input.periods.length < 1 || input.periods.length > 24) {
    return unsupported("Please enter between 1 and 24 monthly billing periods.");
  }
  if (!isValid(input.initialCredit)) return unsupported("Opening credit must be a non-negative finite number.");
  if (input.mode === "net-billing" && (!isValid(input.retailRate ?? NaN) || !isValid(input.feedInRate ?? NaN) || (input.retailRate ?? 0) <= 0 || (input.feedInRate ?? 0) <= 0)) {
    return unsupported("Net billing requires explicitly supplied positive retail and feed-in tariffs. Never assume tariffs.");
  }
  if (input.mode === "net-billing" && input.tariffsConfirmed === false) {
    return unsupported("Net billing requires explicit confirmation that both supplied tariffs match the current bill or agreement.");
  }
  for (const [index, p] of input.periods.entries()) {
    const ordinal = parseMonth(p.month);
    if (ordinal === null) return unsupported(`Invalid month in row ${index + 1}. Use YYYY-MM.`);
    if (!isValid(p.importedKwh) || !isValid(p.exportedKwh) || !isValid(p.adjustment ?? 0)) return unsupported(`Invalid imported/exported units or adjustment in ${p.month}.`);
    if (p.reportedClosingCredit !== null && !isValid(p.reportedClosingCredit)) return unsupported(`Invalid reported credit in ${p.month}.`);
    if (index > 0 && ordinal !== (parseMonth(input.periods[index - 1].month) ?? 0) + 1) {
      return unsupported(`Months must be consecutive and in order. Expected ${formatMonth((parseMonth(input.periods[index - 1].month) ?? 0) + 1)}.`);
    }
  }
  let carry = input.initialCredit;
  const rows: AuditRow[] = [];
  for (const period of input.periods) {
    const notes: string[] = [];
    const adjustment = period.adjustment ?? 0;
    // WBERC regulations reset net-metering export credits (kWh) and net-billing
    // monetary credits at the beginning of the financial year (April).
    if (input.settlementProfile === "wb-2025-monthly-demo" && period.month.endsWith("-04")) {
      if (carry > 0) notes.push("April financial-year reset applied to previous accumulated credit (sections 14(5), 16(4)).");
      carry = 0;
    }
    const openingCredit = carry;
    let closingCredit: number;
    let energyCharge: number;
    if (input.mode === "net-metering") {
      const net = round3(period.importedKwh - period.exportedKwh - openingCredit - adjustment);
      energyCharge = Math.max(0, net); // kWh energy subject to applicable tariff, not rupees
      closingCredit = round3(Math.max(0, -net));
      notes.push("Energy charge shown in kWh only; monetary bill requires a verified tariff and other charges.");
    } else {
      // Two-tariff illustrative monetary calculation in INR; only variable energy value.
      const importedValue = round2(period.importedKwh * (input.retailRate as number));
      const exportedValue = round2(period.exportedKwh * (input.feedInRate as number));
      const net = round2(importedValue - exportedValue - openingCredit - adjustment);
      energyCharge = round2(Math.max(0, net));
      closingCredit = round2(Math.max(0, -net));
      notes.push("Variable energy value only; fixed charges, taxes, time blocks and special tariffs are excluded.");
    }
    const reported = period.reportedClosingCredit;
    const difference = reported === null ? null : input.mode === "net-metering" ? round3(reported - closingCredit) : round2(reported - closingCredit);
    const tolerance = input.mode === "net-metering" ? 0.001 : 0.01;
    const status: FindingStatus = reported === null ? "not-reported" : Math.abs(difference as number) <= tolerance ? "matches" : "difference";
    rows.push({
      month: period.month, importedKwh: period.importedKwh, exportedKwh: period.exportedKwh,
      adjustment,
      openingCredit, closingCredit, energyCharge,
      reportedOpeningCredit: period.reportedOpeningCredit ?? null,
      reportedClosingCredit: reported, difference, status,
      creditUnit: input.mode === "net-metering" ? "kWh" : "INR", notes,
      formula: input.mode === "net-metering"
        ? `max(0, ${openingCredit} + ${period.exportedKwh} - ${period.importedKwh} + ${adjustment})`
        : `max(0, ${openingCredit} + (${period.exportedKwh} × ${input.feedInRate}) - (${period.importedKwh} × ${input.retailRate}) + ${adjustment})`,
      formulaInputs: { openingCredit, importedKwh: period.importedKwh, exportedKwh: period.exportedKwh, adjustment, ...(input.mode === "net-billing" ? { retailRate: input.retailRate, feedInRate: input.feedInRate } : {}) },
    });
    carry = closingCredit;
  }
  if (input.settlementProfile !== "wb-2025-monthly-demo") {
    issues.push("Illustrative arithmetic only: no state, utility or annual settlement rules have been verified. No regulatory conclusion is possible.");
    if (input.periods.some(p => p.month.endsWith("-04"))) issues.push("An annual settlement boundary may occur; this preview DOES NOT model resets or end-of-year compensation.");
  }
  issues.push("This checks a simplified portion of credit accounting, not the full amount payable.");
  issues.push("Confirm the consumer agreement, tariff, billing dates and utility-specific orders before alleging an error.");
  if (rows.some(r => r.status === "difference")) issues.push("A difference indicates a question for investigation, not proof of overbilling.");
  return { kind: "supported", mode: input.mode, rows, issues,
    sources: input.settlementProfile === "wb-2025-monthly-demo" ? SOURCES
      : [{ label: "National consumer rules: state commissions define billing arrangements", url: "https://upload.indiacode.nic.in/showfile?actid=AC_CEN_19_22_00001_200336_1517807317930&filename=electricity_%28rights%20of%20consumers%29_%28amendment%29_rules_2021.pdf&type=rule", section: "National framework; NOT an approved state-specific arithmetic formula" }],
  };
}

export const SAMPLE_NET_METERING: AuditInput = {
  mode: "net-metering", initialCredit: 0, timeOfDay: false, settlementProfile: "wb-2025-monthly-demo", periods: [
    { month: "2026-01", importedKwh: 200, exportedKwh: 320, reportedClosingCredit: 120 },
    { month: "2026-02", importedKwh: 260, exportedKwh: 180, reportedClosingCredit: 30 },
    { month: "2026-03", importedKwh: 240, exportedKwh: 300, reportedClosingCredit: 100 },
    { month: "2026-04", importedKwh: 230, exportedKwh: 250, reportedClosingCredit: 20 },
  ],
};

export const SAMPLE_NET_BILLING: AuditInput = {
  mode: "net-billing", initialCredit: 0, timeOfDay: false, settlementProfile: "wb-2025-monthly-demo",
  retailRate: 6, feedInRate: 3,
  periods: [
    { month: "2026-08", importedKwh: 120, exportedKwh: 300, reportedClosingCredit: 180 },
    { month: "2026-09", importedKwh: 110, exportedKwh: 200, reportedClosingCredit: 120 },
  ],
};

/** Fictional all-India preview; deliberately has no West Bengal settlement reset. */
export const SAMPLE_INDIA_NET_METERING: AuditInput = {
  mode: "net-metering", initialCredit: 0, timeOfDay: false, settlementProfile: "unverified-arithmetic",
  periods: [
    { month: "2026-01", importedKwh: 180, exportedKwh: 240, reportedClosingCredit: null },
    { month: "2026-02", importedKwh: 200, exportedKwh: 160, reportedClosingCredit: null },
    { month: "2026-03", importedKwh: 190, exportedKwh: 230, reportedClosingCredit: null },
  ],
};
