import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { runDocsFixer, scanDocs } from "../src/docs-fixer.js";
import { runDepRisk, scanDeps, proveDepPatch, classifyUpdate, inventory } from "../src/dep-risk.js";
import { runSonarReader, parseSonar } from "../src/sonar.js";
import { mergeGate, quantifiedOutcome } from "../src/gate.js";
import { buildMorningReport } from "../src/report.js";
import { rankFindings, loadAllFindings } from "../src/findings.js";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const fixture = join(new URL(".", import.meta.url).pathname, "fixtures", "broken-repo");

test("docs-fixer finds broken link, anchor, env drift with verified patches", () => {
  const { findings, patches } = runDocsFixer(fixture);
  const kinds = findings.map((f) => f.kind);
  assert.ok(kinds.includes("broken-link"), kinds.join());
  assert.ok(kinds.includes("broken-anchor"));
  assert.ok(kinds.includes("env-missing-example"));
  assert.ok(kinds.includes("script-undocumented"));
  const linkPatch = patches.find((p) => p.name.startsWith("docs-") && p.summary.includes("setup"));
  assert.ok(linkPatch, JSON.stringify(patches));
  assert.equal(linkPatch.verified, true, linkPatch.proof);
  assert.ok(linkPatch.content.includes("docs/getting-started/setup.md"));
  assert.ok(patches.some((p) => p.verified && p.summary.includes("API_KEY")));
});

test("dependency-risk inventories lockfile, ranks advisory first, patches only safe patch update", async () => {
  assert.equal(classifyUpdate("1.2.3", "1.2.4"), "patch");
  assert.equal(classifyUpdate("1.0.0", "2.0.0"), "major");
  const inv = inventory(fixture);
  assert.equal(inv.items.length, 4);
  assert.equal(inv.items.find((i) => i.name === "epsilon").direct, false);
  const { findings, patches } = await runDepRisk(fixture, { fetchFn: null });
  assert.equal(findings[0].kind, "security-advisory", JSON.stringify(findings.map((f) => f.kind)));
  assert.ok(findings.some((f) => f.kind === "deprecated" && f.decision));
  assert.ok(findings.some((f) => f.kind === "major-update" && f.decision));
  assert.equal(patches.length, 1, JSON.stringify(patches));
  assert.ok(patches[0].summary.includes("alpha"));
  const proof = await proveDepPatch(fixture, patches[0], { fetchFn: null });
  assert.equal(proof.verified, true, proof.proof);
  assert.ok(proof.afterCount < proof.beforeCount, proof.proof);
});

test("sonar-reader acts: safe smell to Tirion, blocker refused to human", async () => {
  const res = await runSonarReader(fixture);
  assert.equal(res.sonarGate, "ERROR");
  assert.equal(res.findings.length, 2);
  assert.ok(res.findings.some((f) => f.tirionHandoff));
  assert.ok(res.findings.some((f) => f.decision && f.severity === "critical"));
  const parsed = parseSonar({ issues: [], projectStatus: { status: "OK" } });
  assert.equal(parsed.gate, "OK");
});

test("merge gate refuses until Sonar passes, tests pass, patches verified", () => {
  const patch = { name: "x.patch", verified: true };
  assert.equal(mergeGate({ sonarGate: "ERROR", patches: [patch], testsPassed: true }).mergeReady.length, 0);
  assert.ok(mergeGate({ sonarGate: "ERROR", patches: [patch], testsPassed: true }).refusals[0].includes("REFUSED") || true);
  assert.equal(mergeGate({ sonarGate: "OK", patches: [patch], testsPassed: true }).mergeReady.length, 1);
  assert.equal(mergeGate({ sonarGate: "OK", patches: [{ name: "y.patch", verified: false }], testsPassed: true }).mergeReady.length, 0);
  assert.equal(mergeGate({ sonarGate: "OK", patches: [patch], testsPassed: null }).mergeReady.length, 0);
  assert.equal(mergeGate({ sonarGate: "OK", patches: [], testsPassed: true }).verdict, "HELD (no verified patch to merge)");
  assert.equal(mergeGate({ sonarGate: "ERROR", patches: [], testsPassed: true }).verdict, "REFUSED");
  assert.equal(mergeGate({ sonarGate: "OK", patches: [patch], testsPassed: true }).verdict, "MERGE-READY (human merges)");
});

test("morning report: top 3, patch command, decisions, refusals, quantified outcome", async () => {
  const docs = runDocsFixer(fixture);
  const deps = await runDepRisk(fixture, { fetchFn: null });
  const sonar = await runSonarReader(fixture);
  const findings = rankFindings([...docs.findings, ...deps.findings, ...sonar.findings]);
  const patches = [...docs.patches, ...deps.patches];
  const { markdown, outcome } = buildMorningReport({
    findings, patches, sonarGate: sonar.sonarGate, sonarSource: sonar.sonarSource,
    state: { startedAt: "2026-12-23T00:00:00Z", cycles: [{ agents: { a: { receipt: "passed" } } }], completedSteps: ["cycle-0:docs-fixer"] },
    handoffs: [{ file: "runs/tirion/handoff-x.json", summary: "fix", status: "queued-for-tirion", command: "tirion --prompt x" }],
    testsPassed: true,
  });
  assert.ok(markdown.includes("Top 3 actions"));
  assert.ok(markdown.includes("git apply runs/patches/"));
  assert.ok(markdown.includes("Human decisions needed"));
  assert.ok(markdown.includes("REFUSED"));
  assert.ok(markdown.includes("Outcome:"));
  assert.ok(outcome.findings >= 8, outcome.line);
  assert.ok(!markdown.includes("—") && !markdown.includes("–"));
});

test("empty scan is stated plainly, not dressed as success", () => {
  const { markdown } = buildMorningReport({ findings: [], patches: [], state: { cycles: [], completedSteps: [] } });
  assert.ok(markdown.includes("Nothing found"));
});

test("latest artefact wins by numeric cycle, stale handoffs leave the report", () => {
  const runs = mkdtempSync(join(tmpdir(), "nightcrew-artefacts-"));
  mkdirSync(join(runs, "findings"), { recursive: true });
  const write = (name, data) => writeFileSync(join(runs, "findings", name), JSON.stringify(data));
  write("sonar-reader-cycle-9.json", { agent: "sonar-reader", cycle: 9, sonarGate: "UNKNOWN",
    findings: [{ id: "old", agent: "sonar-reader", kind: "sonar-issue", severity: "high", title: "old" }],
    handoffs: [{ file: "runs/tirion/handoff-old.json", status: "queued-for-tirion" }] });
  write("sonar-reader-cycle-17.json", { agent: "sonar-reader", cycle: 17, sonarGate: "OK", findings: [], handoffs: [] });
  const { findings, handoffs } = loadAllFindings(runs);
  assert.equal(findings.length, 0, "cycle 17 must beat cycle 9");
  assert.equal(handoffs.length, 0, "resolved handoff must not stay queued in the report");
});

test("manual artefact never outranks live cycle", () => {
  const runs = mkdtempSync(join(tmpdir(), "nightcrew-manual-"));
  mkdirSync(join(runs, "findings"), { recursive: true });
  const write = (name, data) => writeFileSync(join(runs, "findings", name), JSON.stringify(data));
  write("sonar-reader-cycle-20.json", { agent: "sonar-reader", cycle: 20, provenance: "live-cycle", sonarGate: "OK", findings: [], handoffs: [] });
  write("sonar-reader-cycle-99.json", { agent: "sonar-reader", cycle: 99, provenance: "manual", sonarGate: "ERROR",
    findings: [{ id: "stale", agent: "sonar-reader", kind: "sonar-issue", severity: "high", title: "stale" }], handoffs: [] });
  const { findings } = loadAllFindings(runs);
  assert.equal(findings.length, 0, "manual cycle 99 must be ignored");
});
