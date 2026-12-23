# Night Shift demo video plan, winning standard

Deadline: 2026-12-24 00:29 Dhaka. Hard limit 3:00. Target cut 2:35.
Owner verdict on the two rejected cuts: slide merge is not a demo, and a
voiceless terminal recording is not a demo. This plan fixes both. Nothing
here uploads or submits. Owner sees the finished cut first.

## What winning hackathon demo videos do

Sources checked 2026-12-23: Devpost official demo guide
(info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video), Hackathon
Playbook pitch guide, openCanviz Devpost video breakdown, plus the house
standard in ~/workspace/rules/modern_standard_2026.md section 1.

1. First 20 to 30 seconds decide everything. Judge knows the problem, who
   it is for, and sees the product already running. No logo intro, no team
   intro, no tech stack first.
2. Shape for 3 minutes: problem 15s, live demo 90 to 120s, how it was
   built 30s, impact and next step 15s. Aim 2:30 to 2:40, finishing early
   reads confident. Judges are not required to watch past the limit.
3. Prove it works on screen. Screen recording of the real product doing
   the real job, end to end, with realistic data. Slideshow in place of a
   working demo can disqualify and always scores badly.
4. Show a failure and the recovery. The failure case is usually the point
   of the project. Specific numbers beat vague claims.
5. Name the sponsor tools early and show them in the middle of the
   product, not touched once at the edge. Pass or fail check comes first:
   theme fit and required tools.
6. Voiceover carries the story. One speaker, measured pace, script written
   and timed before recording. Text to speech is acceptable at most
   hackathons per Devpost, but a real human voice sounds like a person and
   AI written scripts all sound the same. Captions burned in, audio clear
   on a phone speaker, no copyrighted music.
7. Thumbnail and first frame explain the project before play is pressed:
   project name plus one sentence, readable small.
8. Every judging criterion gets its own visible moment, so the judge finds
   each scoresheet row without hunting.

## How this demo answers the Night Shift criteria

| Criterion | Demo moment that proves it |
| --- | --- |
| Agents do a real chore unattended | Seeded broken repo, crew finds 4 real faults live, morning report lists them |
| Tirion used to build | Real Tirion session edit on camera, then git diff of that edit |
| Omega agent framework | Both agents run as governed commands, receipts printed live |
| SonarQube quality gate on main | SonarQube Cloud page, gate status shown honestly |
| 6 hour unattended run log | Run log first and last timestamps, 33 cycles, 66 receipts |
| Pull-the-plug resume | Kill mid-cycle on camera, restart, resumed-from-checkpoint, no repeat |
| Morning report handover | Report opened last, findings read out |

Honesty gates, non negotiable: the Dec 23 run had restart gaps, say so in
one line and turn it into the resume proof. Sonar gate showed Not computed
with 1 security issue at last check, so either fix and re-analyse until
the gate passes before recording that shot, or show the real status and
say what is being fixed. Never say passing on camera unless the page says
passing at record time. Tirion shot only from a real session, never staged.

## The real problem demo, seeded faults

The rejected cuts showed the crew checking its own healthy repo, so
nothing visibly got solved. Fix: demo against a scratch copy seeded with
4 faults a judge can see in seconds.

Seed in /tmp/night-shift-demo, a copy of the repo:
1. README link to a file that does not exist: docs/setup-guide.md
2. npm script "deploy" in package.json, not mentioned in README
3. Env var DATABASE_URL in .env.example, not mentioned in README
4. One dependency pinned far behind latest, for example a very old
   version of a small package, so dependency-watch flags it against the
   npm registry

On camera: show the broken README link click failing, then run the crew,
then open the morning report and read the 4 findings. Problem, product,
result, all visible. That is the demo.

## Exact voiceover script, timed

About 340 words. At a calm 130 to 140 words per minute this lands near
2:35. Read aloud with a timer before recording. Cut setup words first if
over, never cut the demo.

[0:00 to 0:15, PROBLEM, broken link click on screen]
"Every repo rots quietly. A README link dies, a script nobody documented,
an env var nobody explained, a dependency three versions behind. Nobody
notices, until a new teammate does."

[0:15 to 0:30, SOLUTION, crew starting in terminal]
"This is Night Shift. Two agents take the boring chore while you sleep,
and leave you a morning report instead of surprises."

[0:30 to 1:05, LIVE DEMO, seeded faults found one by one]
"Watch it work on a repo with four planted faults. docs-drift checks
every README link, every npm script, every env var. dependency-watch
compares pinned versions with the npm registry. There: the dead link,
the undocumented deploy script, the missing env var, the stale
dependency. Four faults, found without me touching anything."

[1:05 to 1:25, HOW IT WAS BUILT, Tirion session and diff]
"I built the crew with Tirion, Sonar's coding agent. This is a real
Tirion session editing this project, and this is the diff it produced.
The agents themselves run on Omega, Future AGI's framework. Every step
is a governed command, and every step leaves a receipt."

[1:25 to 1:40, SONAR, SonarQube Cloud page]
"SonarQube Cloud analyses every push to main, so the code the agents
guard is itself guarded."

[1:40 to 2:15, PULL-THE-PLUG, kill and restart live]
"Now the pull-the-plug test. The crew is mid-job, and I kill it. No
warning, no cleanup. Restart. It resumes from its checkpoint, skips the
steps already done, and carries on. Nothing repeated, nothing lost. Our
real run needed this: the host restarted mid-shift, and the crew picked
itself back up."

[2:15 to 2:35, PROOF AND CLOSE, run log and morning report]
"The full run log: thirty-three cycles, sixty-six agent steps, every
receipt passed, first timestamp to last. And the morning report is the
handover I woke up to. Night Shift: boring chores, done while you
sleep."

Word count check before recording: count the script, divide by 135,
that is the minutes. Over 2:50 means trim lines, not faster talking.

## Screen record shot list

Record 1920x1080, terminal font at least 20pt, dark theme, no secrets,
no tokens, no personal tabs. One clean take per shot, edit together.
Cursor moves slow and deliberate. Zoom or highlight each finding as the
voice names it. Burned captions on every line.

| Shot | Time | Screen | Action |
| --- | --- | --- | --- |
| 1 | 0:00 | README in browser or editor | Click the dead setup-guide link, 404 or missing file visible |
| 2 | 0:15 | Terminal, clean | Type the start command, crew banner and first cycle appear |
| 3 | 0:30 | Terminal split with seeded files | Show the 4 faults quickly, then agent output flagging each one, highlight each flag |
| 4 | 1:05 | Tirion session | Real prompt, real edit, then git diff scroll |
| 5 | 1:25 | SonarQube Cloud project page | Gate status and ratings, zoom on the gate |
| 6 | 1:40 | Terminal | Start short run, wait one step, kill -9 or Ctrl+C mid-cycle, restart, resumed-from-checkpoint and step-skipped lines highlighted |
| 7 | 2:15 | Run log head and tail, morning report | Timestamps, 33 cycles, 66 receipts, report findings |
| 8 | 2:30 | Morning report, title card overlay | Project name plus one line: Two agents. One night shift. Zero surprises. |

Thumbnail: title card frame from shot 8, project name large, one
sentence under it, readable at small size. Upload own thumbnail, never
accept the auto picked frame.

## Voice options, checked locally 2026-12-23

Checked on this machine: ffmpeg present. No local TTS engine installed:
espeak, espeak-ng, piper, flite, festival all absent, and no edge_tts,
gtts, pyttsx3, kokoro, or Coqui TTS python package. House voice routes in
the registry are page voices with quota limits, not free for this.

Ranked options:
1. Owner's own voice. Best for judges, sounds like a person, zero cost.
   Record on phone in a quiet room, one line at a time, send the file,
   Muse syncs to picture. English script above is written short and
   simple for this.
2. Muse spoken audio tool. Parent agent can generate narration audio
   from this exact script through the spoken-audio skill. Fast, clean,
   but clearly synthetic. Acceptable per Devpost, weaker than option 1.
3. edge-tts free install. pip install edge-tts gives Microsoft neural
   voices, for example en-US-AndrewNeural or en-US-AriaNeural, no key,
   needs internet. Not installed yet, one command to add, test one line
   and listen before committing.
4. Google Cloud TTS demo or similar web tools. Last resort, slower,
   account friction.

Recommendation: option 1 if owner has 10 quiet minutes, else option 3
with a listened test line approved before full render. Never ship a cut
nobody has listened to end to end.

## Production steps, in order

1. Fix Sonar gate first: resolve the 1 security issue, push, re-analyse,
   confirm gate status on main. Record shot 5 only after this.
2. Seed the 4 faults in the scratch copy, run crew once privately,
   confirm all 4 are flagged in output and report. If a fault is not
   flagged, fix the check or change the seed, never fake the output.
3. Record shots 1 to 8 as separate clean takes.
4. Record or generate voiceover from the exact script, timed.
5. Edit: picture to voice, captions burned, finding highlights, title
   card last 3 seconds, loudness normalised, check on phone speaker.
6. QC gate before owner sees it: duration under 3:00, product running by
   0:30, voice on every segment, every criterion moment present, no
   slide-only segment, no secret on screen, thumbnail set.
7. Owner watches the full cut and approves. Only then upload public and
   edit the submission link. Deadline 2026-12-24 00:29 Dhaka, so upload
   finished at least 1 hour before, never at the deadline.
