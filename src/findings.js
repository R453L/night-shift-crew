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
// Latest artefact per agent, ordered by numeric cycle. Lexical filename
// sort would rank cycle-9 above cycle-17 and resurrect stale findings,
// patches and Tirion handoffs in the morning report.
export function loadLatestArtefacts(runsDir) {
  const dir = join(runsDir, "findings");
  const latest = new Map();
  if (!existsSync(dir)) return latest;
  const cycleOf = (name, data) => {
    if (typeof data?.cycle === "number") return data.cycle;
    const m = name.match(/-cycle-(\d+)\.json$/);
    return m ? Number(m[1]) : -1;
  };
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    try {
      const data = JSON.parse(readFileSync(join(dir, name), "utf8"));
      // Manual/out-of-band artefacts never outrank live cycles. A manual
      // cycle-99 probe once froze stale findings into every report.
      if (data.provenance === "manual" || data.manual === true) continue;
      const cycle = cycleOf(name, data);
      if (!latest.has(data.agent) || cycle >= latest.get(data.agent).cycle)
        latest.set(data.agent, { ...data, cycle });
    } catch { /* ignore partial artefact, honesty section covers receipts */ }
  }
  return latest;
}
export function loadAllFindings(runsDir) {
  const findings = [], patches = [], handoffs = [];
  for (const data of loadLatestArtefacts(runsDir).values()) {
    findings.push(...(data.findings || []));
    patches.push(...(data.patches || []));
    handoffs.push(...(data.handoffs || []));
  }
  const patchByName = new Map(patches.map((p) => [p.name, p]));
  const handoffByFile = new Map(handoffs.map((h) => [h.file, h]));
  return { findings: dedupeFindings(findings), patches: [...patchByName.values()], handoffs: [...handoffByFile.values()] };
}
