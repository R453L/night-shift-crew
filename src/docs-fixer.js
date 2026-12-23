import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { findingId, rankFindings } from "./findings.js";
import { buildPatch, verifyPatch } from "./patch.js";

const IGNORE = new Set(["node_modules", ".git", ".omega", "runs", "coverage", "dist"]);
export function walk(root, dir = root, out = []) {
  for (const name of readdirSync(dir)) {
    if (IGNORE.has(name)) continue;
    if (relative(root, join(dir, name)).startsWith(join("test", "fixtures"))) continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(root, path, out);
    else out.push(path);
  }
  return out;
}
export function slugify(heading) {
  const cleaned = heading.toLowerCase().trim().replace(/[`*_~]/g, "").replace(/[^a-z0-9\s-]/g, "");
  return cleaned.split(" ").filter(Boolean).join("-").split("\t").filter(Boolean).join("-");
}
function anchorsOf(file) {
  if (!existsSync(file) || extname(file) !== ".md") return null;
  const set = new Set();
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const hashes = line.match(/^#{1,6} /);
    if (hashes) {
      // Strip closing hashes with a linear scan, no backtracking regex
      // (SonarQube javascript:S8786 flagged the regex form).
      let heading = line.slice(hashes[0].length).trim();
      while (heading.endsWith("#")) heading = heading.slice(0, -1).trimEnd();
      set.add(slugify(heading));
    }
  }
  return set;
}
function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}
export function suggestTarget(root, allFiles, brokenRel) {
  const base = basename(brokenRel);
  const same = allFiles.filter((f) => basename(f) === base);
  if (same.length === 1) return { file: same[0], confidence: 0.95, reason: "unique file with same basename, likely moved" };
  if (same.length > 1) return { file: same[0], confidence: 0.65, reason: `${same.length} files share this basename` };
  let best = null;
  for (const f of allFiles) {
    const ratio = 1 - levenshtein(base.toLowerCase(), basename(f).toLowerCase()) / Math.max(base.length, basename(f).length);
    if (!best || ratio > best.ratio) best = { file: f, ratio };
  }
  if (best && best.ratio >= 0.75) return { file: best.file, confidence: Number((best.ratio * 0.9).toFixed(2)), reason: "closest basename by edit distance" };
  return null;
}
const rel = (root, p) => relative(root, p).split(sep).join("/");
// Linear scan for ](target) links, no backtracking regex.
export function markdownLinks(line) {
  const out = [];
  let i = 0;
  while (i < line.length) {
    const open = line.indexOf("](", i);
    if (open < 0) break;
    const close = line.indexOf(")", open + 2);
    if (close < 0) break;
    const inside = line.slice(open + 2, close).trim();
    const target = inside.split(/\s+/)[0];
    if (target) out.push([line.slice(open, close + 1), target]);
    i = close + 1;
  }
  return out;
}

export function scanDocs(root) {
  const findings = [];
  const allFiles = walk(root);
  const mdFiles = allFiles.filter((f) => extname(f) === ".md");
  const allDocs = mdFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  if (!existsSync(join(root, "README.md")))
    findings.push({ id: findingId("docs-fixer", "broken-link", "readme-missing"), agent: "docs-fixer", kind: "broken-link", severity: "high", title: "README.md is missing", evidence: { file: "README.md", detail: "no README at repo root" }, action: "Create a README with install and run instructions", decision: true });

  for (const md of mdFiles) {
    const text = readFileSync(md, "utf8");
    const lines = text.split("\n");
    lines.forEach((line, idx) => {
      for (const m of markdownLinks(line)) {
        const raw = decodeURIComponent(m[1].replace(/^<|>$/g, ""));
        if (/^(https?:|mailto:|tel:|data:)/.test(raw)) continue;
        const [pathPart, anchor] = raw.split("#");
        const target = pathPart ? resolve(pathPart.startsWith("/") ? root : dirname(md), pathPart.replace(/^\//, "")) : md;
        if (pathPart && !existsSync(target)) {
          const sug = suggestTarget(root, allFiles, pathPart);
          const f = {
            id: findingId("docs-fixer", "broken-link", `${rel(root, md)}-${raw}`),
            agent: "docs-fixer", kind: "broken-link", severity: "high",
            title: `Broken link ${raw} in ${rel(root, md)}:${idx + 1}`,
            evidence: { file: rel(root, md), line: idx + 1, detail: `target ${pathPart} does not exist` + (sug ? `; likely moved to ${rel(root, sug.file)} (${sug.reason})` : "; no likely target found") },
            action: sug ? `Point the link to ${rel(root, sug.file)}` : "Fix or remove the link",
            confidence: sug ? sug.confidence : 0, decision: !(sug && sug.confidence >= 0.85),
          };
          if (sug && sug.confidence >= 0.85) {
            const newTarget = relative(dirname(md), sug.file).split(sep).join("/") + (anchor ? `#${anchor}` : "");
            const after = lines.map((l, i) => (i === idx ? l.replace(`](${m[1]})`, `](${newTarget})`) : l)).join("\n");
            f.patchDraft = { file: rel(root, md), before: text, after, summary: `Fix broken link ${raw} to ${newTarget}` };
          }
          findings.push(f);
        } else if (anchor) {
          const anchors = anchorsOf(target);
          if (anchors && !anchors.has(anchor.toLowerCase())) {
            const near = [...anchors].sort((x, y) => levenshtein(x, anchor) - levenshtein(y, anchor))[0];
            findings.push({
              id: findingId("docs-fixer", "broken-anchor", `${rel(root, md)}-${raw}`),
              agent: "docs-fixer", kind: "broken-anchor", severity: "medium",
              title: `Broken anchor #${anchor} in ${rel(root, md)}:${idx + 1}`,
              evidence: { file: rel(root, md), line: idx + 1, detail: `heading anchor #${anchor} not found in ${rel(root, target)}` + (near ? `; closest heading anchor is #${near}` : "") },
              action: near ? `Change anchor to #${near} or rename the heading` : "Fix the anchor",
              confidence: 0.6, decision: true,
            });
          }
        }
      }
    });
  }

  // Env three-way: source reads vs .env.example vs docs.
  const used = new Map();
  for (const f of allFiles.filter((x) => /\.(js|mjs|cjs|ts|tsx)$/.test(x))) {
    readFileSync(f, "utf8").split("\n").forEach((line, idx) => {
      for (const m of line.matchAll(/(?:process\.env|\benv)(?:\.([A-Z][A-Z0-9_]*)|\[\s*["']([A-Z][A-Z0-9_]*)["']\s*\])/g)) {
        const key = m[1] || m[2];
        if (!used.has(key)) used.set(key, { file: rel(root, f), line: idx + 1 });
      }
    });
  }
  const examplePath = join(root, ".env.example");
  const example = existsSync(examplePath) ? readFileSync(examplePath, "utf8") : "";
  const exampleKeys = new Set(example.split("\n").map((l) => l.split("=")[0].trim()).filter((k) => k && !k.startsWith("#")));
  for (const [key, where] of used) {
    if (!exampleKeys.has(key)) {
      const after = (example && !example.endsWith("\n") ? example + "\n" : example) + `${key}=\n`;
      findings.push({
        id: findingId("docs-fixer", "env-missing-example", key), agent: "docs-fixer", kind: "env-missing-example", severity: "medium",
        title: `${key} is read in code but missing from .env.example`,
        evidence: { file: where.file, line: where.line, detail: `process.env.${key} used here; .env.example has no ${key}; docs ${allDocs.includes(key) ? "mention it" : "do not mention it"}` },
        action: `Add ${key}= to .env.example and document it`, confidence: 0.95, decision: false,
        patchDraft: { file: ".env.example", before: example, after, summary: `Add missing ${key} to .env.example` },
      });
    }
  }
  for (const key of exampleKeys) {
    if (!allDocs.includes(key))
      findings.push({ id: findingId("docs-fixer", "env-undocumented", key), agent: "docs-fixer", kind: "env-undocumented", severity: "low", title: `${key} is in .env.example but not documented`, evidence: { file: ".env.example", detail: `${key} appears in no Markdown file` }, action: `Document ${key} in README`, confidence: 0.9, decision: true });
    if (!used.has(key))
      findings.push({ id: findingId("docs-fixer", "env-unused-example", key), agent: "docs-fixer", kind: "env-unused-example", severity: "low", title: `${key} is in .env.example but never read in source`, evidence: { file: ".env.example", detail: `no process.env.${key} read found` }, action: `Remove ${key} or wire it up`, confidence: 0.8, decision: true });
  }

  const pkgPath = join(root, "package.json");
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      for (const script of Object.keys(pkg.scripts || {})) {
        const forms = [`npm ${script}`, `npm run ${script}`];
        if (!forms.some((s) => allDocs.includes(s)))
          findings.push({ id: findingId("docs-fixer", "script-undocumented", script), agent: "docs-fixer", kind: "script-undocumented", severity: "low", title: `npm script "${script}" is not documented`, evidence: { file: "package.json", detail: `no Markdown file shows ${forms[1]}` }, action: `Document npm run ${script}`, confidence: 0.9, decision: true });
      }
    } catch (err) {
      findings.push({ id: findingId("docs-fixer", "broken-link", "package-json-parse"), agent: "docs-fixer", kind: "broken-link", severity: "high", title: "package.json does not parse", evidence: { file: "package.json", detail: String(err.message) }, action: "Fix package.json JSON", decision: true });
    }
  }
  return rankFindings(findings);
}

export function runDocsFixer(root, { verify = true } = {}) {
  const findings = scanDocs(root);
  const patches = [];
  for (const f of findings) {
    if (!f.patchDraft) continue;
    const content = buildPatch(f.patchDraft.file, f.patchDraft.before, f.patchDraft.after);
    const patch = { name: `docs-${f.id.split(":").slice(2).join("-")}.patch`, findingId: f.id, summary: f.patchDraft.summary, confidence: f.confidence, content, verified: false };
    if (verify && content) {
      const beforeCount = findings.length;
      const res = verifyPatch(root, content, (tmp) => scanDocs(tmp));
      patch.applies = res.applies;
      if (res.applies) {
        patch.afterCount = res.afterFindings.length;
        patch.beforeCount = beforeCount;
        patch.verified = !res.afterFindings.some((x) => x.id === f.id);
        patch.proof = `git apply --check passed on a temp copy; re-scan findings ${beforeCount} before, ${patch.afterCount} after; this finding ${patch.verified ? "gone" : "still present"}`;
      } else patch.proof = `patch did not apply cleanly: ${res.error}`;
    }
    if (!patch.verified) f.decision = true;
    f.patch = { name: patch.name, verified: patch.verified, confidence: patch.confidence, proof: patch.proof || "not verified" };
    delete f.patchDraft;
    patches.push(patch);
  }
  return { agent: "docs-fixer", findings, patches };
}
