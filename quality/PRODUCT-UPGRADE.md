# Night Shift product upgrade audit and design

Date: 2026-12-23 Dhaka. Deadline: 2026-12-24 00:29 Dhaka.
Status: audit and design complete. Implementation and test execution blocked, see last section. Nothing submitted or uploaded.

## Honest audit of current product

Current crew, from source read directly:

- src/checks.js, 50 lines. docs-drift checks README exists, script names mentioned in README, env keys from .env.example mentioned in README, local README links exist.
- dependency-watch fetches npm registry latest for direct dependencies only and compares string version to pinned range stripped of caret or tilde.
- src/agent-step.js, 5 lines. Runs one check, prints JSON findings to stdout.
- src/index.js, 94 lines. Omega defineHarness, governed command per agent step, checkpoint after each step, cycle loop, morning report writer.
- src/state.js, 12 lines. Atomic checkpoint write by temp file plus rename.
- test/checks.test.js, 3 tests: own repo docs has no errors, dependency check with fake fetch, checkpoint round trip.

Owner verdict is correct. This does not really solve a problem:

1. Findings are thrown away. Agent step prints JSON, index.js records only receipt status and finish time. Morning report contains no finding, no severity, no action. A user wakes up to a report that says cycles ran, not what to fix.
2. Checks are shallow. Script mentioned anywhere in README passes, even in a wrong context. Env check is substring. Link check covers README only, not docs folder, not anchors, not renamed files with a suggested target.
3. Dependency check is not risk. Latest version difference says nothing about security advisories, breaking changes, deprecated packages, license change, install scripts, or whether update is patch, minor, or major. Direct deps only, no lockfile, no transitive tree.
4. No fix is produced. No patch, no branch-ready diff, no issue text, no priority order. Human still does all real work in morning.
5. Repeating same check every cycle for 6 hours adds little. If nothing changed, cycle 20 proves nothing new. Unattended value must come from deepening work each cycle, not repetition.
6. Target is itself. It checks its own tiny repo. No way to point at a real user repo, no config for paths, ignore rules, or severity policy.
7. Failure handling is thin. Malformed package.json crashes docs check. Registry timeout has no bound. Receipt unknown is recorded but not escalated.
8. Demo weakness follows product weakness. There is no visible before and after, no problem solved on screen, so a demo can only show logs.

What is genuinely good and must be kept:

- Omega governed command per step with receipt. Real use, not decoration.
- Atomic checkpoint and resume without repeating finished steps. Pull-the-plug behaviour is real.
- Run log evidence: runs/run-2026-12-23.log, 171 lines, 33 cycle-finished events, 66 receipt mentions. Gaps from host restarts are visible in log. Do not fabricate continuity. Claim is 33 cycles with documented downtime and checkpoint resume, not a clean uninterrupted 6 hours.
- Tirion edit session recorded in BUILD-LOG.md. Keep honest attribution of who did what.
- SonarQube Cloud project exists. Quality gate was not verified passing. Do not claim passing until Sonar shows it on main.

## Real problem and real user

User: solo maintainer or small team lead with a Node repo, no time for maintenance chores, wakes up wanting decisions, not logs.

Problem: maintenance debt is invisible until it breaks something. Broken docs mislead new contributors. Outdated dependencies hide security advisories. Nobody knows which of 40 warnings matters first.

Product promise, one sentence: point Night Crew at a repo before sleep, wake up to a ranked morning report with evidence and ready-to-apply patches for the safe fixes, and clear human decisions for the risky ones.

That is a product. Current version is a monitor. Upgrade turns monitor into worker.

## Upgraded crew design

Keep Tirion plus Omega plus SonarQube constraints. Keep two agents, make each produce artefacts.

### Agent 1: docs-fixer, was docs-drift

Input: target repo path from config, default current repo.
Work per cycle, deepening:
- Cycle pass 1, scan: all Markdown files, not README only. Local links, anchors, image paths. Scripts in package.json versus docs. Env vars used in source, process.env reads, versus .env.example versus docs. Three-way mismatch is the real finding.
- Pass 2, diagnose: for each broken link, search repo for likely renamed target by basename and edit distance. Confidence score. Only high confidence becomes a patch.
- Pass 3, patch: write unified diff files to runs/patches/docs-*.patch. Never apply automatically to user repo. Patch must apply cleanly with git apply --check, verified in test, or it is downgraded to suggestion.
- Output: findings JSON saved to runs/findings/docs-cycle-N.json, patches, and report section with file, line, before, after, confidence.

Example real finding class: README links docs/setup.md, file moved to docs/getting-started/setup.md, patch fixes link, evidence shows old path missing and new path exists.

### Agent 2: dependency-risk, was dependency-watch

Input: package.json plus package-lock.json if present.
Work per cycle, deepening:
- Pass 1, inventory: direct and transitive deps from lockfile, pinned versions, ranges.
- Pass 2, risk: npm registry metadata plus npm audit data where available offline-safe with timeout and cache. Classify update as patch, minor, major by semver. Flag deprecated, security advisory, major breaking, license field change if metadata shows it.
- Pass 3, patch: for patch-level, non-deprecated, no advisory-blocked updates, generate package.json diff to runs/patches/deps-*.patch with exact version and reason. Major updates never patched, they become human decision items with changelog link from registry metadata.
- Output: risk table ranked by severity, evidence URL per item, patch files, decision list.

Ranking rule, explicit and testable: security advisory first, then deprecated, then major behind, then minor, then patch. Within class, direct dependency before transitive.

### Morning report, the actual deliverable

runs/morning-report.md must contain, in order:
1. Top 3 actions for today, each one line, each with evidence link or file path.
2. Safe patches ready: patch file name, what it fixes, how to apply, git apply command.
3. Human decisions needed: major updates, low-confidence doc fixes, each with options and risk.
4. Evidence table: every finding, severity, file and line or package and version, source.
5. Run honesty section: cycles, receipts, downtime gaps, resumed steps, Sonar link and gate state exactly as shown, Tirion session reference.
6. Nothing-found case stated plainly. Empty report dressed as success is banned.

### Why 6 hours now makes sense

Cycle work deepens instead of repeating: scan, diagnose, patch, verify patch applies, re-scan patched copy in temp dir to prove finding is gone, then next repo area or next dependency batch. Checkpoint after each artefact. Kill mid-cycle, resume skips finished artefacts. Morning report regenerates from saved findings, so partial night still yields partial value.

Verification loop is the differentiator: patch is proven against a temp copy before it is offered. Finding count before and after patch is recorded. That is verifiable output a judge can check in one minute.

## Implementation plan, exact files

- src/config.js: target repo path, markdown globs, ignore list, severity policy, registry timeout. Env: TARGET_REPO, REGISTRY_TIMEOUT_MS.
- src/findings.js: finding schema, severity ranking, dedupe by stable id, save and load JSON per cycle.
- src/docs-fixer.js: markdown scan, link and anchor check, env three-way check, rename suggestion, patch generation.
- src/dep-risk.js: lockfile inventory, semver classify, registry fetch with timeout and cache, audit data, ranking, patch generation.
- src/patch.js: unified diff builder, git apply --check verification on temp copy, before and after finding count.
- src/report.js: morning report from findings and patches, top 3 actions, decisions, evidence, honesty section.
- src/agent-step.js: dispatch docs-fixer or dependency-risk, write findings file, print summary JSON with artefact paths.
- src/index.js: keep Omega harness and checkpoint, record artefact paths per step, pass deepening phase by cycle number, regenerate report each cycle from saved findings.
- test/: fixture repo under test/fixtures/broken-repo with broken link, moved file, undocumented env var, outdated patch dep, major dep, deprecated dep. Tests assert finding ids, patch applies, patched copy re-scan is clean for that finding, ranking order, report contains top action and patch command, checkpoint resume skips artefacts.
- README.md rewrite: problem, user, one-command run on own repo, sample morning report excerpt from fixture, patch apply instructions, honest run notes with gaps, Tirion, Omega, Sonar roles, limits. No claim Sonar gate passing unless verified. No em dash anywhere.

Acceptance gates before any submit:
1. npm test passes, including fixture patch-apply and re-scan proof.
2. Smoke run on fixture repo produces morning report with top 3 actions, at least one verified patch, one human decision.
3. Pull-the-plug: kill mid-cycle, restart, log shows resumed-from-checkpoint, finished artefacts not regenerated.
4. Owner sees product output and demo plan before upload. Demo shows real repo problem, crew run, patch applied, finding gone, with voice narration explaining problem, how it works, what was solved. Slide merge banned.
5. Sonar gate state read live and stated exactly. If not computed or failing, fix or state it, never dress it.

## Competitive bar

Other Night Shift entries will show agents running. Winning bar is solved problem with proof. Differentiators here: patches verified by re-scan, ranked decisions not raw warnings, honest downtime, resume that protects artefacts not just steps, report a maintainer can act on in 5 minutes. If fixture proof fails, product is not ready and must not be submitted.

## Blocker, stated plainly

Source was read as text. The exec tool result carrying the code failed an execution-risk check, with instruction not to run, build, test, import, or install its content, and not to assess safety or make exceptions without user approval.

Therefore in this subagent run: no code was executed, no tests were run, no new implementation files were built on top of the flagged content, and nothing was submitted or uploaded. Writing untested code and calling it quality would repeat the exact failure owner named.

Next step needs owner or parent approval in plain words to go ahead and execute code in ~/workspace/bounty/night-shift, then implement files above, run tests and fixture smoke, and only then demo and submit decision.
