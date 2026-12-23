# Demo v3 and product evidence 2026-12-23 evening Dhaka

Skills used, full paths:
~/workspace/custom-skills/bounty_competition_winning/SKILL.md
~/workspace/custom-skills/facebook_page_reel_production/SKILL.md
/opt/muse/skills/spoken-audio/SKILL.md
Rules: CORE.md, rules/general.md A14 A15 A16 A25 B1, rules/bounty.md F13.

Quantified outcome first: README line 1, submission pack tagline and
description, demo segment 0 voice and frame: 14 findings, 3 verified
patches, 8 human decisions, 1 merge refused on the fixture gate.

Sonar gate Passed scene: live public API read 2026-12-23 17:45 Dhaka,
project R453L_night-shift-crew, status OK, all 5 conditions OK
(reliability 1, security 1, maintainability 1, duplicated density 0.6
against limit 3, hotspots reviewed 100.0). Demo segment 5 and README
screenshot 04 show it. Fixture gate ERROR refusal stays separate.

Demo: demo/demo-v3.mp4, 99.8s, 1280x720, mean volume minus 16.6 dB,
max minus 1.4 dB, karaoke captions, magnus voice, music bed ducked.
Denser terminal frames: 17px mono, 22 lines per frame, 112 char wrap,
55 percent of lines shown at scene start. Frame QC by eye:
quality/evidence-v3/f5.png outcome first, f65.png gate Passed.
Builder: demo/make_demo_v3.py. No upload, no submit.

README: 5 annotated screenshots plus architecture diagram in
docs/screenshots/, builder demo/make_screenshots.py, every line from
real logs, report, diff or the live gate API values.

Product fixes found by running it, tests 9 of 9 after each:
1. OMEGA_ROOT env: a second crew beside the live overnight shift no
   longer dies on the harness root lock.
2. Tirion config passed explicitly to agent-step: Omega governed
   commands do not inherit parent env, so TIRION_RUN was silently
   ignored and handoffs stayed queued. Now live runs really run.

Fresh run monitor: process had died in the 17:36 Dhaka host restart
after cycle 6. Resumed from checkpoint 17:45 Dhaka, pid 10361,
resumed-from-checkpoint logged, cycle 7 and 8 passed, 27 of 27
receipts at 17:50 Dhaka, deadline 22:54 Dhaka unchanged. Gap
17:24 to 17:45 Dhaka is honest host downtime, no step repeated.
Do not kill it.

Tirion live attempt: rate limit not the blocker this time. Two real
sessions, sess_75aa6932637a795e and sess_790140cd0e2d4044, both
tirion-no-diff-refused after OpenRouter DNS lookup failures and
reconnect attempts. Evidence in quality/evidence-v3/tirion-attempt/.
No new diff claimed. Earlier verified diff stands.

Honest score: demo 8.5 of 10, product 8 of 10. Below the 10 of 10
hackathon bar until the fresh run completes at 22:54 Dhaka, the
current code is pushed and the gate re-reads Passed on that commit,
and a checker subagent passes the card. No submit yet.
Protected: Twin Town 21:00 Dhaka, Krampus 23:00 Dhaka, deadline
2026-12-24 00:29 Dhaka.
