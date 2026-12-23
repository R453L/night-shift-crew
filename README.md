# Night Shift: Docs Drift + Dependency Crew

Two AI agents take the night shift on a boring developer chore: keeping
docs and dependencies honest. Built with Tirion (Sonar) for the WeMakeDevs
Night Shift hackathon, run on Omega (Future AGI), checked by SonarQube Cloud.

## The crew

- **docs-drift** checks README local links, undocumented npm scripts and
  undocumented env vars from [.env.example](.env.example).
- **dependency-watch** compares pinned dependencies in package.json with
  the npm registry latest version.

Each agent step runs as an Omega governed command
(`@future-agi/omega-sdk` `defineHarness` + `runGovernedCommand`) and leaves
a receipt. Progress checkpoints to `runs/state.json` after every step
(atomic write), so the pull-the-plug test passes: kill the process mid-job,
restart it, and finished steps are skipped, never repeated. Every step is
timestamped in `runs/run-YYYY-MM-DD.log`, and `runs/morning-report.md` is
the handover report.

## Run it

Needs Node.js 22.18 or later. No API key needed for the deterministic checks.

```sh
npm install
npm start
npm test
```

## Configuration

- `INTERVAL_MS`: wait between cycles, default 300000 (5 minutes).
- `DURATION_MS`: total shift length, default 21600000 (6 hours).

Quick smoke run: `INTERVAL_MS=2000 DURATION_MS=8000 npm start`

## Pull-the-plug test

Start `npm start`, kill it mid-cycle, start it again. The log shows
`resumed-from-checkpoint` and `step-skipped-already-done` for finished
steps, then the crew carries on from the next unfinished step.

## Layout

- [src/index.js](src/index.js): Omega harness, cycle loop, checkpointing, morning report.
- [src/checks.js](src/checks.js): the two agents' checks.
- [src/agent-step.js](src/agent-step.js): one agent step, run as a governed command.
- [src/state.js](src/state.js): atomic checkpoint load/save.
- [test/checks.test.js](test/checks.test.js): tests, run with `npm test`.

## Honest run notes

Dec 23 2026 run had restart gaps and resumed from checkpoint without repeating steps.
