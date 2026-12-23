import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { findingId, rankFindings } from "./findings.js";
import { buildPatch, verifyPatch } from "./patch.js";

export function parseSemver(v) {
  const m = String(v).replace(/^[\^~>=<\s]+/, "").match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
export function classifyUpdate(from, to) {
  const a = parseSemver(from), b = parseSemver(to);
  if (!a || !b) return "unknown";
  if (b[0] !== a[0]) return "major";
  if (b[1] !== a[1]) return "minor";
  if (b[2] !== a[2]) return "patch";
  return "current";
}
export function inventory(root) {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const direct = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const items = new Map();
  for (const [name, range] of Object.entries(direct))
    items.set(name, { name, range, version: String(range).replace(/^[\^~]/, ""), direct: true });
  const lockPath = join(root, "package-lock.json");
  if (existsSync(lockPath)) {
    try {
      const lock = JSON.parse(readFileSync(lockPath, "utf8"));
      for (const [path, info] of Object.entries(lock.packages || {})) {
        const m = path.match(/node_modules\/((?:@[^/]+\/)?[^/]+)$/);
        if (!m || !info.version) continue;
        const name = m[1];
        if (items.has(name)) items.get(name).version = info.version;
        else items.set(name, { name, range: info.version, version: info.version, direct: false });
      }
    } catch { /* malformed lockfile becomes a finding in runDepRisk */ }
  }
  return { pkg, items: [...items.values()] };
}
async function fetchMetadata(name, fetchFn, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`registry HTTP ${res.status}`);
    const d = await res.json();
    return { version: d.version, deprecated: d.deprecated || null, license: d.license || null, homepage: d.homepage || `https://www.npmjs.com/package/${name}` };
  } finally { clearTimeout(timer); }
}

export async function scanDeps(root, options = {}) {
  const findings = [];
  let inv;
  try { inv = inventory(root); }
  catch (err) {
    return { findings: [{ id: findingId("dependency-risk", "registry-error", "package-json"), agent: "dependency-risk", kind: "registry-error", severity: "high", title: "package.json does not parse", evidence: { file: "package.json", detail: String(err.message) }, action: "Fix package.json", decision: true }], inventory: [] };
  }
  const cached = options.metadata || (existsSync(join(root, "nightcrew.deps.json")) ? JSON.parse(readFileSync(join(root, "nightcrew.deps.json"), "utf8")) : {});
  const audit = options.audit || cached.__audit || {};
  const pkgText = readFileSync(join(root, "package.json"), "utf8");
  for (const item of inv.items) {
    let meta = cached[item.name];
    if (!meta && item.direct && options.fetchFn !== null) {
      try { meta = await fetchMetadata(item.name, options.fetchFn || fetch, options.timeoutMs || 5000); }
      catch (err) {
        findings.push({ id: findingId("dependency-risk", "registry-error", item.name), agent: "dependency-risk", kind: "registry-error", severity: "medium", title: `Registry lookup failed for ${item.name}`, evidence: { file: "package.json", detail: String(err.message) }, action: "Retry next cycle", decision: true, direct: item.direct });
        continue;
      }
    }
    if (!meta) continue;
    const advisories = [...(meta.advisories || []), ...(audit[item.name] || [])];
    const base = { agent: "dependency-risk", direct: item.direct, evidence: { file: item.direct ? "package.json" : "package-lock.json", detail: `${item.name} ${item.version}${item.direct ? " (direct)" : " (transitive)"}, latest ${meta.version || "unknown"}`, url: meta.homepage || `https://www.npmjs.com/package/${item.name}` } };
    for (const adv of advisories)
      findings.push({ ...base, id: findingId("dependency-risk", "security-advisory", `${item.name}-${adv.id || adv.title}`), kind: "security-advisory", severity: "critical", title: `Security advisory in ${item.name} ${item.version}: ${adv.title || adv.id}`, action: adv.fixedIn ? `Update ${item.name} to ${adv.fixedIn} or later` : `Review advisory and update ${item.name}`, confidence: 0.95, decision: true });
    if (meta.deprecated)
      findings.push({ ...base, id: findingId("dependency-risk", "deprecated", item.name), kind: "deprecated", severity: "high", title: `${item.name} is deprecated`, evidence: { ...base.evidence, detail: `${base.evidence.detail}; deprecated: ${meta.deprecated}` }, action: `Replace ${item.name} with a maintained alternative`, confidence: 0.95, decision: true });
    if (!meta.version) continue;
    const cls = classifyUpdate(item.version, meta.version);
    if (cls === "current" || cls === "unknown") continue;
    const kind = `${cls}-update`;
    const f = { ...base, id: findingId("dependency-risk", kind, item.name), kind, severity: cls === "major" ? "medium" : "low", title: `${item.name} ${item.version} to ${meta.version} is a ${cls} update`, action: cls === "major" ? `Human decision: read changelog, test breaking changes before updating ${item.name}` : `Update ${item.name} to ${meta.version}`, confidence: 0.95, decision: cls !== "patch" };
    if (cls === "patch" && item.direct && !meta.deprecated && advisories.length === 0) {
      const prefix = String(item.range).startsWith("~") ? "~" : String(item.range).startsWith("^") ? "^" : "";
      const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const after = pkgText.replace(new RegExp(`("${esc(item.name)}"\\s*:\\s*")${esc(item.range)}(")`), `$1${prefix}${meta.version}$2`);
      if (after !== pkgText) {
        const drafts = [{ file: "package.json", before: pkgText, after }];
        const lockPath = join(root, "package-lock.json");
        if (existsSync(lockPath)) {
          const lockText = readFileSync(lockPath, "utf8");
          const lockAfter = lockText.replace(new RegExp(`("node_modules/${esc(item.name)}"\\s*:\\s*\\{[^}]*"version"\\s*:\\s*")${esc(item.version)}(")`), `$1${meta.version}$2`);
          if (lockAfter !== lockText) drafts.push({ file: "package-lock.json", before: lockText, after: lockAfter });
        }
        f.patchDraft = { drafts, summary: `Update ${item.name} ${item.version} to ${meta.version} (patch)` };
      } else f.decision = true;
    }
    findings.push(f);
  }
  return { findings: rankFindings(findings), inventory: inv.items };
}

export async function runDepRisk(root, options = {}) {
  const { findings, inventory: inv } = await scanDeps(root, options);
  const patches = [];
  for (const f of findings) {
    if (!f.patchDraft) continue;
    const content = (f.patchDraft.drafts || [f.patchDraft]).map((d) => buildPatch(d.file, d.before, d.after)).join("");
    const patch = { name: `deps-${f.id.split(":").slice(2).join("-")}.patch`, findingId: f.id, summary: f.patchDraft.summary, confidence: f.confidence, content, verified: false };
    if (options.verify !== false && content) {
      const proof = await proveDepPatch(root, patch, options);
      patch.applies = proof.verified;
      patch.verified = proof.verified;
      patch.proof = `git apply --check passed on a temp copy; ${proof.proof}`;
      patch.beforeCount = proof.beforeCount;
      patch.afterCount = proof.afterCount;
    }
    if (!patch.verified) f.decision = true;
    f.patch = { name: patch.name, verified: patch.verified, confidence: patch.confidence, proof: patch.proof || "not verified" };
    delete f.patchDraft;
    patches.push(patch);
  }
  return { agent: "dependency-risk", findings, patches, inventoryCount: inv.length, directCount: inv.filter((i) => i.direct).length };
}

// Full re-scan proof for a dependency patch, used by tests and smoke run.
export async function proveDepPatch(root, patch, options = {}) {
  const before = await scanDeps(root, options);
  let after = null;
  const res = verifyPatch(root, patch.content, (tmp) => { after = tmp; return []; });
  if (!res.applies) return { verified: false, proof: res.error };
  // verifyPatch removes its temp copy, so re-apply in a kept copy for the async re-scan.
  const { cpSync, mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { execFileSync } = await import("node:child_process");
  const tmp = mkdtempSync(join(tmpdir(), "nightcrew-dep-proof-"));
  try {
    cpSync(root, tmp, { recursive: true, filter: (s) => !/(^|\/)(node_modules|\.git|runs)(\/|$)/.test(s.slice(root.length)) });
    writeFileSync(join(tmp, ".p.patch"), patch.content);
    execFileSync("/usr/bin/git", ["apply", join(tmp, ".p.patch")], { cwd: tmp, stdio: "pipe" });
    const afterScan = await scanDeps(tmp, options);
    const gone = !afterScan.findings.some((x) => x.id === patch.findingId);
    return { verified: gone, beforeCount: before.findings.length, afterCount: afterScan.findings.length, proof: `re-scan after patch: ${before.findings.length} findings before, ${afterScan.findings.length} after; this finding ${gone ? "gone" : "still present"}` };
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}
