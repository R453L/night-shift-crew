# Night Shift submission checklist (deadline Dec 23 23:59 IST = Dec 24 00:29 Dhaka)

Honest status as of 2026-12-23 10:35 Dhaka (cloud prep, no browser used).

Verified done:
- [x] Two Omega agents (docs-drift, dependency-watch), governed commands,
      receipts passed. Omega use is real: @future-agi/omega-sdk 1.9.0.
- [x] Crash-safe checkpoint, pull-the-plug proof in docs/pull-the-plug-proof.log
- [x] 6-hour run alive: started 2026-12-23 09:09 Dhaka, ends 15:09 Dhaka.
      At 10:35 Dhaka the process (pid in runs/run.pid) was running and
      cycle 14 had finished, 15 cycles, 30 agent steps, every receipt
      passed, no non-passed receipts. Log: runs/run-2026-12-23.log
- [x] Honest gap in the run: cycle 9 finished 09:54 Dhaka, the process
      was restarted and resumed from checkpoint at 10:14 Dhaka with no
      steps repeated. The 6-hour span holds, but there is a roughly
      20-minute downtime inside it. Do not hide this.
- [x] Tests 3/3 pass (re-run 2026-12-23 10:34 Dhaka), README, MIT license,
      .env.example, one local commit cb585bb on main, no remote yet
- [x] Tirion CLI 0.6.0.998 installed (~/.local/bin/tirion), workspace
      relinked, doctor now shows warnings only, no errors
- [x] Demo video script and storyboard: docs/demo-video-script.md
- [x] Paste-ready submission text: docs/submission-pack.md

Tirion provider, checked honestly, nothing faked:
- No provider is configured. `tirion auth status` shows every provider
  not configured and no stored credential. README currently says
  "Built with Tirion", which is NOT yet true. Either make a real Tirion
  edit before submitting or change that line.
- Ollama: listed by Tirion but auth disabled, no ollama binary on this
  VM, nothing answering on localhost:11434. Installing Ollama plus a
  tool-capable model is free, but this VM had only about 650 MB RAM
  available at check time, so do not try it while the 6-hour run is
  live. After 15:09 it is a possible free path, still risky on RAM.
- Free API key paths, all need a browser signup by the parent or owner:
  Groq, Google Gemini API (AI Studio), Cerebras, OpenRouter free models.
  Then `tirion auth set <provider>` stores the key.
- Subscription sign-in paths, only if the owner already has one:
  GitHub Copilot or OpenAI Codex via `tirion auth login <profile>`,
  Claude Code if installed (it is not on this VM).

Blocked, needs parent browser sign-in, in order after 15:09 Dhaka:
- [ ] Confirm shift-finished in the run log, commit final log and
      morning report (cloud, no browser)
- [ ] Tirion provider signup or sign-in, one real Tirion edit, commit it
- [ ] Public GitHub repo: connector is connected as R453L, search found
      no night-shift repo yet. Create repository and push files needs
      write approval. Suggested name: night-shift-docs-drift-crew
- [ ] SonarQube Cloud signup with GitHub, import repo, quality gate
      passing on main, copy project link
- [ ] Demo video recording and upload (script ready, 2:40 target)
- [ ] WeMakeDevs registration or sign-in and submit form: repo,
      SonarQube link, run log, demo video, feedback form
- [ ] Optional: star Omega, X and LinkedIn posts tagging Sonar,
      Future AGI, WeMakeDevs

Feedback draft is in docs/submission-pack.md.

Update 2026-12-23 13:47 Dhaka: the run process had died after cycle 30
finished 11:55 Dhaka. It was resumed from checkpoint at 13:47 Dhaka,
cycle 31 passed both agents, pid updated in runs/run.pid. Second honest
gap inside the 6 hour span: 11:55 to 13:47 Dhaka. Watchdog check set
14:30 Dhaka, finish and submit work set 15:15 Dhaka, deadline unchanged
2026-12-24 00:29 Dhaka. Registration confirmed by WeMakeDevs email
received 11:39 Dhaka.

Update 2026-12-23 15:52 Dhaka: run resumed, shift-finished logged
09:43 UTC, 33 cycles, 66 steps, tests 3/3. Honest gaps inside span:
09:54-10:14, 11:55-13:47, 14:28-15:43 Dhaka approx. Tirion provider
configured via existing OpenRouter key, free model
nvidia/nemotron-3.5-lightning:free, session sess_c1febb2c9bfb380c,
real README edit, $0.00. Repo: https://github.com/R453L/night-shift-docs-drift-crew
Sonar: https://sonarcloud.io/summary/overall?id=R453L_night-shift-docs-drift-crew&branch=main
Remaining parent-browser: demo video upload, WeMakeDevs submit form.
