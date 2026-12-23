# Night Shift winning standard

Researched 2026-12-23, about 16:28 Dhaka. Deadline 2026-12-24 00:29 Dhaka,
which is 2026-12-23 23:59 IST. About 8 hours remained at research time.
No submission was made for this report and no browser sign-in was used.

Sources read first, per prework gates: docs/submission-pack.md,
SUBMISSION.md, README.md, BUILD-LOG.md, docs/demo-video-script.md,
~/workspace/rules/prework_gates.md, ~/workspace/rules/modern_standard_2026.md,
~/workspace/rules/resource_registry.md (relevant rows), and
~/workspace/custom-skills/bounty_competition_winning/SKILL.md.
Registry tools that fit this lane: ffmpeg for video QC, the bounty skill
for the quality gate, and the modern standard hackathon checklist.
No parked tool changes the bar below. The bar is set by the official
scorecard and by public competitor entries.

## 1. The official bar, in the organiser's own structure

Official page: https://www.wemakedevs.org/hackathons/nightshift
Rules page: https://www.wemakedevs.org/hackathons/nightshift/rules

Challenge in one line: pick a boring developer chore, build a small team
of AI agents that does it overnight without you, built with Tirion
(Sonar's coding agent), run on Omega (Future AGI's agent framework),
with code that still holds up in the morning. The hard part named by
the organiser is trust: what the agents did while nobody was watching.

Prizes: Best use of both tools $1,500, Best use of Tirion $1,000,
Best use of Omega $1,000. Bonuses: Best Morning Report (AirPods 5 per
team member), Best social media post (Keychron keyboard, posts on both
X and LinkedIn before close, tagging Sonar, Future AGI and WeMakeDevs),
and a HomeView draw for starring Omega. Each team can win one cash prize.
To win any prize the project must use both tools. One tool only cannot win.

### Qualify gate (Stage 01, checked for every submission)

All of these must be true or the project is not judged at all:

1. Public GitHub repo, started during the hackathon (Dec 17 00:01 IST to
   Dec 23 23:59 IST), open-source license, README explaining what the
   agents do and how to run them, no secrets committed, no employer code.
2. Built with Tirion, repo connected to SonarQube Cloud, and the event
   quality gate passing on main. The gate cannot be changed or weakened.
3. Agents run on Omega, unattended for at least 6 hours during the
   hackathon, with a timestamped run log to show it.
4. Pull-the-plug test passes: stop mid-job, restart, carry on from the
   last saved step, finished work not repeated.
5. Demo video 3 minutes or less showing Tirion building the project,
   the agents at work, and the pull-the-plug test.
6. Feedback form on Tirion and Omega: what worked, what broke, what is
   missing. It goes to the Sonar and Future AGI teams.
7. Faked logs, staged demos or recycled projects mean disqualification.

Judging flow: Stage 01 basics check by WeMakeDevs, Stage 02 shortlist,
Stage 03 finalists scored out of 100 by Sonar, Future AGI and
WeMakeDevs. For top finalists, the judges run the pull-the-plug test
themselves. That last line matters: the resume path must work from a
fresh clone with the README instructions, not only on our machine.

### Scorecard, 100 points

| Points | Criterion | Judged by | What earns the points, official wording in substance |
| --- | --- | --- | --- |
| 25 | Tirion and SonarQube use | Sonar | Tirion is central to how the project was built. SonarQube issues are found and fixed where you can see it. Quality gate passes on real code, not on a nearly empty repo. |
| 25 | Omega use | Future AGI | Agents with clear roles that hand work to each other. Progress saved properly, no finished work repeated after restart. Long unattended run with a readable log. |
| 20 | Two tools together | Sonar and Future AGI | Good, Better or Best ladder below. More reliance on Tirion and SonarQube to check the agents' work means more points. Tie-break is this score. |
| 20 | Real-world use | WeMakeDevs | Would a real team leave this running? The chore is real and the work can be trusted. |
| 10 | Demo video | WeMakeDevs | Clear in 3 minutes or less, showing both tools and the pull-the-plug test. |

### The Good, Better, Best ladder (the 20 point tie-break criterion)

This is the single most important page for our rebuild decision:

- Good: built with Tirion, runs on Omega. This is the floor, not a win.
- Better: the Omega agents also read SonarQube results, such as failed
  checks or open issues, and act on them.
- Best: the Omega agents hand every code change to Tirion, and nothing
  is merged until SonarQube passes it. Tirion makes sure the code is
  right, Omega makes sure the work keeps going.

The organiser even gives the mechanism: Tirion runs headless with
tirion --prompt, so agents can call it like any other command, and
Omega cookbook recipe 52 shows a coding agent as a worker. A winning
entry is therefore a closed loop: Omega finds work, Tirion changes
code, tests and SonarQube verify, a human-ready result (draft PR or
patch) waits in the morning, and refusals are reported honestly.
A checker that only prints findings is Good tier at best.

Suggested chores on the official page confirm the same shape: tech debt
crew reading SonarQube issues and handing safe ones to Tirion, dependency
watch where Tirion updates and a PR opens only when checks pass, flaky
test hunter where Tirion fixes, docs drift fixer where Tirion writes the
updates. In every idea, Tirion does the fixing inside the loop, not
one edit during development.

### Morning report bonus bar

Judged separately. Clear, useful, honest about what went wrong, fun to
read. Ideas named: Slack or Discord message, email digest with links to
every change, one-page dashboard, voice note, comic recap. Tip from the
organiser: a report that admits what went wrong beats one that only
shows wins. It must be shown in the demo.

## 2. What Tirion, Omega and SonarQube actually are

Tirion (https://www.tirioncode.com/ and
https://community.sonarsource.com/t/meet-tirion-a-free-coding-agent-by-sonar/193517):
free beta coding agent by Sonar, desktop and terminal, bring your own
model (32 providers, API key, subscription or local model). Three
pillars judges will look for: any-model mixing in one session,
token-saving trimming with a savings report, and embedded quality:
with SonarQube connected through Sonar Vortex, the agent gets coding
guidelines before it writes, SonarQube analyses its change, and it
fixes the issues found. Secret masking and sandboxed shell are built in.
So "used Tirion" at winning level means visible in the loop: a prompt,
a diff, a SonarQube verdict, a fix, ideally the cost or savings line.
One README sentence edit does not show any of the three pillars.

Omega (https://docs.futureagi.com/docs/omega/get-started/ways-to-run and
https://docs.futureagi.com/reference/typescript/omega-sdk/-/readme):
Future AGI framework for governed agents. The deep surface is larger
than one governed command: defineHarness with a durable root (event
log, process table, promotion ledger, memory), defineAgentProcess with
sandboxed exec, scoped memory and artifacts, budgets and ctx.verify
receipts where the harness, not the agent, decides promotion,
defineSociety for a roster of processes, runAgent and createOmega for
LLM agents with tools and handoffs, approval policies for risky tools.
runGovernedCommand itself is sandbox setup, oracle verify by exit code,
artifact collect, promotion decision, durable ledger, fail-closed.
Winning Omega use shows several of: named agent roles with handoff,
a verifier whose exit code decides, budget, approval or refusal path,
memory or ledger surviving restart, readable event log. Two shell
scripts wrapped in governed commands use the shallowest slice.

SonarQube Cloud quality gate: the built-in Sonar way gate targets new
code: reliability, security and maintainability ratings A (zero new
issues), security hotspots 100 percent reviewed, coverage on new code
at least 80 percent where coverage is measured, duplicated lines under
3 percent. Reference:
https://www.sonarsource.com/resources/library/net-developer-guide-interpreting-results-and-mastering-quality-gates/
For this event the practical bar is simpler and stricter at once: the
project page must show the gate as Passed on main for the submitted
commit. "Not computed", "analysing", or a gate on a fork or an old
commit does not pass Stage 01. Automatic analysis without coverage can
still pass, but then code size and issue counts carry the credibility.

## 3. Competitor field and cut calculation

Registered builders: 1,000 plus two days before kickoff, 4,000 plus on
Day 4, 4,500 plus on Day 6 (WeMakeDevs LinkedIn and Telegram posts,
Dec 15 to Dec 22). Submission count is not published anywhere found.
Honest cut math: 3 cash prizes. If only 5 percent of 4,500 builders
submit a qualifying project, that is about 225 entries and a cash
prize needs roughly the top 1.3 percent. If 10 percent submit, about
450 entries, top 0.7 percent. Even at 100 qualifying entries, top
3 percent. There is no version of this math where a Good tier checker
with a weak demo is near the cut. The shortlist size is unpublished,
so a finalist bar cannot be stated as fact. Inference, labelled as
such: finalists likely score in the 70s or higher, cash winners in
the mid 80s or higher, because the public entries below already show
Best tier loops with real overnight output.

### Public competitor entries found (the real bar)

1. shreepalgoyal, nightshift-crew
   (https://dev.to/shreepalgoyal/i-left-an-ai-crew-alone-with-a-sonarqube-backlog-for-65-hours-read-what-happened-here-1cdp):
   6.5 hours unattended, one clean process, 0 errors. 12 SonarQube
   issues attempted on a public fork with 212 open findings, 8 draft
   PRs, 6 ready for review, 6 left for a human with reasons, 0 merged,
   model cost about 6 cents. Pipeline: Scout picks a safe issue,
   Tirion writes characterization tests first (own commit, must pass
   on unchanged code), Tirion fixes headless (own commit), tests plus
   coverage guard, Omega Reviewer agent approves or rejects the diff,
   draft PR, SonarQube PR gate, re-query that the rule is really gone.
   Pull-the-plug with kill -9 mid-fix, resume log lines shown. Honest
   failure stories: reviewer rejected a rule-gaming fix the gate had
   passed, reviewer input cap bug found and fixed, formatter detour,
   secret exposure in test runner found by own canary test and fixed
   by Tirion on camera. Morning dashboard, raw log, morning report,
   SonarQube link all public. This is Best tier with receipts.

2. Nikil-Srinivasan, Night-Shift-Agents
   (https://github.com/Nikil-Srinivasan/Night-Shift-Agents): four Omega
   agents fixing SonarQube issues in a real codebase, Tirion writes
   each fix headlessly in a separate clone with a time limit, gate
   decides merge, 7 hours 5 minutes unattended, 5 fixes merged.
   Pull-the-plug demo runs with no accounts against local stand-ins,
   plus automated resume and crew tests. Pushes only to nightcrew
   branches, git wrapper refuses other pushes.

3. danielll08, nightcrew (https://github.com/danielll08/nightcrew):
   crew fixes tech debt in its own codebase, Omega triage, Tirion
   workers in isolated git worktrees, self-healing security hotspot
   fix merged by the crew itself, live SIGKILL mid-delegation with
   supervisor log to the second, restart in 15 seconds, merge guard
   refusing oversized diffs, 2,980 logged events, claimed 100 percent
   line coverage, living evidence replay page, 3 minute demo.

4. Kulchandra-199, nightshift-pm
   (https://github.com/Kulchandra-199/nightshift-pm): tickets in,
   Tirion writes each feature headless, Omega crew runs tests and
   hands failures back to Tirion, human merges green draft PRs.
   Demo 2:38, captions, no audio, every scene labelled live, replay
   or real with run id and time. Note for us: captions without voice
   exist in this field, but that entry compensates with labelling
   discipline and a real fix loop. Voice is not an official rule.
   Clarity is the scored thing, and voice is the fastest clarity.

5. nova-hub, Night-shift-1 (https://github.com/nova-hub/Night-shift-1):
   dependency and repo health crew, closer to our current level:
   two Omega agents via createOmega, demo and crash and resume
   scripts, 3 minute script in README. Even this entry defines real
   Omega agents with agent() and app.run(), not only governed shell
   commands, and plans the demo around Tirion session plus SonarQube
   gate page.

Past WeMakeDevs pattern, for calibration: Environmental Hacks winners
were scored on idea and impact, sponsor tool depth, design, execution
and a 3 minute demo, and the recap praises a small problem solved well
(https://www.wemakedevs.org/blogs/environmental-hacks-recap-what-india-built-for-the-planet).
Winter Hacks states plainly there is no live demo, so the video is
what the judges see (https://www.wemakedevs.org/aws/winter). Sponsor
depth is scored in every WeMakeDevs event found. Shallow sponsor use
is the known losing pattern.

## 4. Demo video bar

Official requirement: 3 minutes or less, show Tirion building the
project, agents at work, and the pull-the-plug test. Morning report
shown if chasing the bonus. Clear is the scored word.

General winning demo standard (Devpost guide,
https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video,
plus our modern_standard_2026.md): within 30 seconds the judge knows
the problem and who it is for, product running in the first 10 to 20
seconds, no logo intro, realistic data not placeholders, screen
recording as proof because judges often cannot install the project,
script written before recording, audio checked on a phone speaker.
Shape for 3 minutes: problem 15 seconds, demo 60 to 120 seconds,
how built 30 seconds, next step 10 seconds.

For Night Shift specifically, a demo that can score 8 to 10 of 10
shows, in real screen recording, with voice narration and burned
captions, large terminal font, no secrets on screen:

1. 0:00 to 0:20 Problem and result first. Morning report or dashboard
   on screen with real numbers: issues attempted, fixes ready,
   refusals, cost, hours. One sentence: the chore, who suffers it,
   what the crew did last night.
2. 0:20 to 0:55 Tirion building, live. Tirion session in the repo,
   a real prompt, the diff it produced, tests running, and the
   SonarQube verdict on that change. Not a screenshot of a past edit,
   not a slide saying Tirion was used.
3. 0:55 to 1:35 Agents at work on Omega. One real work item moving
   through named agents with handoff visible in the log: scout or
   checker finds, Tirion fixes, verifier and gate decide, reviewer
   approves or refuses. Show a refusal if one exists. Refusals are
   trust evidence and competitors lead with them.
4. 1:35 to 2:05 Pull-the-plug, uncut at the kill and resume lines.
   Start, kill -9 or close terminal mid-job, restart, resumed line,
   finished step skipped, next step runs. Judges rerun this for
   finalists, so the demo must match what a fresh clone does.
5. 2:05 to 2:35 Proof pack. SonarQube Cloud page with gate Passed on
   main and the commit it applies to, run log first and last
   timestamps proving 6 plus hours, morning report with honest
   failures and links to PRs or patches.
6. 2:35 to 2:50 Close. What a real team does Monday morning with
   this, limits stated in one line, repo link on screen.

Failures that score near zero, from the rules and the field: slide
merge or static images instead of running software, no voice and no
captions, captions that do not match the screen, staged or faked
segments (disqualification, not just low score), Tirion never seen
working, SonarQube page never shown or gate not passing, pull-the-plug
described instead of performed, waiting time left in, tiny unreadable
terminal text, placeholder data, claims the log does not support.
Speeding up waits is fine. Cutting the kill or the resume line is not.
Labelling each scene live or replay, as the nightshift-pm entry does,
is a cheap honesty win.

Voice: not an official rule. The owner standard requires it and the
field rewards clarity, so record human voice if possible, otherwise
clear disclosed TTS, always with captions, and check loudness on a
phone speaker. Silence plus small captions loses to narration at
equal content.

## 5. Honest audit of our current entry against the bar

Current project: Docs Drift + Dependency Crew. Two deterministic
checks (README links, undocumented scripts and env vars; pinned deps
versus npm latest) run as Omega governed commands every 5 minutes,
checkpoint after each step, morning report file. Source is 161 lines
across src and test, README 55 lines, 3 tests.

What is genuinely good: Omega governed commands with receipts are
real, checkpoint is atomic, pull-the-plug resume works and was proven,
run log has 66 passed receipts across 33 cycles, Tirion made one real
edit through a free OpenRouter model at $0.00, honesty notes exist.

Gaps that decide the result, in score order:

1. Together tier is Good, the floor. Agents never read SonarQube
   results and never hand a change to Tirion. Nothing is fixed,
   no PR or patch is produced. This caps the 20 point tie-break
   criterion and weakens every other criterion.
2. Findings are thrown away. agent-step.js prints findings JSON to
   stdout inside the governed command, but index.js records only the
   receipt status. The morning report says findings detail is in the
   run logs. It is not. A judge who opens the log finds timestamps
   and passed receipts, no findings, no counts, no actions. The
   chore output does not exist in any submitted artifact.
3. Tirion is not central. One README section edit, later moved by
   hand. No Tirion in the loop, no SonarQube issue found and fixed
   visibly, no Vortex, no savings line. README claims built with
   Tirion, which overstates the record and judges can see commit
   history.
4. SonarQube gate is not verified passing. Last known state: gate
   Not computed, 1 security issue on the new repo, earlier fork had
   Reliability D with 1 open issue. Stage 01 requires passing on
   main. As of research time this is a qualify risk, not a polish item.
5. Omega use is shallow. No LLM agent, no handoff (two independent
   checks in sequence), no defineAgentProcess, society, memory,
   budget, approval policy or verifier beyond process exit code.
   Calling deterministic scripts agents is exactly what the strongest
   competitor refused to do in writing.
6. Run log honesty risk. Span is 03:09 to 09:43 UTC, but with
   downtime gaps about 09:54 to 10:14, 11:55 to 13:47 and 14:28 to
   15:43 Dhaka. It is a 6 hour span with resumes, not 6 hours
   unattended continuous work. Competitors show one clean process
   for 6.5 to 7 hours. Our log proves resume well and unattended
   endurance weakly. The submission text must say span with gaps,
   never continuous.
7. Real-world trust is low. Repeating the same two checks 33 times
   with no action, no deduplication, no severity, no fix, no refusal
   path, and no report content is not something a real team leaves
   running. It would be replaced by a CI cron in one line.
8. Demo is below bar in both versions. Slide version: static images,
   no running software, no voice, fails the official show requirement
   in spirit and the clarity score in fact. Real terminal version:
   50.8 seconds, 1280x720, no audio stream at all, captions only,
   shows tests, build log, live cycles, kill and resume, morning
   report, but no Tirion building live, no SonarQube page, no
   problem statement, no findings or outcome numbers. It proves the
   plumbing and hides the missing product.
9. Repo presentation is thin: no architecture diagram, no screenshots,
   no quantified outcome in the first line, no dashboard or report
   link, layout confusion between fork repo and new repo with files
   at root. Judges rerunning pull-the-plug need one clean repo.

Estimated score today, labelled inference from the scorecard, not a
promise: Tirion and SonarQube 5 to 9 of 25, Omega 10 to 14 of 25,
together 4 to 7 of 20, real-world 6 to 9 of 20, demo 1 to 2 of 10
for slides or 3 to 5 of 10 for the terminal cut. Total roughly 26 to
44 of 100. Against a field where public entries already run Best tier
loops with merged or ready fixes, that is not a finalist score.
Submitting it as is spends judge time and our credibility. The owner
already withdrew it once for exactly this reason.

## 6. Cut criteria: what must be true before any resubmission

No resubmission unless every qualify item and at least the first
five quality items are verified with evidence, not intention.
Owner sees the demo and the morning report before submit, per his
standing rule. If the gate cannot be met by about 22:30 Dhaka,
leaving upload and form time, do not submit a weak entry to beat
the clock. A missed deadline costs one evening. A staged or inflated
entry costs trust with Sonar, Future AGI and WeMakeDevs.

Qualify, all required:

- [ ] One public repo, correct structure, license, README with run
      instructions a judge can follow fresh, no secrets, no fork
      confusion, commits inside the hackathon window.
- [ ] SonarQube Cloud project page shows quality gate Passed on main
      for the exact submitted commit. Screenshot or link checked
      logged out.
- [ ] Run log in repo proves the submitted crew version ran at least
      6 hours unattended, or the text honestly states span, gaps and
      which version ran. Never claim continuous if it was not.
- [ ] Pull-the-plug works from a fresh clone by README steps alone.
- [ ] Demo 3 minutes or less, uploaded and processed, link opens
      logged out, shows Tirion building, agents working, pull-the-plug.
- [ ] Feedback form specific to real Tirion and Omega friction,
      not generic praise.

Quality, the win bar:

- [ ] Best tier loop, or at minimum Better: Omega agents read real
      findings (SonarQube issues or docs and dependency findings with
      severity), hand at least one real fix to Tirion headless,
      tests plus SonarQube gate verify, result is a draft PR, branch
      or patch a human can merge, and a refusal path exists and is
      shown when verification fails.
- [ ] Findings are persisted: every cycle writes findings with counts
      to the log and the morning report lists what was found, fixed,
      refused and left for a human, with links. No output is discarded.
- [ ] Agent roles with real handoff: finder, fixer via Tirion,
      verifier or reviewer, reporter. Deterministic stages labelled
      deterministic, LLM agent labelled with its model. Honest split
      of who wrote what, like the strongest competitor does.
- [ ] Omega depth beyond governed shell: at least two of durable
      harness root with ledger or event log shown, defineAgentProcess
      or society, budget cap, approval or refusal policy, memory
      across restart, verifier receipt deciding promotion.
- [ ] Tirion depth visible: live prompt and diff in demo, SonarQube
      issue found and fixed on camera or in linked commits, cost or
      savings line if Tirion reports it, model named.
- [ ] Quantified outcome in first line of README, submission and
      demo: hours, items attempted, fixes ready, refusals, cost,
      tests. Numbers copied from logs, never rounded up.
- [ ] Morning report worth the bonus: short, honest, links to every
      change, failures named, one human decision list for the morning.
- [ ] Demo with voice and captions, real screen record, problem in
      first 20 seconds, scenes labelled live or replay, audio checked
      on phone speaker, owner approved before upload.
- [ ] Social posts only after the product passes the gate, on both
      X and LinkedIn with tags, before close. Social prize never
      justifies submitting a weak product.

## 7. Feasible path in the remaining hours, honest version

A full Best tier crew with a fresh clean 6 hour run cannot be built
and proven in the remaining about 8 hours, because the 6 hour run
alone consumes most of it and Twin Town and Krampus mints run
21:00 to 23:00 Dhaka. Anyone promising a guaranteed win tonight is
inflating. Two honest options:

Option A, upgrade the loop, keep the run honest. Keep the chore but
close the loop: persist findings, add a fixer stage that hands the
top safe finding to Tirion headless in a branch or worktree, run
tests, check SonarQube, open draft PR or save patch, reviewer refuses
on failure, morning report with real counts. Start the upgraded crew
immediately so its log grows while the demo is recorded, and state
plainly in the submission which hours the checker version ran and
which hours the fixer version ran. Risk: judges may treat the 6 hour
log as not matching the submitted crew. That risk is real and must
be disclosed, not hidden. Score ceiling rises a lot, qualify risk
stays.

Option B, do not resubmit tonight. Keep registration, publish nothing
weak, and convert the work into a prepared product for the next
sponsor hackathon, where the crew is built Best tier from day one
and the 6 hour run is one clean process. This matches the owner
rule: prepare beforehand, product ready beforehand, never submit
what cannot win. Cost: this prize pool is gone.

Recommendation, one best option as the owner prefers: Option A only
if the loop upgrade, gate pass and owner approved demo are all done
by about 22:30 Dhaka with evidence. Otherwise Option B without
argument. The decision point is the evidence at 22:30, not hope at
midnight.

## 8. Sources

- Official event, prizes, ladder, scorecard:
  https://www.wemakedevs.org/hackathons/nightshift
- Official rules: https://www.wemakedevs.org/hackathons/nightshift/rules
- Organiser walkthrough, README checker, gate on main, morning report:
  https://www.wemakedevs.org/blogs/how-to-build-agents-that-pick-up-after-a-crash
- Builder counts: https://www.linkedin.com/posts/wemakedevs_day-4-of-the-night-shift-hackathon-with-activity-7540363697366654976-x-0D
  and Day 6 count in search results from WeMakeDevs Telegram, Dec 22.
- Strongest public entry:
  https://dev.to/shreepalgoyal/i-left-an-ai-crew-alone-with-a-sonarqube-backlog-for-65-hours-read-what-happened-here-1cdp
- Competitor repos: https://github.com/Nikil-Srinivasan/Night-Shift-Agents
  https://github.com/danielll08/nightcrew
  https://github.com/Kulchandra-199/nightshift-pm
  https://github.com/nova-hub/Night-shift-1
- Tirion: https://www.tirioncode.com/ and
  https://community.sonarsource.com/t/meet-tirion-a-free-coding-agent-by-sonar/193517
- Omega: https://docs.futureagi.com/docs/omega/get-started/ways-to-run
  https://docs.futureagi.com/reference/typescript/omega-sdk/-/readme
  https://docs.futureagi.com/docs/omega/cookbook/18-governed-coding-agent
- SonarQube gate: https://www.sonarsource.com/resources/library/net-developer-guide-interpreting-results-and-mastering-quality-gates/
- Demo standard: https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video
- WeMakeDevs pattern: https://www.wemakedevs.org/blogs/environmental-hacks-recap-what-india-built-for-the-planet
  https://www.wemakedevs.org/aws/winter
