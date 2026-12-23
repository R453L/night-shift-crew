# Demo video script and storyboard (target 2:40, hard limit 3:00)

Record after the 6-hour run ends at 15:09 Dhaka, so the final log lines
and morning report are real. Do not stage a Tirion session: the Tirion
segment is recorded only after a real provider is configured and Tirion
makes a real small edit (see SUBMISSION.md). If no provider is ready,
say so on camera instead of faking it, and accept the weaker entry.

## Storyboard

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00 to 0:15 | Terminal, morning-report.md open | "This is Night Shift. Two agents spent six hours checking that this repo's docs and dependencies stayed honest, and this morning report is what I woke up to." |
| 0:15 to 0:45 | Tirion session in this repo making one real small edit, then git diff | "I built the crew with Tirion, Sonar's coding agent. Here it is making a real change to the project, and here is the diff it produced." |
| 0:45 to 1:10 | src/index.js harness lines, then a live cycle in the terminal | "The agents run on Omega, Future AGI's framework. docs-drift checks README links, undocumented scripts and env vars. dependency-watch compares pinned versions with the npm registry. Every step is a governed command and leaves a receipt." |
| 1:10 to 1:25 | SonarQube Cloud project page, quality gate passing on main | "SonarQube Cloud checks every push, and the quality gate on main is passing." |
| 1:25 to 2:15 | Pull-the-plug: start a short run, kill it mid-cycle, restart, show resumed-from-checkpoint and skipped finished steps | "Now the pull-the-plug test. I start the crew, kill it mid-job, and restart it. It resumes from its checkpoint, skips the steps already done, and carries on with the next one. Nothing is repeated, nothing is lost." |
| 2:15 to 2:40 | runs/run-2026-12-23.log first and last timestamps, morning report | "The full run log shows six hours of unattended cycles, every receipt passed, and the morning report sums it up. That is the night shift: boring chores done while you sleep." |

## Exact terminal sequence for the pull-the-plug segment

Use a scratch copy so the real run state is never touched:

```sh
cp -r ~/workspace/bounty/night-shift /tmp/night-shift-demo
cd /tmp/night-shift-demo
rm -rf runs/state.json
INTERVAL_MS=3000 DURATION_MS=60000 npm start
```

Wait for one cycle to finish, press Ctrl+C mid-cycle, then run the same
command again and point at `resumed-from-checkpoint` plus the first new
cycle number. Keep this whole segment under 50 seconds; speed the wait
up in editing if needed, but do not cut the kill or the resume line.

## Pre-record checklist

- [ ] Run finished: last log line is shift-finished, morning report final
- [ ] Tirion provider configured and one real edit ready to show
- [ ] SonarQube Cloud gate passing on main, page open
- [ ] Terminal font large, no secrets or tokens on screen
- [ ] Total runtime checked at 3:00 or under before upload
