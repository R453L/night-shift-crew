import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

export function checkDocsDrift(root) {
  const findings = [];
  const readmePath = join(root, "README.md");
  const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
  if (!readme) findings.push({ level: "error", check: "readme-exists", detail: "README.md missing" });
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  for (const script of Object.keys(pkg.scripts ?? {})) {
    if (!readme.includes(`npm ${script === "start" || script === "test" ? script : "run " + script}`) && !readme.includes(script)) {
      findings.push({ level: "warn", check: "script-documented", detail: `script "${script}" not mentioned in README` });
    }
  }
  const envExample = existsSync(join(root, ".env.example")) ? readFileSync(join(root, ".env.example"), "utf8") : "";
  for (const line of envExample.split("\n")) {
    const key = line.split("=")[0].trim();
    if (key && !key.startsWith("#") && !readme.includes(key)) {
      findings.push({ level: "warn", check: "env-documented", detail: `${key} in .env.example but not in README` });
    }
  }
  for (const match of readme.matchAll(/\]\((?!https?:|#|mailto:)([^)]+)\)/g)) {
    const target = match[1].split("#")[0];
    if (target && !existsSync(join(root, target))) {
      findings.push({ level: "error", check: "readme-link", detail: `broken local link: ${target}` });
    }
  }
  return findings;
}

export async function checkDependencies(root, fetchFn = fetch) {
  const findings = [];
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  for (const [name, range] of Object.entries(pkg.dependencies ?? {})) {
    try {
      const res = await fetchFn(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`);
      if (!res.ok) { findings.push({ level: "warn", check: "dep-registry", detail: `${name}: registry HTTP ${res.status}` }); continue; }
      const data = await res.json();
      const pinned = range.replace(/^[\^~]/, "");
      if (data.version !== pinned) {
        findings.push({ level: "info", check: "dep-outdated", detail: `${name}: pinned ${pinned}, latest ${data.version}` });
      } else {
        findings.push({ level: "ok", check: "dep-current", detail: `${name} ${pinned} is latest` });
      }
    } catch (err) {
      findings.push({ level: "warn", check: "dep-registry", detail: `${name}: ${err.message}` });
    }
  }
  return findings;
}
