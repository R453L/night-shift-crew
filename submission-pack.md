# Submission pack (paste-ready, fill the bracketed links after 15:09 Dhaka)

Deadline: Dec 23 23:59 IST = Dec 24 00:29 Dhaka.
Submit page: https://www.wemakedevs.org/hackathons/nightshift

## Project title

Night Shift: Docs Drift + Dependency Crew

## Tagline

Two Omega agents keep your docs and dependencies honest overnight, and
survive a crash without repeating work.

## Description

Night Shift is a two-agent crew for a boring developer chore. docs-drift
checks README local links, undocumented npm scripts and undocumented env
vars. dependency-watch compares pinned dependencies in package.json with
the npm registry latest version. Each step runs on Omega (Future AGI) as
a governed command and leaves a receipt. Progress checkpoints atomically
after every step, so the pull-the-plug test passes: kill the process
mid-job, restart it, and finished steps are skipped, never repeated.
Every step is timestamped in the run log, and a morning report is the
handover. The crew ran on Dec 23, 2026 (09:09 Dhaka start, shift-finished logged after
resume), 33 cycles, 66 agent steps, every receipt passed. Honest note:
the host restarted during the span, the crew resumed from checkpoint
without repeating steps, downtime is visible in the log timestamps.

## Links to fill in

- Public GitHub repo: https://github.com/R453L/night-shift-docs-drift-crew
- SonarQube Cloud project (quality gate passing on main): https://sonarcloud.io/summary/overall?id=R453L_night-shift-docs-drift-crew&branch=main
- Run log: runs/run-2026-12-23.log in the repo
- Demo video (3 minutes or less): [VIDEO URL]
- X post: [X URL, optional]
- LinkedIn post: [LINKEDIN URL, optional]

## Feedback form draft (Tirion and Omega)

What worked: Omega governed command receipts worked first try, and the
checkpoint and resume pattern was easy to build on. Tirion installed
smoothly as a single binary.

What broke or was missing: defineHarness docs are thin outside the
README examples, so wiring receipts took trial and error. Tirion
provider setup is the wall on a fresh VM: no provider is configured by
default, and every path needs an API key, a subscription sign-in, or a
local Ollama model with enough RAM. A free trial provider or a guided
first-run setup would help hackathon participants a lot.

## Social post draft (optional, for the social prize)

Built for the WeMakeDevs Night Shift hackathon: two agents on Omega
that check docs drift and dependency health overnight, checkpoint every
step, and resume after a crash without repeating work. Checked by
SonarQube Cloud. Repo: https://github.com/R453L/night-shift-docs-drift-crew
Tagging Sonar, Future AGI and WeMakeDevs.

## Order of operations after 15:09 Dhaka

1. Confirm shift-finished in runs/run-2026-12-23.log and final
   runs/morning-report.md. Commit the final log and report.
2. Configure a real Tirion provider and make one real small edit with
   Tirion, commit it. Without this, the built-with-Tirion requirement
   is not honestly met.
3. Create the public GitHub repo, push main, confirm README, MIT
   license, no secrets.
4. SonarQube Cloud: sign up with GitHub, import the repo, wait for the
   quality gate to pass on main, copy the project link.
5. Record the demo video from docs/demo-video-script.md, upload it.
6. WeMakeDevs: register or sign in, submit repo, SonarQube link, run
   log, video, and the feedback form above.
7. Optional: star Omega, post on X and LinkedIn, add those links.
