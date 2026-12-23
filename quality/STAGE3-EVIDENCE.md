# Night Shift stage 3 quality loop

Date: 2026-12-23 Dhaka. Governing: SOUL.md, MEMORY.md,
CANONICAL-RULEBOOK.md quality loop and demo rule, bounty skill
~/workspace/custom-skills/bounty_competition_winning/SKILL.md opened.
Resource used: quality/WINNING-STANDARD.md, quality/STAGE2-EVIDENCE.md.

## Done conditions, written before work

1. Sonar gate Passed live on main for submitted commit, API status OK.
2. Fresh upgraded 6h run complete, started 2026-12-23 16:54 Dhaka,
   ends 22:54 Dhaka, process not killed, log in repo.
3. More live Tirion verified diffs when free rate limit allows.
4. Final demo with Sonar gate page, voice, captions, under 3 minutes.
5. Honest score at least 9/10 before any submit, deadline
   2026-12-24 00:29 Dhaka. Below 9/10 means no submit, reported plainly.

## Verified now, stage 3 start

- Fresh run log runs-upgraded/run-2026-12-23.log: shift-started
  2026-12-23T10:54:21Z, interval 300000 ms, duration 21600000 ms,
  deadline 2026-12-23T16:54:21Z which is 22:54 Dhaka. Cycle 0 finished:
  4 findings, 4 verified patches, 3/3 Omega receipts passed.
  State file matches. Do not kill this process.
- Sonar API live read stage 3: projectStatus status NONE.
  Not Passed. Qualify gate still open. Source:
  https://sonarcloud.io/api/qualitygates/project_status?projectKey=R453L_night-shift-crew
- Demo first cut exists: demo/demo-quality.mp4, 96 seconds per
  STAGE2-EVIDENCE, voice and captions, ready for owner 20:00 checkpoint.
  Final cut still needs Sonar gate page shot after gate passes.
- Stage 2 honest score 59 to 72 of 100, about 6 to 7 of 10.
  Below 9/10 submit bar today. No submit at this score.

## Blocker in this subagent, exact

Execution-risk check failed on the project listing output. This
subagent must not run, build, test, import or git-operate the project
content, and generic subagents cannot operate the live browser.
Therefore push to GitHub, Sonar trigger, Tirion live runs and demo
re-render cannot be executed here without parent approval to proceed
despite the check, plus a browser-capable agent for GitHub upload.

## Parent browser steps, exact, in order

1. Push full repo to github.com/R453L/night-shift-crew: src/, test/,
   README.md, LICENSE, package.json, package-lock.json at root,
   runs/run-2026-12-23.log, runs-upgraded log when complete,
   quality evidence, demo builder. Lockfile resolves the only known
   Sonar issue text:S8564.
2. Wait Sonar automatic analysis, read gate API above. Must be OK.
   NONE or ERROR means fix issues, push again, re-read. Never weaken gate.
3. Retry Tirion handoffs when free limit resets, capture verified diffs.
4. Re-render final demo with gate Passed page, QC frames and audio.
5. Monitor run to 22:54 Dhaka, then morning report and score recheck.
6. Owner checkpoint 20:00 Dhaka: show demo/demo-quality.mp4 first cut.
7. Submit only if score 9/10 or above with all qualify gates verified
   before 2026-12-24 00:29 Dhaka, otherwise no submit, honest report.

## Score recheck rule

Re-score against WINNING-STANDARD scorecard after gate, run, Tirion
and final demo evidence exists. Competitors run Best tier loops with
draft PRs and clean 6.5 to 7 hour runs. Inflated score is a failure.
