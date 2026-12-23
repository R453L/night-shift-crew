import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDocsDrift, checkDependencies } from "../src/checks.js";
import { loadState, saveState } from "../src/state.js";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("docs drift finds no errors in this repo", () => {
  const findings = checkDocsDrift(new URL("..", import.meta.url).pathname);
  assert.equal(findings.filter((f) => f.level === "error").length, 0, JSON.stringify(findings));
});
test("dependency check reports current or outdated, never crashes offline", async () => {
  const fakeFetch = async () => ({ ok: true, json: async () => ({ version: "1.9.0" }) });
  const findings = await checkDependencies(new URL("..", import.meta.url).pathname, fakeFetch);
  assert.ok(findings.length >= 3);
  assert.ok(findings.every((f) => f.level === "ok"));
});
test("checkpoint round-trips and resumes", () => {
  const path = join(mkdtempSync(join(tmpdir(), "ns-")), "state.json");
  saveState(path, { startedAt: "2026-12-23T00:00:00Z", cycles: [{}], completedSteps: ["cycle-0:docs-drift"] });
  const loaded = loadState(path);
  assert.deepEqual(loaded.completedSteps, ["cycle-0:docs-drift"]);
});
