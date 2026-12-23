// Backward compatible wrappers. Real work lives in docs-fixer.js and dep-risk.js.
import { scanDocs } from "./docs-fixer.js";
import { scanDeps } from "./dep-risk.js";
export function checkDocsDrift(root) {
  return scanDocs(root).map((f) => ({ level: f.severity === "high" || f.severity === "critical" ? "error" : "warn", check: f.kind, detail: f.title }));
}
export async function checkDependencies(root, fetchFn = fetch) {
  const { findings, inventory } = await scanDeps(root, { fetchFn });
  const flagged = new Set(findings.map((f) => f.title.split(" ")[0]));
  const out = findings.map((f) => ({ level: f.kind === "registry-error" ? "warn" : "info", check: f.kind, detail: f.title }));
  for (const item of inventory.filter((i) => i.direct && !flagged.has(i.name)))
    out.push({ level: "ok", check: "dep-current", detail: `${item.name} ${item.version} is latest` });
  return out;
}
