# Demo v4 evidence 2026-12-23 evening Dhaka

Maker fix for the checker FAIL on demo v3 in ~/workspace/tasks/night-shift.md
(99.8s, 1280x720, lines truncated at right edge, mostly empty terminal).

Rules and skills read before building: ~/workspace/CORE.md,
~/workspace/rules/general.md (A14, A15, A16, A17, A25, B1),
~/workspace/rules/bounty.md (F13), ~/workspace/rules/video.md
(D3, D5, D6, D14, D15), ~/workspace/tasks/night-shift.md,
quality/DEMO-V3-EVIDENCE.md, quality/WINNING-STANDARD.md,
~/workspace/custom-skills/facebook_page_reel_production/SKILL.md.
Page voice and edit standard applied: one connected story, hook and
quantified outcome in the first seconds, audio finished before picture,
music bed ducked under voice, karaoke captions with the spoken word
highlighted, frame QC by eye at every scene, no em dash or en dash.

Deliverable: demo/demo-v4.mp4
Builder: demo/make_demo_v4.py (own builder, no project code executed,
every number and line copied from verified evidence: DEMO-V3-EVIDENCE,
the checker card, quality/evidence-fixture/morning-report.md, README).
Scenes are labelled REPLAY where the evidence is earlier real work.
The Sonar scene is labelled with its live read time, 2026-12-23
17:45 Dhaka, project R453L_night-shift-crew. No live claim is faked.
No upload, no submit.

Measured, ffprobe and ffmpeg on the final file:
- duration 163.9s (2:44, inside the F13 2 to 3 minute bar)
- video h264 1920x1080, audio aac, size 7,376,152 bytes
- sha256 18ea238f9466d027b5bb226da62b6b91a5fcbd896c318d51c6e57380b7c7ccd8
- mean volume minus 16.4 dB, max volume minus 1.4 dB
- silencedetect at minus 45 dB, 1.2s: 0 silence starts
- em dash and en dash scan of builder script: 0 hits

Scenes, 9, product running screen in every scene (animated terminal
panel with line reveal and cursor, stat cards, progress bar):
1. Outcome first: 14 findings, 3 verified patches, 8 human decisions,
   1 merge refused, morning report lines.
2. The boring rot: dead link, missing API_KEY, alpha and epsilon.
3. The crew at work: 3 Omega agents, 9/9 receipts, checkpoints.
4. Verified, then refused: 3 patches with re-scan proof, gate ERROR.
5. Tirion makes the fix: real verified diff, isolated worktree,
   session ids sess_12e0b28aee4b1d9d, sess_8e4e54a503335c0a,
   sess_c9f3627277f9a737.
6. SonarQube decides: gate Passed frame, all 5 conditions OK
   (1, 1, 1, 0.6 against limit 3, 100.0).
7. Pull the plug: kill -9 mid job, resumed-from-checkpoint,
   step skipped, real host restart recovery, deadline 22:54 Dhaka.
8. The morning report: top actions, ready patches, 8 decisions.
9. Close: tests 9/9, cycle 9 finished 17:55 Dhaka, 30/30 receipts,
   downtime gap stated, human merges.

Frame QC by eye, quality/evidence-v4/ (f7, f22, f38, f55, f74, f94,
f112, f130, f150, f162, contact.png): first render failed QC, scene
titles and footer chips overflowed into the terminal panel. Fixed with
pixel measured auto-fit fonts, shortened chips, faster line reveal and
dynamic line spacing, then rebuilt and rechecked. Final frames show no
truncated line (builder also asserts every terminal line fits the
panel width in pixels), no mostly empty terminal, captions legible
with the current word highlighted. Voice: avocado_v2:magnus at speed
96, same voice as v3, loudness normalised, music ducked by sidechain.
ASR transcript check not run: no whisper binary on this machine, stated
honestly, not claimed.

Honest maker score: demo 8.5 of 10. F13 shape is now met (2 to 3 min,
1080p, product running from the first seconds, quantified outcome
first, voice and captions). What keeps it below the 10 of 10 hackathon
bar: scenes are a rendered replay of real evidence, not a raw screen
recording of the crew and Tirion running live; voice is TTS, not
human; the fresh 6 hour run, Tirion live diff and push plus gate
re-read items on the checker card are outside this demo fix and still
open. A separate checker subagent must score it, per CORE.md. The
maker does not pass own work. No submit made.
