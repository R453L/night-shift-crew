import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { findingId, rankFindings } from "./findings.js";

// Better tier: Omega agents read SonarQube results and act on them.
// Input shapes supported: SonarQube Cloud API issue search JSON
// ({ issues: [...] }) plus quality gate ({ projectStatus: { status } }),
// from a saved file (sonar-report.json in target, or SONAR_REPORT_PATH)
// or live public API when SONAR_PROJECT_KEY is set. No token is stored.
const SEV = { BLOCKER: "critical", CRITICAL: "critical", MAJOR: "high", MINOR: "medium", INFO: "low" };
const SAFE_TYPES = new Set(["CODE_SMELL"]);

export function safeGate(value) {
  switch (value) {
    case "OK": return "OK";
    case "ERROR": return "ERROR";
    case "NONE": return "NONE";
    default: return "UNKNOWN";
  }
}
export function parseSonar(data) {
  const issues = data.issues || [];
  const gate = safeGate(data.qualityGate?.projectStatus?.status || data.projectStatus?.status || data.gate);
  const findings = issues.map((issue) => {
    const severity = SEV[issue.severity] || "medium";
    const safe = SAFE_TYPES.has(issue.type) && ["MINOR", "MAJOR"].includes(issue.severity);
    return {
      id: findingId("sonar-reader", "sonar-issue", issue.key || `${issue.rule}-${issue.component}-${issue.line || 0}`),
      agent: "sonar-reader", kind: issue.type === "VULNERABILITY" ? "security-advisory" : "sonar-issue",
      severity, title: `SonarQube ${issue.severity || ""} ${issue.type || "issue"}: ${issue.message || issue.rule}`,
      evidence: { file: String(issue.component || "").split(":").pop(), line: issue.line || null, detail: `rule ${issue.rule}, status ${issue.status || "OPEN"}` },
      action: safe ? "Hand to Tirion for a fix, then re-check SonarQube gate" : "Human decision: security or blocker issue, crew refuses to auto-fix",
      confidence: safe ? 0.8 : 0.5, decision: !safe, tirionHandoff: safe,
    };
  });
  return { gate, findings: rankFindings(findings) };
}

export async function readSonar(root, options = {}) {
  const path = options.reportPath || process.env.SONAR_REPORT_PATH || join(root, "sonar-report.json");
  if (existsSync(path)) return { ...parseSonar(JSON.parse(readFileSync(path, "utf8"))), source: path };
  const key = options.projectKey || process.env.SONAR_PROJECT_KEY;
  if (key) {
    const fetchFn = options.fetchFn || fetch;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), options.timeoutMs || 8000);
    try {
      const [issuesRes, gateRes] = await Promise.all([
        fetchFn(`https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(key)}&resolved=false&ps=100`, { signal: ctrl.signal }),
        fetchFn(`https://sonarcloud.io/api/qualitygates/project_status?projectKey=${encodeURIComponent(key)}`, { signal: ctrl.signal }),
      ]);
      if (!issuesRes.ok || !gateRes.ok) throw new Error(`SonarQube API HTTP ${issuesRes.status}/${gateRes.status}`);
      const issues = await issuesRes.json(), gate = await gateRes.json();
      return { ...parseSonar({ issues: issues.issues, projectStatus: gate.projectStatus }), source: `sonarcloud.io project ${key}` };
    } finally { clearTimeout(timer); }
  }
  return { gate: "UNKNOWN", findings: [], source: "no sonar-report.json and no SONAR_PROJECT_KEY, gate not read" };
}

export async function runSonarReader(root, options = {}) {
  const { gate, findings, source } = await readSonar(root, options);
  return { agent: "sonar-reader", findings, patches: [], sonarGate: gate, sonarSource: source };
}
