import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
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
  await page.getByRole("button", { name: /Net billing/ }).click();
  await expect(page.locator(".unit-badge")).not.toContainText("kWh");
  await expect(page.getByText(/Opening credit \(/)).toBeVisible();
  await expect(page.getByText("Opening credit (kWh)")).toHaveCount(0);
});

test("shows an explicit warning for an unverified region", async ({ page }) => {
  await page.getByLabel("State or union territory").selectOption({ label: "Gujarat" });
  await expect(page.locator(".coverage-box strong")).toContainText("regulation not verified");
  await expect(page.locator(".coverage-box p")).toContainText("NOT verified");
  await expect(page.getByText("UNVERIFIED RULES")).toBeVisible();
});

test("exports and imports a validated synthetic JSON workspace", async ({ page }) => {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON workspace" }).click();
  await expect((await download).suggestedFilename()).toBe("credittrail-workspace.json");
  await page.getByLabel("State or union territory").selectOption({ label: "Gujarat" });
  await page.locator('input[type="file"]').setInputFiles({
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

test("remains usable at a 360px mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.getByRole("link", { name: /Open free audit/ })).toBeVisible();
  await page.getByLabel("State or union territory").selectOption({ label: "Delhi" });
  await expect(page.locator(".coverage-box strong")).toContainText("regulation not verified");
  await expect(page.locator("body")).toHaveCSS("overflow-x", "visible");
});
