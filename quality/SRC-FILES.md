# Src files, Night Shift

Read: ~/workspace/rules/CANONICAL-RULEBOOK.md quality loop and anti-hallucination rules.
Source: ls and wc on ~/workspace/bounty/night-shift/src, quality/SONAR-FIX-EVIDENCE.md.

Total: 13 files, 51128 bytes.

| File | Bytes | Changed in Sonar fix |
|---|---|---|
| agent-step.js | 2101 | Yes, logs only allowlisted gate, S8689 |
| checks.js | 893 | No |
| config.js | 621 | No |
| dep-risk.js | 9417 | Yes, absolute /usr/bin/git, S4036 |
| docs-fixer.js | 11025 | Yes, linear heading and link parsing, S8786 x2 |
| findings.js | 2192 | No |
| gate.js | 1889 | No |
| index.js | 5550 | Yes, logs only allowlisted gate |
| patch.js | 3455 | Yes, absolute /usr/bin/git, S4036 |
| report.js | 3682 | No |
| sonar.js | 3559 | Yes, safeGate allowlist OK/ERROR/NONE/UNKNOWN |
| state.js | 547 | No |
| tirion.js | 6197 | Yes, absolute /usr/bin/git and /usr/local/bin/tirion fallback, S4036 |

Changed in Sonar fix: 7 files, agent-step.js, dep-risk.js, docs-fixer.js, index.js, patch.js, sonar.js, tirion.js.
Unchanged in Sonar fix: 6 files, checks.js, config.js, findings.js, gate.js, report.js, state.js.

Gate before fix: ERROR, security rating 4, 6 issues. Tests after fix: npm test 9/9 pass, per SONAR-FIX-EVIDENCE.md. Gate Passed live not yet verified in this task.
