// One agent step, run as an Omega governed command.
// Usage: node src/agent-step.js <agent> <targetRepo> <runsDir> <cycle>
// Persists findings JSON and patch files, prints a summary with artefact paths.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { runDocsFixer } from "./docs-fixer.js";
import { runDepRisk } from "./dep-risk.js";
import { runSonarReader, safeGate } from "./sonar.js";
import { saveFindings } from "./findings.js";
import { tirionHandoffs } from "./tirion.js";

const [agentRaw, targetArg, runsArg, cycleArg, tirionArg, sonarArg] = process.argv.slice(2);
let tirionOpts = {}, sonarOpts = {};
try { tirionOpts = tirionArg ? JSON.parse(tirionArg) : {}; } catch { tirionOpts = {}; }
try { sonarOpts = sonarArg ? JSON.parse(sonarArg) : {}; } catch { sonarOpts = {}; }
// Omega governed commands do not inherit parent env: sonar config arrives
// by argv, same as Tirion config. Only non-secret identifiers travel here.
if (!sonarOpts.projectKey && process.env.SONAR_PROJECT_KEY) sonarOpts.projectKey = process.env.SONAR_PROJECT_KEY;
const agent = { "docs-drift": "docs-fixer", "dependency-watch": "dependency-risk" }[agentRaw] || agentRaw;
const target = resolve(targetArg || process.cwd());
const runsDir = resolve(runsArg || join(process.cwd(), "runs"));
const cycle = Number(cycleArg || 0);

let result;
if (agent === "docs-fixer") result = runDocsFixer(target);
else if (agent === "dependency-risk") result = await runDepRisk(target, { timeoutMs: Number(process.env.REGISTRY_TIMEOUT_MS || 5000) });
else if (agent === "sonar-reader") result = await runSonarReader(target, sonarOpts);
else { console.error(`unknown agent ${agentRaw}`); process.exit(2); }

mkdirSync(join(runsDir, "patches"), { recursive: true });
for (const p of result.patches || []) writeFileSync(join(runsDir, "patches", p.name), p.content);
const handoffs = tirionHandoffs(runsDir, result.patches || [], result.findings || [], target, tirionOpts);
const payload = { ...result, provenance: "live-cycle", patches: (result.patches || []).map(({ content, ...rest }) => rest), handoffs, cycle, at: new Date().toISOString(), target };
const findingsPath = saveFindings(runsDir, agent, cycle, payload);
console.log(JSON.stringify({
  agent, cycle, findings: result.findings.length,
  bySeverity: result.findings.reduce((a, f) => ((a[f.severity] = (a[f.severity] || 0) + 1), a), {}),
  patches: (result.patches || []).map((p) => ({ name: p.name, verified: p.verified })),
  sonarGate: result.sonarGate ? safeGate(result.sonarGate) : undefined,
  findingsPath, handoffs: handoffs.map((h) => h.file),
}));
