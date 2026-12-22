import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

function syntheticPdf(text: string) {
  const stream = `BT /F1 12 Tf 50 750 Td (${text.replace(/([\\()])/g, "\\$1")}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) { offsets.push(body.length); body += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`; }
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n `).join("\n")}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(body);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("credittrail-india-workspace-v2"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Check your rooftop solar credits" })).toBeVisible();
  await page.waitForTimeout(750);
});

test("renders the dashboard with synthetic West Bengal demo data", async ({ page }) => {
  await expect(page.getByText("Reviewed illustration: West Bengal 2025")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Audit overview" })).toBeVisible();
  await expect(page.getByText("CREDIT CONTINUITY EVIDENCE EXPLORER")).toBeVisible();
  await expect(page.getByText("Not a utility-certified bill audit.")).toBeVisible();
});

test("selects a month and shows its inspector details", async ({ page }) => {
  await page.locator(".timeline-node").nth(1).click();
  await expect(page.locator(".evidence-detail")).toContainText("Feb 2026");
  await expect(page.getByText("Difference to investigate")).toBeVisible();
  await expect(page.getByText("Exact illustrative formula")).toBeVisible();
});

test("adjusts a month and recalculates the illustrative credit", async ({ page }) => {
  await page.locator("#adjustment-0").fill("10");
  await expect(page.locator(".evidence-detail")).toContainText("130 kWh");
});

test("keeps net metering kWh and net billing INR displays distinct", async ({ page }) => {
  await expect(page.getByText("Credit unit: kWh")).toBeVisible();
  await page.getByTestId("mode-net-billing").click(); await page.getByTestId("mode-net-billing").click();
  await page.locator(".settings-grid input").nth(1).fill("6");
  await page.locator(".settings-grid input").nth(2).fill("3");
  await page.getByTestId("confirm-tariffs").check();
  await expect(page.locator(".unit-badge")).not.toContainText("kWh");
  await expect(page.getByText(/Opening credit \(/)).toBeVisible();
  await expect(page.getByText("Opening credit (kWh)")).toHaveCount(0);
});

test("shows an explicit warning for an unverified region", async ({ page }) => {
  await page.getByLabel("State or union territory").selectOption({ label: "Gujarat" });
  await page.getByRole("button", { name: /Clear history and change location/ }).click();
  await expect(page.locator(".coverage-box strong")).toContainText("local rules not verified");
  await expect(page.locator(".coverage-box p")).toContainText("indicative arithmetic only");
  await expect(page.getByText("UNVERIFIED RULES")).toBeVisible();
});

test("state change protects existing history and resets tariff confirmation", async ({ page }) => {
  await page.getByTestId("mode-net-billing").click();
  await page.getByTestId("mode-net-billing").click();
  await page.locator(".settings-grid input").nth(1).fill("6");
  await page.locator(".settings-grid input").nth(2).fill("3");
  await page.getByTestId("confirm-tariffs").check();
  await page.getByLabel("State or union territory").selectOption({ label: "Gujarat" });
  await expect(page.getByText(/Confirm location change/)).toBeVisible();
  await page.getByRole("button", { name: /Clear history and change location/ }).click();
  await expect(page.getByLabel("State or union territory")).toHaveValue("gujarat");
  await expect(page.getByTestId("confirm-tariffs")).toHaveCount(0);
  await expect(page.locator("#month-3")).toHaveCount(0);
});

test("provider change cannot reuse previously confirmed net-billing tariffs", async ({ page }) => {
  await page.getByTestId("mode-net-billing").click();
  await page.getByTestId("mode-net-billing").click();
  await page.locator(".settings-grid input").nth(1).fill("6");
  await page.locator(".settings-grid input").nth(2).fill("3");
  await page.getByTestId("confirm-tariffs").check();
  await page.getByLabel("Electricity provider").fill("Different Utility");
  await expect(page.getByText("Unable to verify safely")).toBeVisible();
  await expect(page.getByText(/explicit confirmation.*tariffs/i)).toBeVisible();
});

test("exports and imports a validated synthetic JSON workspace", async ({ page }) => {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON workspace" }).click();
  await expect((await download).suggestedFilename()).toBe("credittrail-workspace.json");
  await page.getByLabel("State or union territory").selectOption({ label: "Gujarat" });
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "synthetic-workspace.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 2, regionId: "west-bengal", provider: "Synthetic DISCOM", audit: {
      mode: "net-metering", initialCredit: 0, timeOfDay: false,
      periods: [{ month: "2026-01", importedKwh: 10, exportedKwh: 25, reportedClosingCredit: 15 }],
    }})),
  });
  await expect(page.getByText("Imported your locally selected workspace.")).toBeVisible();
  await expect(page.getByLabel("State or union territory")).toHaveValue("west-bengal");
  await expect(page.locator("#month-0")).toHaveValue("2026-01");
});

test("restores continuity warning and redaction default after workspace reload", async ({ page }) => {
  const restoredWorkspace = {
    version: 2,
    regionId: "west-bengal",
    provider: "Synthetic DISCOM",
    continuityWarning: "Unresolved continuity discrepancy: bill-reported opening credit 999 differs from preceding calculated carry 15. Both values are preserved; investigate the source bill and billing continuity.",
    audit: { mode: "net-metering", initialCredit: 0, timeOfDay: false, periods: [
      { month: "2026-01", importedKwh: 10, exportedKwh: 25, reportedOpeningCredit: 0, reportedClosingCredit: 15 },
      { month: "2026-02", importedKwh: 10, exportedKwh: 10, reportedOpeningCredit: 999, reportedClosingCredit: null },
    ] },
  };
  await page.evaluate((workspace) => localStorage.setItem("credittrail-india-workspace-v2", JSON.stringify(workspace)), restoredWorkspace);
  await page.waitForTimeout(250);
  await page.reload();
  await expect(page.getByTestId("continuity-warning")).toContainText("bill-reported opening credit 999");
  await expect(page.getByText("Opening credit").first()).toBeVisible();
  await expect(page.getByLabel("Redact source text in every report export")).toBeChecked();
  const reportDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Export JSON evidence" }).click();
  const report = JSON.parse(await readFile(await (await reportDownload).path()!, "utf8"));
  expect(JSON.stringify(report)).not.toContain("ACTIVE SOURCE");
  const workspaceDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Export JSON workspace" }).click();
  const workspace = JSON.parse(await readFile(await (await workspaceDownload).path()!, "utf8"));
  expect(workspace.audit.periods[1].reportedOpeningCredit).toBe(999);
  expect(workspace.continuityWarning).toContain("bill-reported opening credit 999");
});

test("shows insufficient data when every reported closing balance is missing", async ({ page }) => {
  for (const input of await page.locator('input[id^="reported-"]').all()) await input.fill("");
  await expect(page.getByText("Insufficient reported closing balances")).toBeVisible();
  await expect(page.getByText("No mismatches among reported values")).toHaveCount(0);
});

test("remains usable at a 360px mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.getByRole("link", { name: /Open free audit/ })).toBeVisible();
  await page.getByLabel("State or union territory").selectOption({ label: "Delhi" });
  await page.getByRole("button", { name: /Clear history and change location/ }).click();
  await expect(page.locator(".coverage-box strong")).toContainText("local rules not verified");
  await expect(page.locator("body")).toHaveCSS("overflow-x", "visible");
});

test("downloads a month-by-month evidence report with limitations", async ({ page }) => {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download text report" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("credittrail-evidence-report.txt");
  const path = await file.path();
  const text = await readFile(path!, "utf8");
  expect(text).toContain("MONTH-BY-MONTH CALCULATION");
  expect(text).toContain("Regulatory coverage");
  expect(text).toContain("not a utility-certified audit");
  expect(text).toContain("2026-01");
});

test("downloads clearly fictional sample bill PDFs", async ({ page }) => {
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Normal net metering PDF" }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("credittrail-synthetic-normal.pdf");
  const pdfBytes = await readFile((await download.path())!);
  expect(pdfBytes.subarray(0, 8).toString("ascii")).toBe("%PDF-1.4");
  const pdfText = pdfBytes.toString("latin1");
  expect(pdfText).toContain("CREDITTRAIL FICTIONAL DEMONSTRATION BILL");
  expect(pdfText).toContain("Energy Imported: 200 kWh");
  expect(pdfText).toContain("Closing Energy Credit: 120 kWh");
});

test("retains PDF evidence after reload and supports consecutive multi-month imports", async ({ page }) => {
  await page.evaluate(() => localStorage.removeItem("credittrail-india-workspace-v2")); await page.reload(); await page.waitForTimeout(500);
  const upload = async (month: string, opening: string, closing: string) => {
    await page.locator('[data-testid="pdf-upload"]').setInputFiles({ name: `${month}.pdf`, mimeType: "application/pdf", buffer: syntheticPdf(`CreditTrail Synthetic Net Metering Statement | Billing Period: ${month} | Energy Imported: 200 kWh | Energy Exported: 320 kWh | Opening Energy Credit: ${opening} kWh | Closing Energy Credit: ${closing} kWh | Credit Unit: kWh`) });
    await page.getByTestId("pdf-opening").fill(opening); await page.getByTestId("pdf-unit").selectOption("kWh"); await page.getByTestId("confirm-pdf").click();
    const notice = await page.getByRole("status").textContent(); const carry = notice?.match(/closing credit \(([-\d.]+)/)?.[1];
    if (carry) { await page.getByTestId("pdf-opening").fill(carry); await page.getByTestId("confirm-pdf").click(); }
    await expect(page.getByRole("status")).toContainText("Confirmed imported fields");
  };
  await upload("May 2026", "0", "120");
  await expect(page.locator("#month-4")).toHaveValue("2026-05");
  await upload("June 2026", "120", "180");
  await page.reload(); await page.waitForTimeout(500); await expect(page.locator("#month-4")).toHaveValue("2026-05"); await expect(page.locator("#month-5")).toHaveValue("2026-06");
  const downloadEvent = page.waitForEvent("download"); await page.getByRole("button", { name: "Export JSON evidence" }).click();
  const download = await downloadEvent; const text = await readFile(await download.path()!, "utf8"); expect(text.match(/"month"/g)?.length).toBeGreaterThan(5);
});

test("rejects mode changes and inconsistent carry-forward without changing history", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({ name: "billing.pdf", mimeType: "application/pdf", buffer: syntheticPdf("CreditTrail Synthetic Net Billing Statement | Bill Month: May 2026 | Grid Import Energy: 2 kWh | Solar Export Energy: 4 kWh | Opening Monetary Credit: 10 INR | Closing Monetary Credit: 20 INR | Credit Unit: INR") });
  await page.getByTestId("pdf-unit").selectOption("INR"); await page.getByTestId("confirm-pdf").click();
  await expect(page.getByRole("status")).toContainText("different metering mode"); await expect(page.locator("#month-4")).toHaveCount(0);
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({ name: "bad-carry.pdf", mimeType: "application/pdf", buffer: syntheticPdf("CreditTrail Synthetic Net Metering Statement | Billing Period: May 2026 | Energy Imported: 2 kWh | Energy Exported: 4 kWh | Opening Energy Credit: 999 kWh | Closing Energy Credit: 2 kWh | Credit Unit: kWh") });
  await page.getByTestId("pdf-opening").fill("999"); await page.getByTestId("pdf-unit").selectOption("kWh"); await page.getByTestId("confirm-pdf").click();
  await expect(page.getByTestId("continuity-warning")).toContainText("differs from preceding calculated carry");
  await expect(page.locator("#month-4")).toHaveValue("2026-05");
});

test("invalidates source evidence after a related manual edit", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({ name: "evidence.pdf", mimeType: "application/pdf", buffer: syntheticPdf("CreditTrail Synthetic Net Metering Statement | Billing Period: May 2026 | Energy Imported: 2 kWh | Energy Exported: 4 kWh | Opening Energy Credit: 20 kWh | Closing Energy Credit: 22 kWh | Credit Unit: kWh") });
  await page.getByTestId("pdf-opening").fill("20"); await page.getByTestId("pdf-unit").selectOption("kWh"); await page.getByTestId("confirm-pdf").click();
  await page.locator("#in-4").fill("999");
  const downloadEvent = page.waitForEvent("download"); await page.getByRole("button", { name: "Download text report" }).click();
  const download = await downloadEvent; const text = await readFile(await download.path()!, "utf8"); expect(text).not.toContain("Energy Imported: 2 kWh");
});

test("uploads a synthetic PDF, allows correction, and reconciles only after confirmation", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({
    name: "synthetic-net-metering.pdf", mimeType: "application/pdf",
    buffer: syntheticPdf("CreditTrail Synthetic Net Metering Statement | Billing Period: May 2026 | Energy Imported: 200 kWh | Energy Exported: 320 kWh | Opening Energy Credit: 0 kWh | Closing Energy Credit: 120 kWh | Credit Unit: kWh"),
  });
  await expect(page.getByTestId("pdf-review")).toBeVisible();
  await expect(page.getByTestId("pdf-review")).toContainText("Page 1:");
  await expect(page.getByText(/review guidance, not proof/)).toBeVisible();
  await page.getByTestId("pdf-imported").fill("210");
  await page.getByTestId("pdf-opening").fill("20");
  await page.getByTestId("pdf-unit").selectOption("kWh");
  await page.getByTestId("confirm-pdf").click();
  await expect(page.getByRole("status")).toContainText("Confirmed imported fields");
  await expect(page.locator("#month-0")).toHaveValue("2026-01");
  await expect(page.locator("#month-4")).toHaveValue("2026-05");
  await expect(page.locator("#in-4")).toHaveValue("210");
  const evidenceDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON evidence" }).click();
  const evidencePath = await (await evidenceDownload).path();
  expect(evidencePath).not.toBeNull();
  const evidenceText = await readFile(evidencePath!, "utf8");
  expect(evidenceText).toContain('"sourcePage"');
  expect(evidenceText).toContain('"parserId"');
});

test("rejects an unsupported or scanned-style PDF without changing the workspace", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({
    name: "unsupported.pdf", mimeType: "application/pdf",
    buffer: syntheticPdf("A bill image with no supported labeled fields"),
  });
  await expect(page.getByTestId("pdf-review")).toContainText("does not match one of the supported synthetic layouts");
  await expect(page.locator("#month-0")).toHaveValue("2026-01");
});

test("requires explicit confirmation before replacing a duplicate month", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({
    name: "duplicate-month.pdf", mimeType: "application/pdf",
    buffer: syntheticPdf("CreditTrail Synthetic Net Metering Statement | Billing Period: January 2026 | Energy Imported: 1 kWh | Energy Exported: 2 kWh | Opening Energy Credit: 0 kWh | Closing Energy Credit: 1 kWh | Credit Unit: kWh"),
  });
  await page.getByTestId("pdf-imported").fill("3");
  await page.getByTestId("pdf-opening").fill("0");
  await page.getByTestId("pdf-unit").selectOption("kWh");
  await page.getByTestId("confirm-pdf").click();
  await expect(page.getByRole("status")).toContainText("already exists");
  await page.getByTestId("confirm-pdf").click();
  await expect(page.getByRole("status")).toContainText("Confirmed imported fields");
  await expect(page.locator("#in-0")).toHaveValue("3");
  await expect(page.locator("#month-1")).toHaveValue("2026-02");
});

test("redacts active and invalidated evidence in reports without mutating workspace", async ({ page }) => {
  const oldSecret = "OLD_REF";
  const newSecret = "NEW_REF";

  // Always confirm the required fields explicitly. A PDF parser may leave some
  // fields blank when a layout contains extra text or unfamiliar labels.
  const importBill = async (
    filename: string, month: string, opening: string, closing: string, secret: string,
  ) => {
    const displayMonth = month === "2026-05" ? "May 2026" : "June 2026";
    const pdfText =
      `CreditTrail Synthetic Net Metering Statement | Confidential customer reference: ${secret}` +
      ` | Billing Period: ${displayMonth}` +
      ` | Energy Imported: 2 kWh | Energy Exported: 4 kWh` +
      ` | Opening Energy Credit: ${opening} kWh` +
      ` | Closing Energy Credit: ${closing} kWh | Credit Unit: kWh`;

    await page.getByTestId("pdf-upload").setInputFiles({
      name: filename,
      mimeType: "application/pdf",
      buffer: syntheticPdf(pdfText),
    });
    await expect(page.getByTestId("pdf-review")).toBeVisible();
    await page.getByTestId("pdf-mode").selectOption("net-metering");
    await page.getByTestId("pdf-unit").selectOption("kWh");
    await page.getByTestId("pdf-month").fill(month);
    await page.getByTestId("pdf-imported").fill("2");
    await page.getByTestId("pdf-exported").fill("4");
    await page.getByTestId("pdf-opening").fill(opening);
    await page.getByTestId("pdf-closing").fill(closing);
    await page.getByTestId("confirm-pdf").click();
    await expect(page.getByRole("status")).toContainText("Confirmed imported fields");
  };

  const exportJson = async (buttonName: string) => {
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: buttonName }).click();
    const download = await downloadEvent;
    return JSON.parse(await readFile((await download.path())!, "utf8"));
  };

  // Jan-Apr are in the demo. May is consecutive, and later editing it
  // must invalidate the associated imported source evidence.
  await importBill("previous.pdf", "2026-05", "20", "22", oldSecret);
  await page.locator("#in-4").fill("3");

  // June remains active source evidence. Its mismatched opening balance
  // must remain visible as a warning, but must not stop the import.
  await importBill("current.pdf", "2026-06", "999", "2", newSecret);
  await expect(page.getByTestId("continuity-warning")).toBeVisible();

  // Reports redact by default; the workspace backup remains the full-data path.
  const rawReport = await exportJson("Export JSON evidence");
  expect(rawReport.pdfEvidence.length).toBeGreaterThan(0);
  expect(rawReport.invalidatedPdfEvidence.length).toBeGreaterThan(0);
  await expect(page.getByLabel("Redact source text in every report export")).toBeChecked();
  const redactedReport = await exportJson("Export JSON evidence");
  expect(JSON.stringify(redactedReport)).not.toContain(oldSecret);
  expect(JSON.stringify(redactedReport)).not.toContain(newSecret);
  for (const entry of [
    ...redactedReport.pdfEvidence,
    ...redactedReport.invalidatedPdfEvidence,
  ]) {
    expect(entry.sourceText).toBe("[redacted]");
  }

  const workspaceDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Export JSON workspace" }).click();
  const workspace = JSON.parse(await readFile(await (await workspaceDownload).path()!, "utf8"));
  expect(JSON.stringify(workspace.pdfEvidence)).not.toContain("[redacted]");

  await page.getByLabel("Redact source text in every report export").uncheck();
  const rawAgain = await exportJson("Export JSON evidence");
  expect(rawAgain.pdfEvidence.some((entry: { sourceText: string }) => entry.sourceText !== "[redacted]")).toBe(true);
  expect(rawAgain.invalidatedPdfEvidence.some((entry: { sourceText: string }) => entry.sourceText !== "[redacted]")).toBe(true);
});

test("Reset demo clears imported evidence and continuity state across reload", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({ name: "reset-warning.pdf", mimeType: "application/pdf", buffer: syntheticPdf("CreditTrail Synthetic Net Metering Statement | Billing Period: May 2026 | Energy Imported: 2 kWh | Energy Exported: 4 kWh | Opening Energy Credit: 999 kWh | Closing Energy Credit: 2 kWh | Credit Unit: kWh") });
  await expect(page.getByTestId("pdf-review")).toBeVisible(); await page.getByTestId("pdf-opening").fill("999"); await page.getByTestId("pdf-unit").selectOption("kWh"); await page.getByTestId("confirm-pdf").click();
  await expect(page.getByTestId("continuity-warning")).toBeVisible();
  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.getByTestId("continuity-warning")).toHaveCount(0); await expect(page.getByTestId("pdf-review")).toHaveCount(0); await expect(page.locator("#month-0")).toHaveValue("2026-01"); await expect(page.locator("#month-3")).toHaveValue("2026-04");
  const evidenceDownload = page.waitForEvent("download"); await page.getByRole("button", { name: "Export JSON evidence" }).click(); const evidence = await readFile(await (await evidenceDownload).path()!, "utf8"); expect(evidence).toContain('"pdfEvidence": []'); expect(evidence).not.toContain("continuity-warning");
  await page.reload(); await expect(page.getByTestId("continuity-warning")).toHaveCount(0); await expect(page.locator("#month-3")).toHaveValue("2026-04");
});

test("rejects a non-consecutive imported month without changing history", async ({ page }) => {
  await page.locator('[data-testid="pdf-upload"]').setInputFiles({
    name: "out-of-order.pdf", mimeType: "application/pdf",
    buffer: syntheticPdf("CreditTrail Synthetic Net Metering Statement | Billing Period: June 2026 | Energy Imported: 1 kWh | Energy Exported: 2 kWh | Closing Energy Credit: 1 kWh | Credit Unit: kWh"),
  });
  await page.getByTestId("pdf-opening").fill("20");
  await page.getByTestId("pdf-unit").selectOption("kWh");
  await page.getByTestId("confirm-pdf").click();
  await expect(page.getByRole("status")).toContainText("not consecutive");
  await expect(page.locator("#month-0")).toHaveValue("2026-01");
  await expect(page.locator("#month-4")).toHaveCount(0);
});
