# Night Crew: maintenance agents that hand you decisions, not logs

Outcome on the bundled broken-repo fixture: 14 findings (2 critical, 2 high,
4 medium, 6 low), 3 verified patches ready, 8 human decisions, merge
refused because the SonarQube gate failed. That refusal is the product
working as designed.

Point Night Crew at a Node repo before sleep. Three Omega agents work the
boring maintenance chore overnight and leave a morning report with ranked
actions, ready-to-apply patches proven by re-scan, and clear human
decisions for the risky items. Nothing merges until SonarQube passes, and
a human merges.

## The crew

- **docs-fixer** scans every Markdown file for broken local links and
  anchors, suggests the moved target with a confidence score, and checks
  env vars three ways: read in source, listed in [.env.example](.env.example),
  documented in docs. High-confidence fixes become patches.
- **dependency-risk** inventories direct and transitive dependencies from
  package-lock.json, ranks security advisories first, then deprecated,
  then major, minor and patch updates by semver. Only safe patch-level
  direct updates become patches. Major updates are human decisions.
- **sonar-reader** reads SonarQube results (saved sonar-report.json or
  live SonarQube Cloud API) and acts: safe code smells are handed to
  Tirion, security and blocker issues are refused to a human.

Every code change is handed to Tirion: each patch and safe SonarQube
issue gets a manifest in runs/tirion/ with the exact headless command
`tirion --prompt ...`. With TIRION_RUN=1 the crew runs Tirion itself,
in an isolated git worktree of the target repo, captures the diff to
runs/tirion/, and refuses to claim a fix when the diff is empty. One
handoff can never revert another, and your checkout is never touched.
The merge gate in [src/gate.js](src/gate.js) marks patches merge-ready
only when the SonarQube gate passes, tests pass, and every patch is
verified. Otherwise it records a refusal with the reason.

Each agent step runs as an Omega governed command
(`@future-agi/omega-sdk` defineHarness plus runGovernedCommand) and
leaves a receipt. Findings persist to runs/findings/, patches to
runs/patches/, handoffs to runs/tirion/. Progress checkpoints to
runs/state.json after every step with an atomic write.

## Run it

Needs Node.js 22.18 or later.

```sh
npm install
npm test
npm start
```

Try it on the fixture repo with a real problem in it:

```sh
TARGET_REPO=test/fixtures/broken-repo RUNS_DIR=/tmp/nightcrew-smoke INTERVAL_MS=1000 DURATION_MS=2500 TESTS_PASSED=1 npm start
cat /tmp/nightcrew-smoke/morning-report.md
```

Apply a verified patch yourself, in the target repo:

```sh
git apply runs/patches/docs-readme-md-docs-setup-md.patch
```

## Configuration

- TARGET_REPO: repo to work on, default this repo.
- RUNS_DIR: where findings, patches, handoffs, log and report go.
- STATE_PATH: checkpoint file, default RUNS_DIR/state.json.
- INTERVAL_MS: wait between cycles, default 300000 (5 minutes).
- DURATION_MS: total shift length, default 21600000 (6 hours).
- STEP_DELAY_MS: pause after each agent step, for pull-the-plug demos.
- REGISTRY_TIMEOUT_MS: npm registry timeout per package.
- DEP_METADATA_PATH: cached dependency metadata file, optional. A
  nightcrew.deps.json in the target repo is also read, which keeps runs
  deterministic offline.
- SONAR_REPORT_PATH: saved SonarQube API JSON to read.
- SONAR_PROJECT_KEY: SonarQube Cloud project key for live API reads.
- TIRION_BIN: path to the tirion binary, optional.
- TIRION_RUN: set to 1 to run Tirion headless for each handoff.
- TIRION_PROVIDER_PROFILE and TIRION_MODEL: optional Tirion provider
  profile and model for headless runs, for example openrouter and a
  free model. TIRION_MAX_HANDOFFS caps live runs per agent step.
- TESTS_PASSED: set to 1 only when the test suite really passed. The
  merge gate refuses merge-ready without it.

## Pull-the-plug test

```sh
TARGET_REPO=test/fixtures/broken-repo RUNS_DIR=/tmp/nightcrew-plug STEP_DELAY_MS=5000 DURATION_MS=60000 npm start
```

Kill it mid-cycle with Ctrl+C or kill -9, then run the same command
again. The log shows resumed-from-checkpoint and
step-skipped-already-done for finished steps, then the crew carries on
from the next unfinished step. Finished artefacts are not regenerated.

## Layout

- [src/index.js](src/index.js): Omega harness, cycle loop, checkpointing, report regeneration.
- [src/docs-fixer.js](src/docs-fixer.js): Markdown, anchor and env scanning, confidence patches.
- [src/dep-risk.js](src/dep-risk.js): lockfile inventory, advisory and semver risk, patches.
- [src/sonar.js](src/sonar.js): SonarQube results reader.
- [src/tirion.js](src/tirion.js): Tirion handoff manifests and headless runner.
- [src/gate.js](src/gate.js): merge gate, refusals, quantified outcome.
- [src/patch.js](src/patch.js): unified diff builder, temp-copy apply and re-scan proof.
- [src/report.js](src/report.js): morning report builder.
- [src/findings.js](src/findings.js): finding schema, ranking, persistence.
- [src/config.js](src/config.js): configuration from environment.
- [src/agent-step.js](src/agent-step.js): one agent step as a governed command.
- [src/state.js](src/state.js): atomic checkpoint load and save.
- [src/checks.js](src/checks.js): backward compatible wrappers.
- [test/upgrade.test.js](test/upgrade.test.js): fixture proof tests.
- [test/checks.test.js](test/checks.test.js): original tests.

## Honest run notes

The Dec 23 2026 overnight run (runs/run-2026-12-23.log) was the earlier
checker version: 33 cycles, 66 passed receipts, with host restart gaps
and checkpoint resumes. It was a 6 hour span with downtime, not 6 hours
continuous, and it did not produce findings or patches. The upgraded
crew in this README is newer than that log and has fixture smoke proof,
not yet a fresh 6 hour run. Tirion made one real edit earlier in the
build (see BUILD-LOG.md); handoffs in the upgraded crew are queued
manifests unless TIRION_RUN=1 actually ran them, and the report says
which. SonarQube gate state is reported exactly as read; this README
does not claim a passing gate.
