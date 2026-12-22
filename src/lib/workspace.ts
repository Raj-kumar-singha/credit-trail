import type { AuditInput } from "./reconcile";
import { isKnownRegion } from "./registry";
import type { ConfirmedPdfFieldEvidence } from "./pdf-import";
import { isValidWorkspaceData } from "./workspace-validation";
export const WORKSPACE_KEY = "credittrail-india-workspace-v2";
export interface Workspace { version: 2; regionId: string; provider: string; audit: AuditInput; pdfEvidence?: ConfirmedPdfFieldEvidence[]; continuityWarning?: string; }
const validEvidenceFields = new Set(["month", "importedKwh", "exportedKwh", "openingCredit", "closingCredit", "creditUnit"]);
export function parseWorkspace(raw: string): Workspace | null {
  try {
    if (raw.length > 500_000) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    if (!isValidWorkspaceData(data, isKnownRegion)) return null;
    const value = data as Partial<Workspace>;
    if (value.version !== 2 || !value.regionId || !isKnownRegion(value.regionId) || typeof value.provider !== "string" || value.provider.length > 100 || !value.audit) return null;
    if (value.pdfEvidence !== undefined) {
      if (!Array.isArray(value.pdfEvidence) || value.pdfEvidence.length > 144) return null;
      for (const evidence of value.pdfEvidence) {
        if (!evidence || typeof evidence !== "object" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(String(evidence.month)) || !validEvidenceFields.has(String(evidence.field)) || typeof evidence.parserId !== "string" || evidence.parserId.length > 100 || typeof evidence.sourcePage !== "number" || !Number.isInteger(evidence.sourcePage) || evidence.sourcePage < 0 || evidence.sourcePage > 24 || typeof evidence.sourceText !== "string" || evidence.sourceText.length > 1000 || !["unchanged", "corrected", "manually-entered"].includes(String(evidence.correctionStatus)) || (evidence.validity !== undefined && !["active", "invalidated"].includes(String(evidence.validity)))) return null;
        if (!(evidence.extractedValue === null || typeof evidence.extractedValue === "string" || typeof evidence.extractedValue === "number") || !(evidence.correctedValue === null || typeof evidence.correctedValue === "string" || typeof evidence.correctedValue === "number")) return null;
      }
    }
    const audit = value.audit as Partial<AuditInput>;
    if (!["net-metering","net-billing","gross-metering"].includes(String(audit.mode)) || !Array.isArray(audit.periods) || audit.periods.length > 24 || audit.periods.length < 1 || typeof audit.timeOfDay !== "boolean" || typeof audit.initialCredit !== "number") return null;
    for (const p of audit.periods) {
      if (!p || typeof p !== "object" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(String(p.month)) || typeof p.importedKwh !== "number" || typeof p.exportedKwh !== "number" || (p.adjustment !== undefined && typeof p.adjustment !== "number") || !(p.reportedOpeningCredit === undefined || p.reportedOpeningCredit === null || typeof p.reportedOpeningCredit === "number") || !(p.reportedClosingCredit === null || typeof p.reportedClosingCredit === "number")) return null;
    }
    return value as Workspace;
  } catch { return null; }
}
