# Night Shift stage 2 evidence

Date: 2026-12-23 Dhaka. Owner checkpoint: progress show at 20:00 Dhaka,
not a stop point. Improve until 10/10, submit only at 9/10 or above.
Nothing uploaded or submitted in stage 2.

## Live Tirion handoffs, real sessions, $0.00

Provider: OpenRouter profile, model nvidia/nemotron-3.5-lightning:free.

In-place live fixes first, which exposed two real loop flaws:
- sess_12e0b28aee4b1d9d: README broken link fixed, 18s, diff shown.
- sess_c9f3627277f9a737: .env.example API_KEY added, but this session
  also ran git checkout on README and reverted the previous fix.
- sess_8e4e54a503335c0a: duplicate import merged in src/app.js.
- sess_825ecd789e7559ff: link fix applied, session incomplete because
  the fixture has no test script and Tirion treated that as a failed check.

Fixes made from those failures, not hidden:
1. Tirion now runs in an isolated git worktree of the target repo, never
   in the human checkout. One handoff cannot revert another.
2. Prompt now says: edit only the named file, never git checkout or
   reset, no test script is not a failure, empty env value only.
3. Outcome is verified by captured diff, not exit code or model summary.
   Empty diff is recorded as tirion-no-diff-refused.
4. Session id is captured from Tirion stderr as well as stdout.
5. Dependency patch builder now handles compact JSON with no space after
   the colon, and patches for files with no trailing newline carry the
   git no-newline marker. Both were real failures found in stage 2.

Crew-loop verified fix after the isolation upgrade:
- sess_0f2d5c9e52ff8be6: docs-fixer broken link handoff, status
  tirion-fix-verified-diff, changedFiles README.md, diff saved at
  quality/evidence-stage2/tirion-live/handoff-docs-fixer-broken-link-readme-md-docs-setup-md.diff
- Next handoff (env API_KEY) hit OpenRouter free-models-per-day rate
  limit, 429, after 12 reconnect attempts. Recorded honestly as
  tirion-no-diff-refused. Switching to google/gemma-4-31b-it:free also
  stalled on the same account limit. No paid model was used.
- First attempt failure also kept: tirion-attempt1-failed.json, home
  directory group-write permission blocked Tirion storage, fixed with
  chmod go-w, and workspace relink after the VM restart.

Target repo working tree stayed clean during worktree handoffs. Verified
with git status after the run.

## SonarQube gate evidence path, live checked 2026-12-23

Project R453L_night-shift-crew, public API read, no sign-in:
- Quality gate status: NONE. Not Passed. Never claim Passed.
- Open issues: 1. MAJOR VULNERABILITY text:S8564 on package.json,
  dependency versions not predictable because the lock file is missing
  in the uploaded repo.
- Measures: ncloc 147, reliability A, maintainability A, security C
  (rating 3.0), duplications 0.0 percent. No coverage measure.
- Fork project R453L_night-shift-docs-drift-crew gate also NONE.

Exact fix path for the parent browser step:
1. Push the full current repo to github.com/R453L/night-shift-crew with
   correct structure: src/, test/, README.md, LICENSE, package.json and
   package-lock.json at root, runs/run-2026-12-23.log, quality evidence.
   The lock file alone resolves the only open Sonar issue.
2. Wait for SonarQube Cloud automatic analysis on main, then read
   https://sonarcloud.io/api/qualitygates/project_status?projectKey=R453L_night-shift-crew
   Gate must read OK on the submitted commit. NONE or ERROR means no submit.
3. If new issues appear on the larger codebase (900 lines now), fix them
   or hand safe ones to Tirion, push again, re-read the gate. Do not
   weaken the gate.
4. Only then record the Sonar page for the final demo cut and submit.

## Demo video, quality cut

File: demo/demo-quality.mp4, 96 seconds, 1280x720, H.264 plus AAC,
2.8 MB. Under the 3 minute limit. Builder: demo/make_quality_demo.py.
Voice: Piper local TTS, en_US-lessac-medium, disclosed synthetic voice.
Edge TTS was tried first and blocked by proxy TLS; Piper is local and
free. Audio loudnorm to -16 LUFS, measured mean -16.7 dB, max -1.5 dB.
Captions burned in, sentence by sentence. Scenes labelled LIVE or
REPLAY. Every terminal line comes from a command run during recording
or from saved real evidence. No slides, no staged output.

Scene proof: seeded broken repo link fails on screen, three Omega
agents run with receipts, 14 findings, 3 verified patches, merge
refused on Sonar gate ERROR, real Tirion diff and session ids,
pull-the-plug kill -9 and resumed-from-checkpoint with step skipped,
33 cycles and 66 receipts from the real Dec 23 log with restart gaps
stated in voice, tests 9 of 9, morning report close.

Frame QC done by eye on contact sheets in quality/evidence-stage2/frames/.
Three render rounds: fixed number mismatch (2 vs 3 patches, root cause
was the compact JSON patch bug), missing session id, line truncation,
slow reveal. Final frames readable, captions match voice sentences.

## Honest score against WINNING-STANDARD, stage 2

Scorecard estimate, inference labelled, competitors run Best tier loops
with draft PRs and clean 6.5 to 7 hour runs:
- Tirion and SonarQube, 25: now 13 to 16. Tirion is in the loop with
  verified diffs and refusals. Sonar gate still NONE, that caps it.
- Omega, 25: 14 to 17. Three named agents, governed receipts,
  checkpoint resume proven live. Still no LLM agent handoff or society.
- Together, 20: 12 to 15. Better tier proven, Best tier mechanism
  built (worktree Tirion plus gate refusal), one verified diff only
  because of the free model daily limit.
- Real-world, 20: 13 to 16. Real findings, verified patches, human
  decisions, refusal path. Fixture data is seeded, not a real repo yet.
- Demo, 10: 7 to 8. Voice, captions, labels, real capture. Synthetic
  voice and terminal-only visuals keep it below a polished 9.
Total estimate: 59 to 72 of 100. That is roughly 6 to 7 of 10.
Below the owner 9/10 submit bar. Do not submit yet.

Weakest parts, in order, next iteration:
1. Sonar gate Passed on main. Qualify gate, not polish. Browser push step.
2. Fresh long run of the upgraded crew, clean process, log matching the
   submitted version. Old log is the checker version with gaps.
3. More live Tirion fixes when the free model limit resets, or another
   free provider profile, so every handoff type has a verified diff.
4. Run the crew on a real public repo, not only the seeded fixture,
   and report real findings with a draft patch a human could merge.
5. Demo final cut after gate passes: Sonar page shot, owner voice if
   he offers 10 quiet minutes, otherwise keep Piper and disclose.

## Tests

npm test: 9 of 9 pass after every stage 2 code change.
Changed in stage 2: src/tirion.js (worktree isolation, diff verify,
session capture, provider flags), src/agent-step.js (target passed to
handoffs), src/dep-risk.js (compact JSON patch), src/patch.js
(no-newline marker), test fixture src/app.js (real duplicate import),
README.md (isolation and env docs), demo/make_quality_demo.py (new).

## Fresh upgraded long run, started stage 2

Started 2026-12-23 16:54 Dhaka, target is this repo itself, runs in
runs-upgraded/, interval 5 minutes, duration 6 hours, deadline
2026-12-23 22:54 Dhaka. Cycle 0 outcome: 4 findings, 4 verified
patches, 3/3 receipts. The crew found real drift in its own repo:
TIRION_PROVIDER_PROFILE, TIRION_MODEL, TIRION_MAX_HANDOFFS and
TIRION_TIMEOUT_MS missing from .env.example. Human applied that fix
the same hour; later cycles should show the findings gone. This run
is the submitted-version log if it completes cleanly. Do not kill it.
