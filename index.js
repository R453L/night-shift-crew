// Night Shift crew: two Omega agents work a boring chore overnight.
// Agent 1 (docs-drift): README links, undocumented scripts and env vars.
// Agent 2 (dependency-watch): pinned deps vs npm registry latest.
// Each step runs as an Omega governed command with a receipt. Progress is
// checkpointed to runs/state.json after every step, so killing the process
// mid-job and restarting resumes at the next unfinished step (pull-the-plug).
import { defineHarness } from "@future-agi/omega-sdk";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadState, saveState } from "./state.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const runsDir = join(root, "runs");
mkdirSync(runsDir, { recursive: true });
const statePath = join(runsDir, "state.json");
const logPath = join(runsDir, `run-${new Date().toISOString().slice(0, 10)}.log`);
const intervalMs = Number(process.env.INTERVAL_MS ?? 5 * 60 * 1000);
const durationMs = Number(process.env.DURATION_MS ?? 6 * 60 * 60 * 1000);
const AGENTS = ["docs-drift", "dependency-watch"];

function log(event, data = {}) {
  const line = JSON.stringify({ at: new Date().toISOString(), event, ...data });
  appendFileSync(logPath, line + "\n");
  console.log(line);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const state = loadState(statePath);
const resumed = state.startedAt !== null && state.cycles.length > 0;
if (!state.startedAt) state.startedAt = new Date().toISOString();
const deadline = Date.parse(state.startedAt) + durationMs;
log(resumed ? "resumed-from-checkpoint" : "shift-started", {
  startedAt: state.startedAt, cyclesDone: state.cycles.length,
  intervalMs, durationMs, deadline: new Date(deadline).toISOString(),
});
saveState(statePath, state);

const harness = await defineHarness({ name: "night-shift-crew", rootDir: join(root, ".omega", "crew"), sandbox: "local" }).start();
try {
  while (Date.now() < deadline) {
    const cycle = state.cycles.length;
    const cycleRecord = { cycle, startedAt: new Date().toISOString(), agents: {} };
    for (const agent of AGENTS) {
      const stepId = `cycle-${cycle}:${agent}`;
      if (state.completedSteps.includes(stepId)) {
        log("step-skipped-already-done", { stepId });
        continue;
      }
      log("agent-step-started", { stepId, agent });
      const result = await harness.runGovernedCommand({
        command: process.execPath,
        args: [join(root, "src", "agent-step.js"), agent, root],
        label: stepId,
      });
      const receipt = result.receipt?.status ?? "unknown";
      cycleRecord.agents[agent] = { receipt, finishedAt: new Date().toISOString() };
      state.completedSteps.push(stepId);
      saveState(statePath, state); // checkpoint after every step
      log("agent-step-finished", { stepId, agent, receipt });
    }
    cycleRecord.finishedAt = new Date().toISOString();
    state.cycles.push(cycleRecord);
    saveState(statePath, state);
    writeMorningReport(state);
    log("cycle-finished", { cycle, totalCycles: state.cycles.length });
    const wait = Math.min(intervalMs, Math.max(0, deadline - Date.now()));
    if (wait > 0 && Date.now() + wait < deadline + intervalMs) await sleep(wait);
  }
} finally {
  await harness.stop();
}
writeMorningReport(state);
log("shift-finished", { cycles: state.cycles.length, startedAt: state.startedAt });

function writeMorningReport(s) {
  const lines = [
    "# Morning report: Night Shift crew",
    "",
    `Shift started: ${s.startedAt}`,
    `Cycles completed: ${s.cycles.length}`,
    `Agent steps completed: ${s.completedSteps.length} (none repeated after restart)`,
    "",
    "What the crew did: every cycle, docs-drift checked README links,",
    "undocumented scripts and env vars; dependency-watch compared pinned",
    "dependencies with the npm registry latest. Each step ran as an Omega",
    "governed command and left a receipt in the run log.",
    "",
    "Honest notes: findings detail is in runs/ logs. If a cycle shows a",
    "receipt other than passed, that step needs a human look.",
    "",
  ];
  writeFileSync(join(runsDir, "morning-report.md"), lines.join("\n"));
}
