import test from "node:test";
import assert from "node:assert/strict";
import { reconcile, SAMPLE_NET_METERING, SAMPLE_NET_BILLING, SAMPLE_INDIA_NET_METERING, getContinuityWarning, type AuditInput } from "../src/lib/reconcile.ts";

const withPeriods = (input: Partial<AuditInput>): AuditInput => ({
  ...SAMPLE_NET_METERING, ...input,
  periods: input.periods ?? SAMPLE_NET_METERING.periods,
});

test("sample: detects specific February discrepancy", () => {
  const result = reconcile(SAMPLE_NET_METERING);
  assert.equal(result.kind, "supported");
  assert.deepEqual(result.rows.map(r => r.closingCredit), [120, 40, 100, 20]);
  assert.equal(result.rows[1].status, "difference");
  assert.equal(result.rows[1].difference, -10);
  assert.equal(result.rows[0].status, "matches");
});

test("generic India preview does not apply the West Bengal settlement reset", () => {
  const result = reconcile(SAMPLE_INDIA_NET_METERING);
  assert.equal(result.kind, "supported");
  assert.equal(result.rows[1].openingCredit, 60);
  assert.match(result.issues[0], /no state, utility or annual settlement rules/i);
});

test("evidence rows expose exact inputs, adjustment and formula", () => {
  const result = reconcile(withPeriods({ periods: [{ month: "2026-01", importedKwh: 100, exportedKwh: 140, adjustment: 5, reportedClosingCredit: 45 }] }));
  const row = result.rows[0];
  assert.equal(row.adjustment, 5);
  assert.deepEqual(row.formulaInputs, { openingCredit: 0, importedKwh: 100, exportedKwh: 140, adjustment: 5 });
  assert.match(row.formula, /0 \+ 140 - 100 \+ 5/);
  assert.equal(row.closingCredit, 45);
});

test("April resets previous surplus; never flags reset as lost credit", () => {
  const result = reconcile(withPeriods({ periods: [
    { month: "2026-03", importedKwh: 100, exportedKwh: 210, reportedClosingCredit: 110 },
    { month: "2026-04", importedKwh: 100, exportedKwh: 90, reportedClosingCredit: 0 },
  ] }));
  assert.equal(result.rows[1].openingCredit, 0);
  assert.equal(result.rows[1].closingCredit, 0);
  assert.equal(result.rows[1].energyCharge, 10);
  assert.equal(result.rows[1].status, "matches");
});

test("net metering calculates payable energy but does not fabricate rupee tariff", () => {
  const result = reconcile(withPeriods({ initialCredit: 50, periods: [{ month: "2026-05", importedKwh: 200, exportedKwh: 100, reportedClosingCredit: 0 }] }));
  assert.equal(result.rows[0].energyCharge, 50);
  assert.equal(result.rows[0].creditUnit, "kWh");
});

test("net billing uses different input and export tariffs", () => {
  const result = reconcile(SAMPLE_NET_BILLING);
  assert.equal(result.kind, "supported");
  assert.equal(result.rows[0].closingCredit, 180);
  assert.equal(result.rows[1].closingCredit, 120);
  assert.equal(result.rows[1].creditUnit, "INR");
});

test("net billing does not apply kWh carry to a rupee balance", () => {
  const result = reconcile({ mode: "net-billing", timeOfDay: false, initialCredit: 0, retailRate: 7, feedInRate: 3,
    periods: [{ month: "2026-09", importedKwh: 200, exportedKwh: 200, reportedClosingCredit: 0 }] });
  assert.equal(result.rows[0].energyCharge, 800);
  assert.equal(result.rows[0].closingCredit, 0);
});

test("unsupported time-of-day arrangement refuses to produce an audit verdict", () => {
  const result = reconcile(withPeriods({timeOfDay:true}));
  assert.equal(result.kind, "unsupported");
  assert.equal(result.rows.length, 0);
});

test("gross-metering is explicitly unsupported", () => {
  const result = reconcile(withPeriods({mode:"gross-metering"}));
  assert.equal(result.kind, "unsupported");
});

test("net billing requires both rates", () => {
  const result = reconcile(withPeriods({mode:"net-billing",retailRate:undefined,feedInRate:undefined}));
  assert.equal(result.kind, "unsupported");
});

test("net billing refuses previously supplied rates without explicit tariff confirmation", () => {
  const result = reconcile({ ...SAMPLE_NET_BILLING, tariffsConfirmed: false });
  assert.equal(result.kind, "unsupported");
  assert.match(result.issues[0], /confirm/i);
});

test("non-consecutive months abstain rather than inventing missing credits", () => {
  const result = reconcile(withPeriods({periods:[
    {month:"2026-01",importedKwh:10,exportedKwh:20,reportedClosingCredit:10},
    {month:"2026-03",importedKwh:10,exportedKwh:20,reportedClosingCredit:10},
  ]}));
  assert.equal(result.kind, "unsupported");
});

test("negative values are rejected", () => {
  const result = reconcile(withPeriods({periods:[{month:"2026-01",importedKwh:-1,exportedKwh:20,reportedClosingCredit:0}]}));
  assert.equal(result.kind, "unsupported");
});

test("missing reported credit is not treated as confirmed match", () => {
  const result = reconcile(withPeriods({periods:[{month:"2026-01",importedKwh:1,exportedKwh:2,reportedClosingCredit:null}]}));
  assert.equal(result.rows[0].status, "not-reported");
});

test("continuity warning can be reconstructed from imported reported openings", () => {
  const input = withPeriods({ periods: [
    { ...SAMPLE_NET_METERING.periods[0], reportedOpeningCredit: 0 },
    { ...SAMPLE_NET_METERING.periods[1], reportedOpeningCredit: 999 },
  ] });
  const result = reconcile(input);
  assert.match(getContinuityWarning(input, result) ?? "", /bill-reported opening credit 999 differs from preceding calculated carry/);
});

test("continuity warning preserves reported opening and calculated carry separately", () => {
  const input = withPeriods({ periods: [
    { ...SAMPLE_NET_METERING.periods[0], reportedOpeningCredit: 0 },
    { ...SAMPLE_NET_METERING.periods[1], reportedOpeningCredit: 30 },
  ] });
  const result = reconcile(input);
  assert.match(getContinuityWarning(input, result) ?? "", /bill-reported opening credit 30 differs from preceding calculated carry 120/);
  assert.equal(result.rows[1].reportedOpeningCredit, 30);
  assert.equal(result.rows[1].openingCredit, 120);
});

test("rounded monetary arithmetic handles fractional rates", () => {
  const result = reconcile({mode:"net-billing",initialCredit:0,timeOfDay:false,retailRate:6.25,feedInRate:3.75,
    periods:[{month:"2026-07",importedKwh:100,exportedKwh:100,reportedClosingCredit:0}]});
  assert.equal(result.rows[0].energyCharge, 250);
});

test("invalid month format rejected", () => {
  const result = reconcile(withPeriods({periods:[{month:"2026-13",importedKwh:10,exportedKwh:10,reportedClosingCredit:0}]}));
  assert.equal(result.kind, "unsupported");
});

test("more than 24 rows rejected to bound computation and UI complexity", () => {
  const periods = Array.from({length:25},(_,i)=>({month:`${2026+Math.floor(i/12)}-${String(i%12+1).padStart(2,"0")}`,importedKwh:20,exportedKwh:10,reportedClosingCredit:0}));
  assert.equal(reconcile(withPeriods({periods})).kind, "unsupported");
});
