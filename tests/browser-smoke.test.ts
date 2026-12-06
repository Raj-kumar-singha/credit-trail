import test from "node:test";
import assert from "node:assert/strict";

test("running app serves the CreditTrail workspace shell", async () => {
  const response = await fetch("http://localhost:3000");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /CreditTrail/);
  assert.match(html, /workspace/);
});
