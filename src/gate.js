// Best tier merge gate: nothing merges until SonarQube passes.
// The crew never merges by itself. It marks patches merge-ready only when
// every condition holds, and records a refusal with a reason otherwise.
export function mergeGate({ sonarGate, patches = [], testsPassed = null }) {
  const refusals = [];
  if (sonarGate !== "OK" && sonarGate !== "PASSED")
    refusals.push(`SonarQube quality gate is ${sonarGate || "UNKNOWN"}, not PASSED. Refusing to mark any change merge-ready.`);
  if (testsPassed === false) refusals.push("Test suite failed. Refusing merge-ready.");
  if (testsPassed === null) refusals.push("Test result not recorded this cycle. Refusing merge-ready until tests run.");
  for (const p of patches)
    if (!p.verified) refusals.push(`Patch ${p.name} is not verified by re-scan. Refused.`);
  const ready = refusals.length === 0 ? patches.filter((p) => p.verified) : [];
  const verdict = ready.length ? "MERGE-READY (human merges)"
    : refusals.length ? "REFUSED"
    : "HELD (no verified patch to merge)";
  return { mergeReady: ready.map((p) => p.name), refusals, verdict };
}

export function quantifiedOutcome({ findings = [], patches = [], cycles = 0, receiptsPassed = 0, receiptsTotal = 0 }) {
  const bySeverity = {};
  for (const f of findings) bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1;
  return {
    cycles, receiptsPassed, receiptsTotal,
    findings: findings.length, bySeverity,
    patchesReady: patches.filter((p) => p.verified).length,
    patchesRefused: patches.filter((p) => !p.verified).length,
    humanDecisions: findings.filter((f) => f.decision).length,
    line: `${findings.length} finding${findings.length === 1 ? "" : "s"} (${Object.entries(bySeverity).map(([k, v]) => `${v} ${k}`).join(", ") || "none"}), ${patches.filter((p) => p.verified).length} verified patches ready, ${findings.filter((f) => f.decision).length} human decisions, ${cycles} cycles, ${receiptsPassed}/${receiptsTotal} Omega receipts passed`,
  };
}
