# Night Crew build evidence

Date: 2026-12-23 Dhaka. Owner checkpoint: first cut by 20:00 Dhaka, show
before submit. Nothing submitted or uploaded in this build.

## What was implemented, exact design from PRODUCT-UPGRADE.md plus WINNING-STANDARD.md

- src/docs-fixer.js: scans all Markdown for broken local links and
  anchors, rename suggestion by unique basename or edit distance with
  confidence, env three-way check (source reads, .env.example, docs),
  undocumented scripts. Confidence 0.85 or higher becomes a patch.
- src/dep-risk.js: package-lock.json inventory, direct and transitive,
  semver patch/minor/major classification, deprecated and security
  advisory ranking (advisory, deprecated, major, minor, patch; direct
  before transitive). Only patch-level, direct, non-deprecated,
  advisory-free updates become patches, updating package.json and the
  lockfile pin together.
- src/patch.js: unified diff builder, git apply --check on a temp copy,
  re-scan proof with before and after finding counts. Unverified patches
  are downgraded to human decisions.
- src/sonar.js (Better tier): Omega agent reads SonarQube results from a
  saved sonar-report.json or live SonarQube Cloud API by project key,
  acts on them: safe code smells go to Tirion, security and blocker
  issues are refused to a human.
- src/tirion.js (Best tier handoff): every code change, meaning every
  patch and safe SonarQube issue, gets a handoff manifest in
  runs/tirion/ with the exact tirion --prompt command. TIRION_RUN=1 runs
  Tirion headless (binary resolved from TIRION_BIN, ~/.local/bin/tirion,
  or PATH). Default is queued, and the report says queued, never done.
- src/gate.js (Best tier merge gate): nothing is marked merge-ready
  until the SonarQube gate passes, tests pass, and every patch is
  verified. Refusals are recorded with reasons. The crew never merges.
- src/report.js: morning report with quantified outcome line, top 3
  actions with evidence, safe patches with git apply commands, merge
  gate verdict and refusals, Tirion handoffs, human decisions with risk,
  evidence table, run honesty. Nothing-found is stated plainly.
- src/findings.js, src/config.js: finding schema, ranking, persistence
  to runs/findings/ per cycle, TARGET_REPO and related configuration.
- src/index.js, src/agent-step.js: three agents (docs-fixer,
  dependency-risk, sonar-reader) as Omega governed commands with
  receipts, artefact paths recorded per step, phase deepening by cycle
  (scan, diagnose, patch-and-verify), report regenerated from saved
  findings each cycle, checkpoint after every step.
- README.md rewritten: quantified outcome first, problem, crew, run
  instructions, fixture smoke command, patch apply, full configuration,
  pull-the-plug steps, honest run notes.

## Proof, all run 2026-12-23

- npm test: 9 of 9 pass. Tests assert finding kinds, verified link and
  env patches, advisory ranked first, lockfile inventory, only the safe
  alpha patch generated, dependency patch re-scan proof with finding
  count dropping, Sonar act and refuse split, merge gate refusal paths,
  morning report contents, empty report honesty, no em dash.
- Two real failures were caught by tests and fixed, not hidden: the
  diff builder emitted a trailing empty context line so patches did not
  apply, and the dependency patch updated package.json but not the
  lockfile pin so the finding survived re-scan.
- Fixture smoke run through Omega, evidence in
  quality/evidence-fixture/: outcome 14 findings (2 critical, 2 high,
  4 medium, 6 low), 3 verified patches ready, 8 human decisions,
  3 cycles, 9/9 Omega receipts passed. Merge REFUSED because the
  fixture SonarQube gate is ERROR. Four Tirion handoffs queued with
  exact commands. Findings, patches and handoffs persisted.
- Pull-the-plug: started with STEP_DELAY_MS=5000, kill -9 after
  cycle-0 docs-fixer finished, checkpoint held exactly that one step.
  Restart log shows resumed-from-checkpoint,
  step-skipped-already-done for docs-fixer, then dependency-risk and
  sonar-reader ran. Excerpt in
  quality/evidence-fixture/pull-the-plug.log.
- Own repo scan by docs-fixer: 0 findings after README and .env.example
  were completed. The crew passes its own docs check.

## Honest gaps, reject-weak-output check

- Tirion handoffs are queued manifests in this evidence. Tirion binary
  0.6.0.998 exists at ~/.local/bin/tirion but TIRION_RUN=1 was not run
  in this build, so no claim that Tirion fixed anything in the loop yet.
  Best tier needs at least one live Tirion fix with diff and verdict.
- SonarQube gate for the real project was not read live in this build.
  Fixture gate ERROR proves the refusal path, not a passing gate.
  Stage 01 needs gate Passed on main for the submitted commit.
- The 6 hour log is the old checker version, a span with restart gaps,
  not the upgraded crew and not continuous. The upgraded crew has
  minutes of smoke proof. A fresh long run of the upgraded crew has not
  happened.
- Demo video with voice, owner approval, repo structure on GitHub, and
  submission form are outside this build and not done here.

## Recommendation

Show the owner this first cut by 20:00 Dhaka. If by 22:30 Dhaka the
evidence is still incomplete, meaning no live Tirion fix in the loop, no
SonarQube gate Passed on main, no owner-approved demo, recommend no
resubmit tonight. Submitting weak again costs trust; a missed deadline
costs one evening.
