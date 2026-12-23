# Night Shift improve round, 2026-12-23 19:40 Dhaka

Owner approval: 18:36 Dhaka yes to running and editing project code;
19:39 Dhaka improve and submit attempt continues after GATE FAIL,
iterate to 10/10. This round: no submit, no push.

## Checker FAILs and what changed

1. Fresh 6h run incomplete. The run process was dead when checked:
   pid 10361 gone, last cycle 17 finished 18:41 Dhaka. Resumed from
   checkpoint at 19:41 Dhaka, pid 3298, cycle 18 finished with
   57/57 Omega receipts passed, no step repeated. Deadline is still
   2026-12-23T16:54:21Z, 22:54 Dhaka, computed from the checkpoint
   start time. Honest gap: about 18:41 to 19:41 Dhaka with no cycles.
   The run completes only at 22:54 Dhaka; until then this stays open.
2. Best tier live loop not proven end to end. The live run now reads
   SonarQube Cloud directly (SONAR_PROJECT_KEY set): gate OK, source
   sonarcloud.io project R453L_night-shift-crew, verified again from
   the public API this round, every condition OK. One open issue:
   MAJOR CODE_SMELL javascript:S8786 at src/docs-fixer.js:27. The fix
   is in this tree: closing heading hashes are stripped with a linear
   scan, no backtracking regex. It clears on the next SonarQube
   analysis after push; until push, the live issue stays open and the
   morning report says so. TESTS_PASSED=1 is now recorded for the
   resumed run after a real test run, so the merge gate no longer
   refuses for a missing test result.
3. Push-ready exact tree. The whole upgraded tree is committed
   locally: 7d12f12 and 0a7ff7c on top of ca91ff3. No remote is
   configured in this clone and nothing was pushed. Working tree
   clean apart from ignored artefacts. A push of HEAD is now the
   exact tree the README describes.
4. Clean pack stale and cluttered. Rebuilt as night-crew-clean-v2.zip
   from git archive of HEAD: tracked files only, no zips, no pid or
   log files, no node_modules, no evidence frames, no demo videos.
   Verify with: unzip -l night-crew-clean-v2.zip
5. Competitor bar. Still the honest gap: fixture patches and one
   earlier crew-loop Tirion verified diff, no draft PR evidence, and
   the live run produces one real finding with its fix in tree, not a
   merged fix. This round narrows it, it does not close it.

## Bugs found and fixed this round

- Morning report read stale artefacts: filenames were sorted
  lexically, so cycle-9 beat cycle-17 and resolved env findings and
  queued Tirion handoffs stayed in the report. Latest artefact per
  agent is now chosen by numeric cycle, handoffs come from the latest
  artefact only. Regression test added; suite is 10 tests, 10 pass.
- Report contradiction: verdict REFUSED / HELD printed together with
  "No refusals. Verified patches are merge-ready" when zero patches
  existed. Report now says held, not merge-ready, in that state.
- Outcome grammar: "1 finding", not "1 findings".

## Tirion live handoff this round

One live handoff was run through the crew's own tirionHandoffs path,
isolated git worktree of HEAD, provider openrouter, model
nvidia/nemotron-3.5-lightning:free, finding: gate verdict wording in
src/gate.js. First attempt refused with no diff because the home
directory was group-writable again after a host restart; fixed with
chmod go-w, the same fix as stage 2, then retried. Retry session
sess_b2e19e40c00fecef ran 255 seconds and produced no diff: OpenRouter
429, free-models-per-day limit on the free model, 12 reconnect
attempts. The crew recorded tirion-no-diff-refused and claimed no fix.
Manifest: quality/tirion-live-1940/tirion/handoff-sonar-reader-gate-verdict-held-vs-refused.json.
The gate verdict fix was then made directly in src/gate.js with tests
for all three verdict states, and is not credited to Tirion. A live
Tirion diff this round stays blocked on the free model daily limit;
earlier verified Tirion diffs remain in quality/evidence-stage2/.

## Remaining before submit

- 6h run reaches 22:54 Dhaka, shift-finished in the log, final
  morning report captured.
- Push HEAD, wait for SonarQube analysis, confirm gate OK and the
  S8786 issue closed on the pushed commit.
- Demo video upload and WeMakeDevs form, parent browser steps.
- No submit below 9/10, per owner rule.
