import regionsRaw from "../../data/registry/regions.json";
import providersRaw from "../../data/registry/discoms.json";
import policiesRaw from "../../data/registry/policy-profiles.json";

export type Region = (typeof regionsRaw.regions)[number];
export const REGIONS: Region[] = regionsRaw.regions;
export const SOURCES = policiesRaw.sources;
export const POLICY_PROFILES = policiesRaw.profiles;
export type Coverage = "reviewed-illustration" | "illustrative-only";
export const isKnownRegion = (regionId: string): boolean => REGIONS.some(region => region.id === regionId);
export function getRegion(regionId: string): Region | undefined { return REGIONS.find(region => region.id === regionId); }
export function getSuggestedDiscoms(regionId: string): string[] {
  return providersRaw.entries.find(row => row.regionId === regionId)?.suggestions ?? ["Other / not listed"];
}
export function getPolicy(regionId: string) {
  return regionId === "west-bengal" ? POLICY_PROFILES[1] : POLICY_PROFILES[0];
}
export function getSource(id: string) { return SOURCES.find(source => source.id === id); }
