# Submission pack (paste-ready, updated 2026-12-23 evening Dhaka)

Deadline: Dec 23 23:59 IST = Dec 24 00:29 Dhaka.
Submit page: https://www.wemakedevs.org/hackathons/nightshift
Protected owner windows: Twin Town 21:00 Dhaka, Krampus 23:00 Dhaka.
Do not submit before the fresh run finishes at 22:54 Dhaka and the
final checker passes. Upload demo and submit in the 22:54 to 00:29
window, around Krampus.

## Project title

Night Shift: Docs Drift + Dependency Crew

## Tagline

Outcome first: 14 findings, 3 verified patches, 8 human decisions,
1 merge refused on the fixture gate. Three Omega agents, Tirion fixes,
SonarQube decides, a human merges.

## Description

14 findings (2 critical, 2 high, 4 medium, 6 low), 3 verified patches
ready, 8 human decisions, merge refused because the SonarQube gate
failed on the seeded broken-repo fixture. On this repo's own main
branch the SonarQube Cloud quality gate is Passed, verified live
2026-12-23 from the public API, project R453L_night-shift-crew, every
condition OK.

Point Night Crew at a Node repo before sleep. docs-fixer scans Markdown
links, anchors and env drift. dependency-risk inventories the lockfile
and ranks advisories and semver risk. sonar-reader reads SonarQube
results and refuses blocker issues to a human. Every code change is
handed to Tirion in an isolated git worktree, the diff is captured and
verified, and an empty diff is refused, never claimed. Nothing is
marked merge-ready until SonarQube passes, tests pass and every patch
is verified. Each agent step is an Omega governed command with a
receipt, checkpointed after every step: kill it mid-job, restart, and
finished work is skipped, never repeated.

Runs, stated honestly: Dec 23 checker run, 33 cycles, 66 receipts
passed, host restart gaps recovered from checkpoint. Fresh upgraded
run started 2026-12-23 16:54 Dhaka, deadline 22:54 Dhaka, resumed
from checkpoint after a host restart at 17:45 Dhaka with no step
repeated. Tests 9 of 9 pass.

## Links

- Public GitHub repo: https://github.com/R453L/night-shift-docs-drift-crew
  Parent must verify this is the repo carrying the current code and
  the Passed gate before submitting. Sonar project verified live:
  R453L_night-shift-crew.
- SonarQube Cloud, gate Passed:
  https://sonarcloud.io/summary/overall?id=R453L_night-shift-crew&branch=main
- Run logs: runs/run-2026-12-23.log and runs-upgraded/console.log
- Demo video: demo/demo-v4.mp4, upload URL to fill: [VIDEO URL]
- Screenshots and architecture: docs/screenshots/ in the repo

## Feedback form draft (Tirion and Omega)

What worked: Omega governed command receipts, checkpoint and resume,
Tirion isolated worktree diffs verified by capture, not by summary.
What broke: Omega governed commands do not inherit the parent
environment, so Tirion config had to be passed explicitly as arguments.
A second crew beside a live shift needs its own harness root. Tirion
provider setup on a fresh VM needs an API key, and the free model daily
limit can refuse handoffs, which the crew records honestly.

## Social post draft (optional, for the social prize)

14 findings, 3 verified patches, 8 decisions, 1 merge refused.
Night Shift: three Omega agents patrol docs, dependencies and Sonar
findings overnight, Tirion fixes in isolated worktrees, SonarQube
gate Passed on main, a human merges. Built for WeMakeDevs Night
Shift, tagging Sonar, Future AGI and WeMakeDevs.
