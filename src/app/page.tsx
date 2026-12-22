"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Sun, ShieldCheck, ArrowUpRight, FileDown, Plus, Trash2, CheckCircle2,
  AlertTriangle, HelpCircle, ArrowRight, RotateCcw, Zap, BookOpen, LockKeyhole,
  ShieldAlert, CalendarClock, TrendingUp, Info, Download, MapPin, UploadCloud, Database, XCircle,
} from "lucide-react";
import {
  reconcile, SAMPLE_NET_BILLING, SAMPLE_NET_METERING, SAMPLE_INDIA_NET_METERING,
  type AuditInput, type BillingPeriod, getContinuityWarning,
} from "@/lib/reconcile";
import { REGIONS, getRegion, getSuggestedDiscoms, getPolicy, getSource } from "@/lib/registry";
import { WORKSPACE_KEY, parseWorkspace, type Workspace } from "@/lib/workspace";
import { makeClarificationDraft } from "@/lib/clarification";
import { extractPdfText, parseExtractedPages, type ConfirmedPdfFieldEvidence, type ExtractedField, type ParsedBill } from "@/lib/pdf-import";
import { makeTextPdf } from "@/lib/report-pdf";

const count = (n: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(n);
const formatMonth = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return month;
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
};
const nextMonth = (str: string) => {
  const [y, m] = str.split("-").map(Number);
  if (!y || !m) return "2026-12";
  return `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}`;
};
const redactEvidence = (evidence: ConfirmedPdfFieldEvidence[], redact: boolean) => evidence.map(e => redact ? {...e, sourceText:"[redacted]"} : {...e});

export default function Home() {
  const [audit, setAudit] = useState<AuditInput>(SAMPLE_NET_METERING);
  const [regionId, setRegionId] = useState("west-bengal");
  const [provider, setProvider] = useState("WBSEDCL");
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [notice, setNotice] = useState("");
  const hydrated = useRef(false);
  const [hydrationComplete, setHydrationComplete] = useState(false);
  const uploadRef = useRef<HTMLInputElement>(null);
  const pdfUploadRef = useRef<HTMLInputElement>(null);
  const [pdfDraft, setPdfDraft] = useState<ParsedBill | null>(null);
  const [pdfValues, setPdfValues] = useState({ month: "", importedKwh: "", exportedKwh: "", openingCredit: "", closingCredit: "" });
  const [pdfMode, setPdfMode] = useState<AuditInput["mode"] | "">("");
  const [pdfUnit, setPdfUnit] = useState<"kWh" | "INR" | "">("");
  const [pdfEvidence, setPdfEvidence] = useState<ConfirmedPdfFieldEvidence[]>([]);
  const [pdfReplacePending, setPdfReplacePending] = useState(false);
  const [tariffsConfirmed, setTariffsConfirmed] = useState(false);
  const [pdfNotice, setPdfNotice] = useState("");
  const [modeSwitchPending, setModeSwitchPending] = useState<AuditInput["mode"] | null>(null);
  const [locationChangePending, setLocationChangePending] = useState<string | null>(null);
  const [redactSourceText, setRedactSourceText] = useState(true);
  const profile = getPolicy(regionId);
  const region = getRegion(regionId);
  const suggestions = getSuggestedDiscoms(regionId);
  const isRegionalDemo = profile.status === "reviewed-illustration";
  const result = useMemo(() => reconcile({...audit,tariffsConfirmed,settlementProfile:isRegionalDemo?"wb-2025-monthly-demo":"unverified-arithmetic"}), [audit,isRegionalDemo,tariffsConfirmed]);
  const [continuityWarning, setContinuityWarning] = useState(() => {
    if (typeof window === "undefined") return "";
    try { return JSON.parse(window.localStorage.getItem(WORKSPACE_KEY) ?? "{}").continuityWarning ?? ""; } catch { return ""; }
  });
  useEffect(() => { if (selectedMonth >= result.rows.length) setSelectedMonth(0); }, [result.rows.length, selectedMonth]);
  useEffect(() => {
    const raw = window.localStorage.getItem(WORKSPACE_KEY);
    if (raw) {
      const parsed = parseWorkspace(raw);
      try { const stored = JSON.parse(raw) as { continuityWarning?: string }; if (stored.continuityWarning) setContinuityWarning(stored.continuityWarning); } catch { /* validation below handles malformed JSON */ }
      if (parsed) {
        setRegionId(parsed.regionId); setProvider(parsed.provider); setAudit(parsed.audit); setPdfEvidence(parsed.pdfEvidence ?? []); setPdfNotice("");
        setContinuityWarning(parsed.continuityWarning ?? getContinuityWarning(parsed.audit, reconcile({...parsed.audit, settlementProfile: parsed.regionId === "west-bengal" ? "wb-2025-monthly-demo" : "unverified-arithmetic"})) ?? "");
      }
    }
    hydrated.current = true; setHydrationComplete(true);
  }, []);
  useEffect(() => {
    if (!hydrationComplete) return;
    try { window.localStorage.setItem(WORKSPACE_KEY,JSON.stringify({version:2,regionId,provider,audit,pdfEvidence: pdfEvidence.length ? pdfEvidence : undefined,continuityWarning: continuityWarning || undefined} satisfies Workspace)); }
    catch { setNotice("Your browser did not allow local save. You can still export JSON."); }
  }, [audit,regionId,provider,pdfEvidence,continuityWarning,hydrationComplete]);
  const pickRegion = (id: string) => {
    if (id === regionId) return;
    if (audit.periods.length > 0 || pdfEvidence.length) { setLocationChangePending(id); setNotice("This workspace has history or source evidence. Confirm the location change to clear it before using another region."); return; }
    applyLocationChange(id);
  };
  const applyLocationChange = (id: string) => {
    setLocationChangePending(null); setRegionId(id); setPdfNotice(""); setTariffsConfirmed(false); setPdfEvidence([]);
    setProvider(getSuggestedDiscoms(id)[0] ?? "Other / not listed");
    setAudit(id === "west-bengal" ? SAMPLE_NET_METERING : SAMPLE_INDIA_NET_METERING);
    setNotice("Location changed. The previous workspace was cleared; confirm any new tariffs from the current bill or agreement.");
  };
  const changeProvider = (nextProvider: string) => {
    if (nextProvider !== provider && (audit.periods.length > 0 || pdfEvidence.length)) setNotice("Provider changed. Existing figures remain manual and source evidence is no longer attributed to the previous provider.");
    setTariffsConfirmed(false); setPdfEvidence(before => before.map(e => ({...e, validity:"invalidated"}))); setProvider(nextProvider);
  };
  const loadJson = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 500_000) { setNotice("JSON must be smaller than 500 KB.");return; }
    const parsed = parseWorkspace(await file.text());
    if (!parsed) { setNotice("Unable to import: invalid CreditTrail v2 workspace JSON."); return; }
    setAudit(parsed.audit); setRegionId(parsed.regionId); setProvider(parsed.provider); setPdfEvidence(parsed.pdfEvidence ?? []); setTariffsConfirmed(false);
    setContinuityWarning(parsed.continuityWarning ?? getContinuityWarning(parsed.audit, reconcile({...parsed.audit, settlementProfile: parsed.regionId === "west-bengal" ? "wb-2025-monthly-demo" : "unverified-arithmetic"})) ?? "");
    setNotice("Imported your locally selected workspace. Verify every figure before relying on it.");
  };
  const clearLocal = () => {
    window.localStorage.removeItem(WORKSPACE_KEY);
    setRegionId("west-bengal");setProvider("WBSEDCL");setAudit(SAMPLE_NET_METERING);setPdfEvidence([]);
    setSelectedMonth(0); setPdfDraft(null); setPdfValues({month:"",importedKwh:"",exportedKwh:"",openingCredit:"",closingCredit:""}); setPdfMode(""); setPdfUnit(""); setPdfReplacePending(false); setTariffsConfirmed(false); setModeSwitchPending(null); setPdfNotice(""); setContinuityWarning("");
    setNotice("Cleared the old local workspace and loaded fictional sample data.");
  };
  const resetDemo = () => {
    setAudit(isRegionalDemo ? SAMPLE_NET_METERING : SAMPLE_INDIA_NET_METERING);
    setPdfEvidence([]); setSelectedMonth(0); setPdfDraft(null); setPdfValues({month:"",importedKwh:"",exportedKwh:"",openingCredit:"",closingCredit:""}); setPdfMode(""); setPdfUnit(""); setPdfReplacePending(false); setTariffsConfirmed(false); setModeSwitchPending(null); setPdfNotice(""); setContinuityWarning("");
    setNotice("Demo reset. Imported evidence and review state were cleared.");
  };
  const mismatches = result.rows.filter(r => r.status === "difference").length;
  const matches = result.rows.filter(r => r.status === "matches").length;
  const unreported = result.rows.filter(r => r.status === "not-reported").length;
  const unit = audit.mode === "net-billing" ? "₹" : "kWh";

  const change = (index: number, field: keyof BillingPeriod, raw: string) => {
    const month = audit.periods[index]?.month;
    if (month) setPdfEvidence(before => before.map(e => e.month === month ? {...e, validity:"invalidated"} : e));
    setAudit(before => ({ ...before, periods: before.periods.map((r, i) => i !== index ? r : ({...r,
      [field]: field === "month" ? raw : field === "reportedClosingCredit" && raw === "" ? null : raw === "" ? NaN : Number(raw),
    }))}));
  };
  const requestModeSwitch = (nextMode: AuditInput["mode"]) => {
    if (nextMode === audit.mode) return;
    if (audit.periods.length > 0 && modeSwitchPending !== nextMode) { setModeSwitchPending(nextMode); setNotice("This workspace contains history in a different credit unit. Choose the mode again to confirm a safe reset, or keep the current mode."); return; }
    setModeSwitchPending(null); setPdfEvidence(before => before.map(e => ({...e, validity:"invalidated"}))); setTariffsConfirmed(false);
    setAudit(before => ({...before, mode:nextMode, retailRate:undefined, feedInRate:undefined, initialCredit:0, periods:[{month:before.periods[0]?.month ?? "2026-01", importedKwh:0, exportedKwh:0, reportedOpeningCredit:null, reportedClosingCredit:null}], settlementProfile:isRegionalDemo?"wb-2025-monthly-demo":"unverified-arithmetic"}));
    setNotice("Safe reset complete. Previous periods were removed from this workspace; export the workspace first if you need to preserve them.");
  };
  const exportReport = () => {
    const payload = {
      name: "CreditTrail India — Provisional Energy Credit Reconciliation",
      createdAt: new Date().toISOString(),
      disclaimer: "Illustrative partial calculation. No official DISCOM certification, overbilling conclusion, refund entitlement, or legal opinion.",
      region: {regionId, name:region?.name,provider,coverage:profile.status,policyProfile:profile.id},
      input: audit, result, pdfEvidence: redactEvidence(pdfEvidence.filter(e => e.validity !== "invalidated"), redactSourceText), invalidatedPdfEvidence: redactEvidence(pdfEvidence.filter(e => e.validity === "invalidated"), redactSourceText),
    };
    const file = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a"); a.href = url; a.download = "credittrail-audit-report.json"; a.click();
    URL.revokeObjectURL(url);
  };
  const exportEvidenceReport = () => {
    const reportEvidence = redactEvidence(pdfEvidence.filter(e => e.validity !== "invalidated"), redactSourceText);
    const lines = [
      "CreditTrail India — Provisional Energy Credit Evidence Report",
      "",
      "LIMITATION: Illustrative arithmetic only. This is not a utility-certified audit, tariff verification, overbilling finding, refund claim, or legal opinion.",
      `Region: ${region?.name ?? regionId} | Provider: ${provider} | Metering mode: ${audit.mode} | Credit unit: ${unit}`,
      `Regulatory coverage: ${profile.status}; local rules and tariffs require independent verification.`,
      "",
      "MONTH-BY-MONTH CALCULATION",
      ...result.rows.map(row => `${row.month}: opening ${row.openingCredit} ${unit}; imported ${row.importedKwh} kWh; exported ${row.exportedKwh} kWh; adjustment ${row.adjustment} ${unit}; calculated closing ${row.closingCredit} ${unit}; reported ${row.reportedClosingCredit ?? "not reported"}; status ${row.status}; ${row.notes.join(" ")}`),
      "",
      "ASSUMPTIONS AND MISSING INFORMATION",
      "Only explicitly entered or confirmed fields are included. Fixed charges, taxes, billing-cycle differences, settlement rules, tariff validity and unsupported regulatory details are not verified.",
      "",
      "SOURCE EVIDENCE AND USER CORRECTIONS",
      ...(reportEvidence.length ? reportEvidence.map(e => `${e.month} ${e.field}: page ${e.sourcePage}; parser ${e.parserId}; ${e.correctionStatus}; ${e.validity ?? "active"}; value ${String(e.correctedValue)}; source text: ${e.sourceText}`) : ["No PDF source evidence." ]),
    ];
    const blob = new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "credittrail-evidence-report.txt"; a.click(); URL.revokeObjectURL(url);
  };
  const exportPdfReport = () => {
    const reportEvidence = redactEvidence(pdfEvidence.filter(e => e.validity !== "invalidated"), redactSourceText);
    const lines = ["CreditTrail India - Provisional Energy Credit Evidence Report", "NOT CERTIFIED / NOT A LEGAL OR REFUND CONCLUSION", `Region: ${region?.name ?? regionId} | Provider: ${provider}`, `Mode: ${audit.mode} | Unit: ${unit}`, `Regulatory coverage: ${profile.status}`, "", "PERIOD-BY-PERIOD CALCULATION", ...result.rows.map(row => `${row.month}: calculated opening ${row.openingCredit} ${unit}; bill opening ${row.reportedOpeningCredit ?? "not reported"}; imported ${row.importedKwh} kWh; exported ${row.exportedKwh} kWh; adjustment ${row.adjustment} ${unit}; calculated closing ${row.closingCredit} ${unit}; reported closing ${row.reportedClosingCredit ?? "not reported"}; ${row.status}; formula ${row.formula}`), "", "ASSUMPTIONS / MISSING INPUTS", "Simplified arithmetic only. Fixed charges, taxes, tariff validity, billing dates and local settlement rules require independent review.", "", "SOURCE EVIDENCE", ...(reportEvidence.length ? reportEvidence.map(e => `${e.month} ${e.field}: page ${e.sourcePage}; parser ${e.parserId}; ${e.correctionStatus}; ${e.validity ?? "active"}; value ${String(e.correctedValue)}; source ${e.sourceText}`) : ["No PDF source evidence."] )];
    const blob = new Blob([makeTextPdf(lines).buffer as ArrayBuffer], {type:"application/pdf"}); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "credittrail-evidence-report.pdf"; a.click(); URL.revokeObjectURL(url);
  };

  const exportClarification = () => {
    const txt=makeClarificationDraft(result,provider,region?.name??"India");
    const blob=new Blob([txt],{type:"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="credittrail-neutral-questions.txt";a.click();URL.revokeObjectURL(url);
  };
  const exportWorkspace = () => {
    const payload: Workspace = {version:2,regionId,provider,audit,pdfEvidence: pdfEvidence.length ? pdfEvidence : undefined,continuityWarning: continuityWarning || undefined};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="credittrail-workspace.json";a.click();URL.revokeObjectURL(url);
  };
  const beginPdfImport = async (file: File | undefined) => {
    if (!file) return;
    setPdfDraft(null); setPdfReplacePending(false); setPdfNotice("Reading selectable PDF text locally…");
    try {
      const parsed = parseExtractedPages(await extractPdfText(file));
      setPdfDraft(parsed);
      setPdfMode(parsed.mode ?? ""); setPdfUnit(parsed.creditUnit?.value ?? "");
      setPdfValues({ month: parsed.month?.value ?? "", importedKwh: String(parsed.importedKwh?.value ?? ""), exportedKwh: String(parsed.exportedKwh?.value ?? ""), openingCredit: String(parsed.openingCredit?.value ?? ""), closingCredit: String(parsed.closingCredit?.value ?? "") });
      setPdfNotice(parsed.adapterId === "none" ? "No supported bill layout was recognized." : "Review every extracted value, then confirm it before reconciliation.");
    } catch (error) {
      setPdfDraft({ adapterId: "error", layoutLabel: "PDF could not be read", warnings: [error instanceof Error && /password|encrypt/i.test(error.message) ? "This PDF is password-protected or encrypted. Unlock it locally and try again; the app does not request or store passwords." : error instanceof Error ? error.message : "The PDF could not be read safely." ] });
      setPdfNotice("Import stopped safely; no bill values were changed.");
    }
  };
  const confirmPdfImport = () => {
    if (!pdfDraft || pdfDraft.adapterId === "none" || pdfDraft.adapterId === "error") return;
    const selectedMode = pdfMode || pdfDraft.mode;
    const selectedUnit = pdfUnit || pdfDraft.creditUnit?.value;
    if (!selectedMode || !selectedUnit || (selectedMode === "net-metering" && selectedUnit !== "kWh") || (selectedMode === "net-billing" && selectedUnit !== "INR")) { setPdfNotice("Select and confirm a compatible metering mode and credit unit before continuing. Net metering uses kWh; net billing uses INR."); return; }
    if (audit.periods.length > 0 && selectedMode !== audit.mode) { setPdfNotice("This workspace already uses a different metering mode. Start a separate workspace; existing credits will not be reinterpreted."); return; }
    if (selectedMode === "net-billing" && (!Number.isFinite(audit.retailRate ?? NaN) || !Number.isFinite(audit.feedInRate ?? NaN) || (audit.retailRate ?? 0) <= 0 || (audit.feedInRate ?? 0) <= 0 || !tariffsConfirmed)) { setPdfNotice("Net billing requires independently confirmed positive retail and feed-in rates. Enter and confirm both rates before importing."); return; }
    const imported = Number(pdfValues.importedKwh), exported = Number(pdfValues.exportedKwh);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(pdfValues.month) || !Number.isFinite(imported) || !Number.isFinite(exported) || imported < 0 || exported < 0) { setPdfNotice("Confirm a valid month plus non-negative imported and exported kWh before continuing."); return; }
    const closing = pdfValues.closingCredit === "" ? null : Number(pdfValues.closingCredit);
    const opening = Number(pdfValues.openingCredit);
    if (pdfValues.openingCredit === "" || (closing !== null && (!Number.isFinite(closing) || closing < 0)) || !Number.isFinite(opening) || opening < 0) { setPdfNotice("Confirm a non-negative opening credit; leave closing credit blank only when it is absent from the bill."); return; }
    const importedPeriod = { month: pdfValues.month, importedKwh: imported, exportedKwh: exported, reportedOpeningCredit: opening, reportedClosingCredit: closing };
    if (!audit.periods.some(period => period.month === importedPeriod.month) && audit.periods.length > 0) {
      const previous = result.rows.filter(row => row.month < importedPeriod.month).sort((a, b) => a.month.localeCompare(b.month)).at(-1);
    }
    const duplicate = audit.periods.some(period => period.month === importedPeriod.month);
    if (duplicate && !pdfReplacePending) { setPdfReplacePending(true); setPdfNotice("This month already exists. Confirm again to replace that month, or correct the month to preserve existing history."); return; }
    const nextPeriods = duplicate ? audit.periods.map(period => period.month === importedPeriod.month ? importedPeriod : period) : [...audit.periods, importedPeriod].sort((a, b) => a.month.localeCompare(b.month));
    if (nextPeriods.length > 24) { setPdfNotice("The workspace supports at most 24 monthly periods."); return; }
    for (let index = 1; index < nextPeriods.length; index += 1) {
      const [previousYear, previousMonth] = nextPeriods[index - 1].month.split("-").map(Number);
      const [year, month] = nextPeriods[index].month.split("-").map(Number);
      if (year * 12 + month !== previousYear * 12 + previousMonth + 1) { setPdfNotice("Imported month is not consecutive with the existing history. Correct the month or use a separate workspace."); return; }
    }
    const mode = selectedMode;
    const evidenceFields: Array<[ConfirmedPdfFieldEvidence["field"], ExtractedField<string | number> | undefined, string | number | null]> = [
      ["month", pdfDraft.month, pdfValues.month], ["importedKwh", pdfDraft.importedKwh, imported], ["exportedKwh", pdfDraft.exportedKwh, exported], ["openingCredit", pdfDraft.openingCredit, opening], ["closingCredit", pdfDraft.closingCredit, closing], ["creditUnit", pdfDraft.creditUnit, selectedUnit],
    ];
    const importedEvidence: ConfirmedPdfFieldEvidence[] = evidenceFields.map(([fieldName, candidate, correctedValue]) => ({ month: importedPeriod.month, field: fieldName, parserId: candidate?.parserId ?? pdfDraft.adapterId, sourcePage: candidate?.source.page ?? 0, sourceText: candidate?.source.text ?? "Manual entry; no source value was found", extractedValue: candidate?.value ?? null, correctedValue, correctionStatus: candidate ? (candidate.value === correctedValue ? "unchanged" : "corrected") : "manually-entered", validity:"active" }));
    setPdfEvidence(before => [...before.filter(item => item.month !== importedPeriod.month), ...importedEvidence]);
    const nextAudit = { ...audit, mode, periods: nextPeriods };
    setAudit(nextAudit);
    setContinuityWarning(getContinuityWarning(nextAudit, reconcile({...nextAudit, settlementProfile: isRegionalDemo ? "wb-2025-monthly-demo" : "unverified-arithmetic"})) ?? "");
    setNotice("");
    setPdfReplacePending(false);
    setPdfNotice("Confirmed imported fields and loaded one period. Bill-reported opening and calculated carry are preserved separately.");
  };
  const evidenceLabel = (candidate: ExtractedField<string | number> | undefined) => candidate ? `Page ${candidate.source.page}: “${candidate.source.text}” · ${candidate.confidence} confidence` : "Not found — enter manually if known";
  const downloadGuide = result.rows.length ? `${result.rows.length} periods calculated` : "No supported calculations";
  const downloadSyntheticBill = (kind: "normal" | "discrepancy" | "billing" | "unsupported") => {
    const lines = kind === "normal" ? ["CREDITTRAIL FICTIONAL DEMONSTRATION BILL", "NOT ISSUED BY A UTILITY — SYNTHETIC DATA ONLY", "Demo net-metering statement", "Billing Period: May 2026", "Energy Imported: 200 kWh", "Energy Exported: 320 kWh", "Opening Energy Credit: 0 kWh", "Closing Energy Credit: 120 kWh", "Credit Unit: kWh"]
      : kind === "discrepancy" ? ["CREDITTRAIL FICTIONAL DEMONSTRATION BILL", "NOT ISSUED BY A UTILITY — SYNTHETIC DATA ONLY", "Demo discrepancy statement", "Billing Period: May 2026", "Energy Imported: 200 kWh", "Energy Exported: 320 kWh", "Opening Energy Credit: 999 kWh", "Closing Energy Credit: 2 kWh", "Credit Unit: kWh"]
      : kind === "billing" ? ["CREDITTRAIL FICTIONAL DEMONSTRATION BILL", "NOT ISSUED BY A UTILITY — SYNTHETIC DATA ONLY", "Demo net-billing statement", "Bill Month: July 2026", "Grid Import Energy: 120 kWh", "Solar Export Energy: 300 kWh", "Opening Monetary Credit: 0 INR", "Closing Monetary Credit: 180 INR", "Retail Tariff: 6 INR/kWh", "Feed-in Tariff: 3 INR/kWh", "Credit Unit: INR"]
      : ["CREDITTRAIL FICTIONAL DEMONSTRATION BILL", "NOT ISSUED BY A UTILITY — SYNTHETIC DATA ONLY", "Unsupported-layout example", "This document intentionally omits the labeled fields required by the local synthetic parser.", "Do not treat this document as a real bill."];
    const blob = new Blob([makeTextPdf(lines).buffer as ArrayBuffer], {type:"application/pdf"}); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `credittrail-synthetic-${kind}.pdf`; a.click(); URL.revokeObjectURL(url);
  };
  const source = getSource(profile.sourceIds[0]);
  return <div className="site">
    <header className="topbar">
      <div className="container navwrap">
        <a className="brand" href="#top" aria-label="CreditTrail Audit home"><span className="brandicon"><Sun size={21} strokeWidth={2.2}/></span><span>credit<span className="brand-accent">trail</span><sup>audit</sup></span></a>
        <nav className="navlinks" aria-label="Primary navigation">
          <a href="#workspace">Workspace</a><a href="#method">How it works</a><a href="#sources">Rules & sources</a>
        </nav>
        <div className="navright"><span className="privacy"><LockKeyhole size={13}/> No account required</span><a className="navcta" href="#workspace">Start checking <ArrowUpRight size={15}/></a></div>
      </div>
    </header>

    <main id="top">
      <section className="hero">
        <div className="container herogrid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot"/> INDEPENDENT SOLAR CREDIT CHECKER <span className="eyebrow-bar">/</span> PROTOTYPE v0.1</div>
            <h1>Every Indian solar bill.<br/><span>A clearer credit trail.</span></h1>
            <p className="hero-lede">Select any Indian state or union territory. Trace credit movement across months, inspect assumptions, and export a private report. Regulatory conclusions require a reviewed local ruleset.</p>
            <div className="heroactions"><a className="primarybutton" href="#workspace">Open free audit <ArrowRight size={18}/></a><span className="tiny-note"><ShieldCheck size={16}/> No login. No uploaded bills.</span></div>
            <div className="hero-foot"><div><strong>36</strong><span>States & UTs selectable</span></div><div className="vline"/><div><strong>100%</strong><span>Transparent math</span></div><div className="vline"/><div><strong>JSON</strong><span>Portable data</span></div></div>
          </div>
          <div className="hero-card" aria-label="Example solar credit dashboard">
            <div className="floating-tag"><span className="pulse"/> FICTITIOUS BILLING DATA</div>
            <div className="hero-card-top"><div><span className="panel-kicker">ILLUSTRATIVE CREDIT FLOW</span><h3>Understanding the difference</h3></div><div className="circle-icon"><TrendingUp size={23}/></div></div>
            <div className="hero-chart"><div className="chart-grid"><span>120</span><span>80</span><span>40</span><span>0</span></div><div className="bars"><div className="bar-group"><div className="bar one"/><span>JAN</span></div><div className="bar-group"><div className="bar two"/><span>FEB</span></div><div className="bar-group"><div className="bar three"/><span>MAR</span></div><div className="bar-group"><div className="bar four"/><span>APR</span></div></div></div>
            <div className="hero-card-bottom"><div><span className="panel-kicker">SAMPLE DISCREPANCY</span><div className="value">10 <small>kWh</small></div></div><span className="demo-warning"><AlertTriangle size={16}/> Needs review</span></div>
          </div>
        </div>
      </section>

      <section id="workspace" className="workspace-section">
        <div className="container">
          <div className="section-heading"><div><span className="section-kicker">01 / INDIA-WIDE WORKSPACE</span><h2>Check your rooftop solar credits</h2><p>Nationwide location selection and indicative calculations only—not a verified regulatory audit for every Indian state, DISCOM or bill format.</p></div><div className="version"><span className="version-dot"/> Calculations run in your browser</div></div>
          <div className="workspace-grid">
            <div className="main-panel">
              <div className="panel-title"><div><span className="number">0</span><h3>Choose your state and DISCOM</h3></div><MapPin size={17}/></div>
              <div className="jurisdiction-grid">
                <label className="input-block"><span>State or union territory</span><select aria-label="State or union territory" value={regionId} onChange={e=>pickRegion(e.target.value)}>{REGIONS.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                <label className="input-block"><span>Electricity provider (DISCOM)</span><input list="discom-suggestions" aria-label="Electricity provider" maxLength={100} placeholder="Type your provider" value={provider} onChange={e=>changeProvider(e.target.value)}/><datalist id="discom-suggestions">{suggestions.map(x=><option value={x} key={x}/>)}</datalist></label>
              </div>
              <div className={`coverage-box ${isRegionalDemo?"coverage-demo":"coverage-unverified"}`}><ShieldAlert size={18}/><div><strong>{isRegionalDemo?"Reviewed illustration: West Bengal 2025":"India-wide access · local rules not verified"}</strong><p>{isRegionalDemo?"A narrow, calendar-month WBERC example is implemented. No real utility bill verdict is possible.":"Manual, indicative arithmetic only. Annual settlement, actual charges, tariffs and local rules are not verified for this location."}</p><small className="coverage-help">Use this result to prepare questions for your DISCOM, not to claim an overcharge.</small>{source&&<a href={source.url} target="_blank" rel="noopener noreferrer">View the linked source <ArrowUpRight size={13}/></a>}</div></div>
              {locationChangePending&&<div className="pdf-warning" role="alert"><strong>Confirm location change:</strong> existing history and evidence will be cleared to prevent attribution to the wrong utility. <button type="button" className="textbtn" onClick={()=>applyLocationChange(locationChangePending)}>Clear history and change location</button></div>}
              <div className="panel-separator"/>
              <div className="panel-title"><div><span className="number">1</span><h3>Choose the billing method</h3></div><button className="textbtn" type="button" onClick={resetDemo}><RotateCcw size={14}/> Reset demo</button></div>
              <div className="mode-grid">
                <button data-testid="mode-net-metering" className={`mode ${audit.mode === "net-metering" ? "selected" : ""}`} onClick={() => requestModeSwitch("net-metering")} type="button" aria-pressed={audit.mode === "net-metering"}><span className="mode-top"><Zap size={19}/> {audit.mode === "net-metering" && <CheckCircle2 size={17} className="selected-check"/>}</span><strong>Net metering</strong><small>Track carried units (kWh)</small></button>
                <button data-testid="mode-net-billing" className={`mode ${audit.mode === "net-billing" ? "selected" : ""}`} onClick={() => requestModeSwitch("net-billing")} type="button" aria-pressed={audit.mode === "net-billing"}><span className="mode-top"><TrendingUp size={19}/>{audit.mode === "net-billing" && <CheckCircle2 size={17} className="selected-check"/>}</span><strong>Net billing</strong><small>Track monetary credits (₹)</small></button>
              </div>
              <div className="settings-grid">
                <label className="input-block"><span>Opening credit ({unit})</span><input type="number" min="0" step="any" value={Number.isFinite(audit.initialCredit) ? audit.initialCredit : ""} onChange={e => { setPdfEvidence(before => before.map(x => ({...x, validity:"invalidated"}))); setAudit(a => ({...a, initialCredit: e.target.value === "" ? NaN : Number(e.target.value)})); }}/></label>
                {audit.mode === "net-billing" && <>
                  <label className="input-block"><span>Retail tariff (₹/kWh)</span><input type="number" min="0.01" step="any" value={audit.retailRate ?? ""} onChange={e => { setTariffsConfirmed(false); setAudit(a => ({...a, retailRate: e.target.value === "" ? NaN : Number(e.target.value)})); }}/></label>
                  <label className="input-block"><span>Feed-in tariff (₹/kWh)</span><input type="number" min="0.01" step="any" value={audit.feedInRate ?? ""} onChange={e => { setTariffsConfirmed(false); setAudit(a => ({...a, feedInRate: e.target.value === "" ? NaN : Number(e.target.value)})); }}/></label>
                </>}
              </div>
              {audit.mode === "net-billing" && <label className="checkbox-line"><input data-testid="confirm-tariffs" type="checkbox" checked={tariffsConfirmed} onChange={e=>setTariffsConfirmed(e.target.checked)}/><span>I independently confirmed both rates from my bill or agreement; they are not verified by CreditTrail.</span></label>}
              <label className="checkbox-line"><input type="checkbox" checked={audit.timeOfDay} onChange={e => setAudit(a => ({...a,timeOfDay:e.target.checked}))}/><span>My agreement uses Time-of-Day / multi-block energy tariffs</span></label>
              <div className="panel-separator"/>
              <div className="panel-title"><div><span className="number">2</span><h3>Enter monthly billing figures</h3></div><span className="field-help">{audit.periods.length} of 24 months</span></div>
              <p className="hint">For consecutive calendar-month examples only. Reported closing credit is optional; leave empty when unknown.</p>
              <div className="editor-table" role="group" aria-label="Monthly billing data">
                <div className="editor-head"><span>MONTH</span><span>IMPORT <small>kWh</small></span><span>EXPORT <small>kWh</small></span><span>ADJUSTMENT <small>{unit}</small></span><span>REPORTED CREDIT <small>{unit}</small></span><span/></div>
                {audit.periods.map((p,i) => <div className="editor-row" key={`${i}`}>
                  <label className="sr-only" htmlFor={`month-${i}`}>Month {i + 1}</label><input id={`month-${i}`} type="month" value={p.month} onChange={e => change(i,"month",e.target.value)}/>
                  <label className="sr-only" htmlFor={`in-${i}`}>Imported kWh, {p.month}</label><input id={`in-${i}`} type="number" min="0" step="any" value={Number.isFinite(p.importedKwh) ? p.importedKwh : ""} onChange={e => change(i,"importedKwh",e.target.value)}/>
                  <label className="sr-only" htmlFor={`out-${i}`}>Exported kWh, {p.month}</label><input id={`out-${i}`} type="number" min="0" step="any" value={Number.isFinite(p.exportedKwh) ? p.exportedKwh : ""} onChange={e => change(i,"exportedKwh",e.target.value)}/>
                  <label className="sr-only" htmlFor={`adjustment-${i}`}>Adjustment, {p.month}</label><input id={`adjustment-${i}`} type="number" min="0" step="any" placeholder="0" value={Number.isFinite(p.adjustment ?? 0) ? p.adjustment ?? 0 : ""} onChange={e => change(i,"adjustment",e.target.value)}/>
                  <label className="sr-only" htmlFor={`reported-${i}`}>Reported closing credit, {p.month}</label><input id={`reported-${i}`} type="number" min="0" step="any" placeholder="Unknown" value={p.reportedClosingCredit ?? ""} onChange={e => change(i,"reportedClosingCredit",e.target.value)}/>
                  <button className="iconbtn" type="button" aria-label={`Remove ${p.month}`} title="Remove month" disabled={audit.periods.length === 1} onClick={() => { setPdfEvidence(before => before.map(x => x.month === p.month ? {...x, validity:"invalidated"} : x)); setAudit(a => ({...a, periods:a.periods.filter((_,idx)=>idx!==i)})); }}><Trash2 size={16}/></button>
                </div>)}
              </div>
              <div className="table-actions"><button className="addbtn" type="button" disabled={audit.periods.length >= 24} onClick={() => setAudit(a => ({...a,periods:[...a.periods,{month:nextMonth(a.periods[a.periods.length-1].month),importedKwh:0,exportedKwh:0,reportedClosingCredit:null}]}))}><Plus size={17}/> Add billing month</button><span>Changes update results automatically</span></div>
              <div className="json-actions"><button type="button" onClick={exportWorkspace}><Database size={16}/> Export JSON workspace</button><button type="button" onClick={()=>uploadRef.current?.click()}><UploadCloud size={16}/> Import JSON</button><input ref={uploadRef} type="file" accept=".json,application/json" style={{display:"none"}} onChange={e=>{void loadJson(e.target.files?.[0]);e.target.value=""}}/><button type="button" onClick={clearLocal}><XCircle size={16}/> Clear local data</button></div>
              <section className="pdf-import" aria-labelledby="pdf-import-heading">
                <div className="pdf-import-heading"><div><span className="small-heading">SMART BILL IMPORT / NO OCR</span><h3 id="pdf-import-heading">Read a text-based PDF locally</h3></div><FileDown size={18}/></div>
                <p className="hint">Synthetic layouts only in this milestone. Your PDF is read in this browser and is not uploaded. Scanned, encrypted and unsupported layouts are rejected safely.</p>
                <input ref={pdfUploadRef} data-testid="pdf-upload" type="file" accept="application/pdf,.pdf" hidden onChange={e=>{void beginPdfImport(e.target.files?.[0]);e.target.value=""}}/>
                <button className="addbtn" type="button" onClick={()=>pdfUploadRef.current?.click()}>Choose PDF to review</button>
                {pdfNotice&&<p className="local-notice" role="status">{pdfNotice}</p>}{continuityWarning&&<p className="pdf-warning" data-testid="continuity-warning" role="alert">{continuityWarning}</p>}
                {pdfDraft&&<div className="pdf-review" data-testid="pdf-review">
                  <strong>{pdfDraft.layoutLabel}</strong>
                  {pdfDraft.warnings.map(warning=><p className="pdf-warning" key={warning}><AlertTriangle size={14}/>{warning}</p>)}
                  {pdfDraft.adapterId !== "none" && pdfDraft.adapterId !== "error" && <>
                    <p className="pdf-guidance">Extracted values are review guidance, not proof of correctness. Confirm or correct every field below.</p>
                    <div className="pdf-fields"><label className="input-block"><span>Confirmed metering mode</span><select data-testid="pdf-mode" value={pdfMode} onChange={e=>setPdfMode(e.target.value as AuditInput["mode"] | "")}><option value="">Select mode</option><option value="net-metering">Net metering</option><option value="net-billing">Net billing</option></select></label><label className="input-block"><span>Confirmed credit unit</span><select data-testid="pdf-unit" value={pdfUnit} onChange={e=>setPdfUnit(e.target.value as "kWh" | "INR" | "")}><option value="">Select unit</option><option value="kWh">kWh</option><option value="INR">INR</option></select></label></div>
                    <label className="input-block"><span>Billing month</span><input data-testid="pdf-month" value={pdfValues.month} onChange={e=>setPdfValues(v=>({...v,month:e.target.value}))}/><small>{evidenceLabel(pdfDraft.month)}</small></label>
                    <div className="pdf-fields"><label className="input-block"><span>Imported kWh</span><input data-testid="pdf-imported" type="number" min="0" value={pdfValues.importedKwh} onChange={e=>setPdfValues(v=>({...v,importedKwh:e.target.value}))}/><small>{evidenceLabel(pdfDraft.importedKwh)}</small></label><label className="input-block"><span>Exported kWh</span><input data-testid="pdf-exported" type="number" min="0" value={pdfValues.exportedKwh} onChange={e=>setPdfValues(v=>({...v,exportedKwh:e.target.value}))}/><small>{evidenceLabel(pdfDraft.exportedKwh)}</small></label></div>
                    <div className="pdf-fields"><label className="input-block"><span>Opening credit ({pdfDraft.creditUnit?.value ?? "unit to confirm"})</span><input data-testid="pdf-opening" type="number" min="0" value={pdfValues.openingCredit} onChange={e=>setPdfValues(v=>({...v,openingCredit:e.target.value}))}/><small>{evidenceLabel(pdfDraft.openingCredit)}</small></label><label className="input-block"><span>Closing credit ({pdfDraft.creditUnit?.value ?? "unit to confirm"})</span><input data-testid="pdf-closing" type="number" min="0" value={pdfValues.closingCredit} onChange={e=>setPdfValues(v=>({...v,closingCredit:e.target.value}))}/><small>{evidenceLabel(pdfDraft.closingCredit)}</small></label></div>
                    <button className="downloadbutton" data-testid="confirm-pdf" type="button" onClick={confirmPdfImport}>{pdfReplacePending ? "Confirm replacement and reconcile" : "Confirm reviewed fields and reconcile"}</button>
                  </>}
                </div>}
                <div className="sample-bills" aria-labelledby="sample-bills-heading"><strong id="sample-bills-heading">Download fictional sample bills</strong><small>These documents contain synthetic data only and are safe for demonstrating the review workflow.</small><div className="sample-bill-actions"><button type="button" className="addbtn" onClick={()=>downloadSyntheticBill("normal")}>Normal net metering PDF</button><button type="button" className="addbtn" onClick={()=>downloadSyntheticBill("discrepancy")}>Discrepancy PDF</button><button type="button" className="addbtn" onClick={()=>downloadSyntheticBill("billing")}>Net billing PDF</button><button type="button" className="addbtn" onClick={()=>downloadSyntheticBill("unsupported")}>Unsupported example PDF</button></div></div>
              </section>
              {notice&&<p className="local-notice" role="status">{notice}</p>}
              <div className="trustnote"><ShieldCheck size={19}/><p>Workspace data is saved as JSON in this browser on this device; it is not sent to our server. Avoid entering personal account numbers. You can export or clear local data.</p></div>
            </div>
            <aside className="results-panel" aria-live="polite">
              <div className="result-top"><div><span className="section-kicker">02 / FINDINGS</span><h3>Audit overview</h3></div><span className="prototype-tag">{isRegionalDemo?"LIMITED DEMO":"UNVERIFIED RULES"}</span></div>
              {result.kind === "unsupported" ? <div className="unsupported"><ShieldAlert size={28}/><h4>Unable to verify safely</h4><p>{result.issues[0]}</p><p>Change the inputs or billing mode before proceeding.</p></div> : <>
                <div className="summary-stats"><div><strong className="danger">{mismatches}</strong><span>Differences</span></div><div><strong className="green">{matches}</strong><span>Matches</span></div><div><strong>{unreported}</strong><span>Unknown</span></div></div>
                <section className="evidence-explorer" aria-labelledby="evidence-heading"><div className="explorer-heading"><span className="small-heading" id="evidence-heading">CREDIT CONTINUITY EVIDENCE EXPLORER</span><span className="unit-badge">Credit unit: {unit}</span></div><p className="explorer-intro">Select a month to inspect exact inputs, formula and reported comparison. This is illustrative arithmetic, not regulatory proof.</p><div className="timeline" role="list" aria-label="Monthly credit movement">{result.rows.map((r,index) => <button type="button" role="listitem" className={`timeline-node ${selectedMonth === index ? "selected" : ""} ${r.status === "difference" ? "difference" : ""}`} key={r.month} onClick={() => setSelectedMonth(index)} aria-pressed={selectedMonth === index}><span className="timeline-bar" style={{height:`${Math.max(18,Math.min(100,Math.abs(r.closingCredit) / Math.max(1,...result.rows.map(x=>Math.abs(x.closingCredit))) * 100))}%`}}/><strong>{formatMonth(r.month)}</strong><small>{count(r.closingCredit)} {unit}</small></button>)}</div>{result.rows[selectedMonth] && <div className="evidence-detail" aria-live="polite"><div className="detail-title"><div><span className="small-heading">SELECTED MONTH</span><h4>{formatMonth(result.rows[selectedMonth].month)}</h4></div><span className={`status-pill ${result.rows[selectedMonth].status}`}>{result.rows[selectedMonth].status === "difference" ? "Difference to investigate" : result.rows[selectedMonth].status === "matches" ? "Reported matches" : "Not reported"}</span></div><div className="evidence-grid"><div><span>Opening credit</span><strong>{count(result.rows[selectedMonth].openingCredit)} {unit}</strong></div><div><span>Imported energy</span><strong>{count(result.rows[selectedMonth].importedKwh)} kWh</strong></div><div><span>Exported energy</span><strong>{count(result.rows[selectedMonth].exportedKwh)} kWh</strong></div><div><span>Adjustment</span><strong>{count(result.rows[selectedMonth].adjustment)} {unit}</strong></div><div><span>Calculated closing</span><strong>{count(result.rows[selectedMonth].closingCredit)} {unit}</strong></div><div><span>User-reported closing</span><strong>{result.rows[selectedMonth].reportedClosingCredit === null ? "Unknown" : `${count(result.rows[selectedMonth].reportedClosingCredit)} ${unit}`}</strong></div></div><div className="formula-box"><span>Exact illustrative formula</span><code>{result.rows[selectedMonth].formula}</code><small>Inputs: {JSON.stringify(result.rows[selectedMonth].formulaInputs)}</small></div>{result.rows[selectedMonth].notes.map(note => <p className="detail-note" key={note}><Info size={14}/> {note}</p>)}</div>}</section><div className="credits-list"><span className="small-heading">{isRegionalDemo?"PERIOD-BY-PERIOD ILLUSTRATION":"UNVERIFIED ARITHMETIC PREVIEW"}</span>{result.rows.map(r => <div className="credit-item" key={r.month}>
                  <span className="credit-icon">{r.status === "difference" ? <AlertTriangle size={17}/> : r.status === "matches" ? <CheckCircle2 size={17}/> : <HelpCircle size={17}/>}</span>
                  <div className="credit-desc"><strong>{formatMonth(r.month)}</strong><small>Illustrative closing credit</small></div>
                  <div className="credit-value"><strong>{unit === "₹" ? "₹" : ""}{count(r.closingCredit)}{unit === "kWh" ? " kWh" : ""}</strong><small className={r.status === "difference" ? "red" : r.status === "matches" ? "green" : ""}>{r.status === "difference" ? `${r.difference !== null ? (r.difference > 0 ? "+" : "") + count(r.difference) : ""} difference` : r.status === "matches" ? "Reported matches" : "Not reported"}</small></div>
                </div>)}</div>
              {mismatches > 0 ? <div className="finding-alert"><div><AlertTriangle size={19}/><strong>{mismatches} figure{mismatches > 1 ? "s" : ""} need{mismatches === 1 ? "s" : ""} clarification</strong></div><p>The reported figure differs from this illustrative model. This is NOT proof of a billing error. Verify actual state/DISCOM rules and full bill details.</p></div> : unreported === result.rows.length ? <div className="finding-alert"><div><HelpCircle size={19}/><strong>Insufficient reported closing balances</strong></div><p>No bill-reported closing balances are available, so this workspace cannot determine whether reported figures match. Enter closing balances to compare them with the calculated carry.</p></div> : unreported > 0 ? <div className="finding-alert"><div><HelpCircle size={19}/><strong>Some closing balances are missing</strong></div><p>No difference is shown for months without a bill-reported closing balance. The available reported balances show no difference under this limited model.</p></div> : <div className="success-alert"><CheckCircle2 size={19}/><p>No mismatches among reported values under this limited model. This does not verify the full bill.</p></div>}
                <div className="audit-readiness"><span>Data completeness</span><strong>{result.rows.filter(r=>r.reportedClosingCredit!==null).length}/{result.rows.length} reported closing balances</strong><small>{downloadGuide} • figures do not verify tariff correctness</small></div>
                <label className="checkbox-line report-redaction"><input type="checkbox" checked={redactSourceText} onChange={e=>setRedactSourceText(e.target.checked)}/> Redact source text in every report export</label><div className="result-footer"><button type="button" className="downloadbutton" onClick={exportReport}><Download size={17}/> Export JSON evidence</button><button type="button" className="downloadbutton" onClick={exportEvidenceReport}><FileDown size={17}/> Download text report</button><button type="button" className="downloadbutton" onClick={exportPdfReport}><FileDown size={17}/> Download PDF report</button><button className="printbtn" type="button" onClick={() => window.print()}><FileDown size={16}/> Print / Save PDF</button></div>
              </>}
              <div className="clarification-box"><div><BookOpen size={18}/><strong>What should I ask my DISCOM?</strong></div><p>A neutral, editable request for the missing billing explanation. No accusation or claim of refund.</p><button type="button" onClick={exportClarification}>Download clarification questions <FileDown size={15}/></button></div>
              {source&&<a className="source-link" href={source.url} target="_blank" rel="noopener noreferrer"><BookOpen size={17}/><span>{source.title}<small>{source.scope}</small></span><ArrowUpRight size={16}/></a>}
              <div className="result-caution"><Info size={16}/><span>Not a utility-certified bill audit. Fixed charges, taxes, slabs, non-monthly cycles and other arrangements require review.</span></div>
            </aside>
          </div>
        </div>
      </section>

      <section id="method" className="method-section"><div className="container">
        <div className="section-heading"><div><span className="section-kicker">03 / WHY CREDITTRAIL</span><h2>Useful clarity without false certainty.</h2><p>Benefits for reviewing a bill while keeping every limitation visible.</p></div></div>
        <div className="featuregrid"><article className="feature"><span className="feature-icon"><Zap size={23}/></span><h3>Track your solar credits</h3><p>Understand how unused energy credits move between billing months.</p></article><article className="feature"><span className="feature-icon"><AlertTriangle size={23}/></span><h3>Identify differences</h3><p>Find figures that may require clarification from your electricity provider.</p></article><article className="feature"><span className="feature-icon"><FileDown size={23}/></span><h3>Prepare your evidence</h3><p>Generate traceable reports and neutral clarification questions.</p></article><article className="feature"><span className="feature-icon"><LockKeyhole size={23}/></span><h3>Protect your privacy</h3><p>Process supported billing documents locally without creating an account.</p></article></div>
        <div className="guidance-card"><strong>Before contacting your DISCOM</strong><span>Review consecutive billing months, confirm extracted figures and prepare your evidence report.</span></div>
      </div></section>
      <section id="sources" className="source-section"><div className="container source-inner"><div><span className="section-kicker">04 / REGULATORY FOUNDATION</span><h2>Show the source, not just the result.</h2><p>National rules delegate detailed solar metering to state regulators. Our JSON registry covers all 36 states/UTs as locations; only a narrow WBERC demonstration has reviewed calculation assumptions. Other states receive an explicitly unverified arithmetic preview.</p></div><a href="https://www.ceew.in/publications/how-indian-states-are-enabling-rooftop-solar-adoption-with-solar-policies-and-regulations" target="_blank" rel="noopener noreferrer" className="source-button">Why rules differ across India <ArrowUpRight size={18}/></a></div></section>
    </main>
    <footer className="footer"><div className="container footer-inner"><span className="brand"><span className="brandicon"><Sun size={17}/></span><span>credit<span className="brand-accent">trail</span></span></span><p>All-India location picker • JSON-first prototype • Fictional example by default</p><span className="footer-note"><LockKeyhole size={13}/> Local JSON, no login</span></div></footer>
  </div>;
}
