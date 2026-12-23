// Night Crew: Omega agents work a boring maintenance chore overnight.
// docs-fixer: broken links, anchors, env drift, with verified patches.
// dependency-risk: lockfile inventory, advisories, deprecated, semver risk.
// sonar-reader: reads SonarQube results and acts, safe issues go to Tirion.
// Every code change is handed to Tirion (runs/tirion/), nothing is marked
// merge-ready until the SonarQube gate passes, refusals are reported.
// Each step is an Omega governed command with a receipt. Checkpoint after
// every step: kill mid-job, restart, finished steps are skipped.
import { defineHarness } from "@future-agi/omega-sdk";
import { appendFileSync, mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadState, saveState } from "./state.js";
import { loadConfig } from "./config.js";
import { loadAllFindings } from "./findings.js";
import { buildMorningReport } from "./report.js";
import { safeGate } from "./sonar.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = loadConfig(process.env, root);
mkdirSync(cfg.runsDir, { recursive: true });
const statePath = process.env.STATE_PATH ? resolve(process.env.STATE_PATH) : join(cfg.runsDir, "state.json");
const logPath = join(cfg.runsDir, `run-${new Date().toISOString().slice(0, 10)}.log`);
const AGENTS = ["docs-fixer", "dependency-risk", "sonar-reader"];
const PHASES = ["scan", "diagnose", "patch-and-verify"];

function log(event, data = {}) {
  const line = JSON.stringify({ at: new Date().toISOString(), event, ...data });
  appendFileSync(logPath, line + "\n");
  console.log(line);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const state = loadState(statePath);
const resumed = state.startedAt !== null && (state.cycles.length > 0 || state.completedSteps.length > 0);
if (!state.startedAt) state.startedAt = new Date().toISOString();
const deadline = Date.parse(state.startedAt) + cfg.durationMs;
log(resumed ? "resumed-from-checkpoint" : "shift-started", {
  startedAt: state.startedAt, cyclesDone: state.cycles.length, targetRepo: cfg.targetRepo,
  intervalMs: cfg.intervalMs, durationMs: cfg.durationMs, deadline: new Date(deadline).toISOString(),
});
saveState(statePath, state);

function regenerateReport() {
  const { findings, patches } = loadAllFindings(cfg.runsDir);
  let sonarGate = "UNKNOWN", sonarSource = "not read yet", handoffs = [];
  // Latest sonar artefact, any cycle.
  try {
    const files = readdirSync(join(cfg.runsDir, "findings")).filter((n) => n.startsWith("sonar-reader-")).sort();
    if (files.length) {
      const data = JSON.parse(readFileSync(join(cfg.runsDir, "findings", files[files.length - 1]), "utf8"));
      sonarGate = safeGate(data.sonarGate); sonarSource = data.sonarSource || sonarSource;
    }
    const all = readdirSync(join(cfg.runsDir, "findings")).filter((n) => n.endsWith(".json"));
    const seen = new Set();
    for (const name of all) {
      const data = JSON.parse(readFileSync(join(cfg.runsDir, "findings", name), "utf8"));
      for (const h of data.handoffs || []) if (!seen.has(h.file)) { seen.add(h.file); handoffs.push(h); }
    }
  } catch { /* no findings yet */ }
  const testsPassed = process.env.TESTS_PASSED === undefined ? null : process.env.TESTS_PASSED === "1";
  const { markdown, outcome } = buildMorningReport({ findings, patches, state, sonarGate, sonarSource, handoffs, testsPassed });
  writeFileSync(join(cfg.runsDir, "morning-report.md"), markdown);
  return outcome;
}

const harness = await defineHarness({ name: "night-shift-crew", rootDir: join(root, ".omega", "crew"), sandbox: "local" }).start();
try {
  while (Date.now() < deadline) {
    const cycle = state.cycles.length;
    const phase = PHASES[Math.min(cycle, PHASES.length - 1)];
    const cycleRecord = { cycle, phase, startedAt: new Date().toISOString(), agents: {} };
    for (const agent of AGENTS) {
      const stepId = `cycle-${cycle}:${agent}`;
      if (state.completedSteps.includes(stepId)) { log("step-skipped-already-done", { stepId }); continue; }
      log("agent-step-started", { stepId, agent, phase });
      const result = await harness.runGovernedCommand({
        command: process.execPath,
        args: [join(root, "src", "agent-step.js"), agent, cfg.targetRepo, cfg.runsDir, String(cycle)],
        label: stepId,
      });
      const receipt = result.receipt?.status ?? "unknown";
      cycleRecord.agents[agent] = { receipt, finishedAt: new Date().toISOString(), artefacts: [`findings/${agent}-cycle-${cycle}.json`] };
      state.completedSteps.push(stepId);
      saveState(statePath, state);
      log("agent-step-finished", { stepId, agent, receipt, artefacts: cycleRecord.agents[agent].artefacts });
      if (cfg.stepDelayMs > 0) await sleep(cfg.stepDelayMs);
    }
    cycleRecord.finishedAt = new Date().toISOString();
    state.cycles.push(cycleRecord);
    saveState(statePath, state);
    const outcome = regenerateReport();
    log("cycle-finished", { cycle, phase, totalCycles: state.cycles.length, outcome: outcome.line });
    const wait = Math.min(cfg.intervalMs, Math.max(0, deadline - Date.now()));
    if (wait > 0 && Date.now() + wait < deadline) await sleep(wait);
    else if (wait > 0 && cycle === 0 && cfg.durationMs <= cfg.intervalMs) break;
  }
} finally {
  await harness.stop();
}
regenerateReport();
log("shift-finished", { cycles: state.cycles.length, startedAt: state.startedAt });
