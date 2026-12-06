import type { AuditInput } from "./reconcile";
import { isKnownRegion } from "./registry";
export const WORKSPACE_KEY = "credittrail-india-workspace-v2";
export interface Workspace { version: 2; regionId: string; provider: string; audit: AuditInput; }
export function parseWorkspace(raw: string): Workspace | null {
  try {
    if (raw.length > 500_000) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const value = data as Partial<Workspace>;
    if (value.version !== 2 || !value.regionId || !isKnownRegion(value.regionId) || typeof value.provider !== "string" || value.provider.length > 100 || !value.audit) return null;
    const audit = value.audit as Partial<AuditInput>;
    if (!["net-metering","net-billing","gross-metering"].includes(String(audit.mode)) || !Array.isArray(audit.periods) || audit.periods.length > 24 || audit.periods.length < 1 || typeof audit.timeOfDay !== "boolean" || typeof audit.initialCredit !== "number") return null;
    for (const p of audit.periods) {
      if (!p || typeof p !== "object" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(String(p.month)) || typeof p.importedKwh !== "number" || typeof p.exportedKwh !== "number" || (p.adjustment !== undefined && typeof p.adjustment !== "number") || !(p.reportedClosingCredit === null || typeof p.reportedClosingCredit === "number")) return null;
    }
    return value as Workspace;
  } catch { return null; }
}
