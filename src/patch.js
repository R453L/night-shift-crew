import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Unified diff via LCS. Files patched here are docs and package.json, small by nature.
export function buildPatch(relFile, before, after) {
  if (before === after) return "";
  const splitLines = (t) => { const parts = t.split("\n"); if (parts.length && parts[parts.length - 1] === "") parts.pop(); return parts; };
  const a = splitLines(before), b = splitLines(after);
  const dp = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { ops.push([" ", a[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push(["-", a[i]]); i++; }
    else { ops.push(["+", b[j]]); j++; }
  }
  while (i < a.length) ops.push(["-", a[i++]]);
  while (j < b.length) ops.push(["+", b[j++]]);
  const changed = ops.map((o, idx) => (o[0] === " " ? -1 : idx)).filter((x) => x >= 0);
  if (!changed.length) return "";
  const ctx = 3;
  const start = Math.max(0, changed[0] - ctx), end = Math.min(ops.length, changed[changed.length - 1] + ctx + 1);
  const slice = ops.slice(start, end);
  const aStart = ops.slice(0, start).filter((o) => o[0] !== "+").length + 1;
  const bStart = ops.slice(0, start).filter((o) => o[0] !== "-").length + 1;
  const aCount = slice.filter((o) => o[0] !== "+").length;
  const bCount = slice.filter((o) => o[0] !== "-").length;
  const lines = [`--- a/${relFile}`, `+++ b/${relFile}`, `@@ -${aStart},${aCount} +${bStart},${bCount} @@`];
  const aNoNl = before.length > 0 && !before.endsWith("\n");
  const bNoNl = after.length > 0 && !after.endsWith("\n");
  slice.forEach(([sign, text], idx) => {
    lines.push(sign + text);
    const isLastA = sign !== "+" && start + idx === ops.map((o, k) => (o[0] !== "+" ? k : -1)).filter((x) => x >= 0).pop();
    const isLastB = sign !== "-" && start + idx === ops.map((o, k) => (o[0] !== "-" ? k : -1)).filter((x) => x >= 0).pop();
    if ((sign === "-" && isLastA && aNoNl) || (sign === "+" && isLastB && bNoNl) || (sign === " " && isLastA && isLastB && (aNoNl || bNoNl)))
      lines.push("\\ No newline at end of file");
  });
  return lines.join("\n") + "\n";
}

export function verifyPatch(targetRoot, patchContent, rescan) {
  const tmp = mkdtempSync(join(tmpdir(), "nightcrew-verify-"));
  try {
    cpSync(targetRoot, tmp, {
      recursive: true,
      filter: (src) => !/(^|\/)(node_modules|\.git|\.omega|runs)(\/|$)/.test(src.slice(targetRoot.length)),
    });
    const patchPath = join(tmp, ".nightcrew.patch");
    writeFileSync(patchPath, patchContent);
    execFileSync("/usr/bin/git", ["apply", "--check", patchPath], { cwd: tmp, stdio: "pipe" });
    execFileSync("/usr/bin/git", ["apply", patchPath], { cwd: tmp, stdio: "pipe" });
    rmSync(patchPath, { force: true });
    const after = rescan ? rescan(tmp) : [];
    return { applies: true, afterFindings: after };
  } catch (err) {
    return { applies: false, error: String(err.stderr || err.message || err).slice(0, 300), afterFindings: null };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
