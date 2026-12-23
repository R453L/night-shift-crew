import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

export const SEVERITY_WEIGHT = { critical: 100, high: 80, medium: 55, low: 30, info: 10 };
export const KIND_WEIGHT = {
  "security-advisory": 50, deprecated: 40, "major-update": 30,
  "broken-link": 28, "broken-anchor": 24, "env-missing-example": 22,
  "minor-update": 15, "patch-update": 10, "env-undocumented": 8,
  "script-undocumented": 6, "env-unused-example": 4, "registry-error": 12,
};

export function findingId(agent, kind, key) {
  return `${agent}:${kind}:${String(key).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}
export function rankScore(f) {
  return (SEVERITY_WEIGHT[f.severity] || 0) + (KIND_WEIGHT[f.kind] || 0) + (f.direct ? 5 : 0) + Math.round((f.confidence || 0) * 5);
}
export function rankFindings(findings) {
  return [...findings].sort((a, b) => rankScore(b) - rankScore(a) || a.id.localeCompare(b.id));
}
export function dedupeFindings(findings) {
  const byId = new Map();
  for (const f of findings) byId.set(f.id, f);
  return rankFindings([...byId.values()]);
}
export function saveFindings(runsDir, agent, cycle, payload) {
  const dir = join(runsDir, "findings");
  mkdirSync(dir, { recursive: true });
  const path = join(dir, `${agent}-cycle-${cycle}.json`);
  writeFileSync(path, JSON.stringify(payload, null, 2) + "\n");
  return path;
}
export function loadAllFindings(runsDir) {
  const dir = join(runsDir, "findings");
  if (!existsSync(dir)) return { findings: [], patches: [] };
  const latest = new Map();
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    try {
      const data = JSON.parse(readFileSync(join(dir, name), "utf8"));
      latest.set(data.agent, data);
    } catch { /* ignore partial artefact, honesty section covers receipts */ }
  }
  const findings = [], patches = [];
  for (const data of latest.values()) { findings.push(...(data.findings || [])); patches.push(...(data.patches || [])); }
  const patchByName = new Map(patches.map((p) => [p.name, p]));
  return { findings: dedupeFindings(findings), patches: [...patchByName.values()] };
}
