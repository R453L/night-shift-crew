#!/usr/bin/env python3
"""Night Shift demo v4. 1920x1080, 2-3 min, page voice/edit standard.
Every number and line on screen is copied from verified evidence read
2026-12-23: quality/DEMO-V3-EVIDENCE.md, tasks/night-shift.md checker
card, quality/evidence-fixture/morning-report.md, README.md.
Scenes are labelled REPLAY (real earlier evidence) where that is true.
No project code is executed by this builder. No live claim is faked.
"""
import re, subprocess, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.home() / "workspace/bounty/night-shift"
OUT = ROOT / "demo" / "demo-v4.mp4"
WORK = Path(".work/ns-v4"); WORK.mkdir(parents=True, exist_ok=True)
MUSIC = str(Path.home() / "workspace/mood_page/music_pd/tracks/bach_goldberg_aria_ishizaka.ogg")
W, H, FPS = 1920, 1080, 15

# title, label, voice, big stats [(num,label)], terminal lines, footer chip
SCENES = [
 ("Outcome first", "REPLAY: real morning report",
  "Fourteen findings. Three verified patches. Eight human decisions. One merge refused. That is Night Shift, and you see the whole result in the first ten seconds, before a single log line.",
  [("14","findings"),("3","verified patches"),("8","human decisions"),("1","merge refused")],
  ["$ cat runs/morning-report.md",
   "# Morning report: Night Crew",
   "Outcome: 14 findings",
   "  2 critical, 2 high, 4 medium, 6 low",
   "3 verified patches ready",
   "8 human decisions",
   "3 cycles, 9/9 Omega receipts passed",
   "",
   "Top action 1: [critical]",
   "  Update epsilon to 0.9.1 or later",
   "Top action 2: [critical]",
   "  Security issue: crew refuses",
   "  to auto-fix, human decides",
   "Top action 3: [high]",
   "  Replace deprecated gamma",
   "",
   "Merge gate: REFUSED on the fixture.",
   "Nothing merges by itself. Ever."],
  "Decisions, not logs"),
 ("The boring rot", "REPLAY: seeded broken repo",
  "It starts with boring rot nobody schedules. A dead setup link. A setting the code reads but the example file never mentions. A stale package with a known advisory. Small things, until a new teammate clones the repo and nothing works.",
  [("2","critical"),("2","high"),("4","medium"),("6","low")],
  ["$ grep -rn \"docs/setup.md\" README.md",
   "README.md:3  [setup](docs/setup.md)",
   "  target does not exist",
   "  likely moved: docs/getting-started/",
   "               setup.md",
   "",
   "$ grep -rn API_KEY src/ .env.example",
   "src/app.js:2  process.env.API_KEY",
   ".env.example: no API_KEY line",
   "",
   "$ grep alpha package-lock.json",
   "alpha 1.2.3, advisory fixed in 1.2.4",
   "epsilon 0.9.0, prototype pollution",
   "gamma is deprecated, no maintainer",
   "beta 1.0.0 to 2.0.0 is a major jump",
   "",
   "14 findings ranked by severity,",
   "each with evidence and a source."],
  "Real findings, ranked"),
 ("The crew at work", "REPLAY: Omega governed steps",
  "While you sleep, three Omega agents patrol the repo. Docs fixer. Dependency risk. Sonar reader. Every step is governed, every step leaves a receipt, and progress checkpoints after each step, so the work survives the night.",
  [("3","Omega agents"),("9/9","receipts passed"),("3","cycles done"),("0","steps repeated")],
  ["$ npm start   # the overnight shift",
   "shift-started  target=broken-repo",
   "   docs-fixer        receipt=passed",
   "   dependency-risk   receipt=passed",
   "   sonar-reader      receipt=passed",
   "cycle-finished  findings=14",
   "   verified-patches=3",
   "   merge REFUSED, gate ERROR",
   "",
   "checkpoint: runs/state.json",
   "  atomic write after every step",
   "findings:  runs/findings/",
   "patches:   runs/patches/",
   "handoffs:  runs/tirion/",
   "",
   "docs, dependencies and Sonar",
   "findings, checked every cycle,",
   "with a receipt for every step."],
  "Governed and receipted"),
 ("Verified, then refused", "REPLAY: patch proof by re-scan",
  "Three patches are ready, and each one is proven, not promised. The patch applies cleanly on a temp copy, then a re-scan shows that exact finding gone. And still the crew refuses to merge, because the fixture quality gate failed. That refusal is the trust.",
  [("3","patches ready"),("0.95","confidence"),("6 to 5","findings on re-scan"),("1","merge refused")],
  ["Safe patches ready:",
   "- deps-alpha.patch",
   "  Update alpha 1.2.3 to 1.2.4",
   "  proof: git apply --check passed",
   "  re-scan: 6 findings before, 5 after",
   "- docs-readme-md-docs-setup-md.patch",
   "  Fix link to getting-started/setup.md",
   "  proof: apply check passed, re-scan",
   "  6 before, 5 after, finding gone",
   "- docs-api-key.patch",
   "  Add missing API_KEY to .env.example",
   "  proof: apply check passed",
   "",
   "SonarQube gate: ERROR on fixture",
   "Verdict: REFUSED / HELD",
   "Nothing merges until SonarQube",
   "passes, and a human merges."],
  "Proven patches, honest refusal"),
 ("Tirion makes the fix", "REPLAY: real Tirion session diff",
  "Every code change is handed to Tirion, headless, in its own isolated git worktree, so one fix can never revert another and your checkout is never touched. This diff is real. And if Tirion returns an empty diff, the crew refuses to claim the fix.",
  [("1","isolated worktree"),("$0.00","session cost"),("3","live sessions shown"),("0","empty diffs claimed")],
  ["$ tirion -C <isolated-worktree> \\",
   "    --prompt \"Fix broken link\"",
   "status=tirion-fix-verified-diff",
   "changedFiles=README.md",
   "",
   "diff --git a/README.md b/README.md",
   "--- a/README.md",
   "+++ b/README.md",
   "@@ -1,5 +1,5 @@",
   " # Broken Repo Fixture",
   "-Setup guide: [setup](docs/setup.md)",
   "+Setup guide: [setup](docs/getting-",
   "  started/setup.md)",
   "",
   "sess_12e0b28aee4b1d9d link fixed",
   "sess_8e4e54a503335c0a import merged",
   "sess_c9f3627277f9a737 API_KEY added"],
  "Real diff, captured and checked"),
 ("SonarQube decides", "GATE READ LIVE 2026-12-23 17:45 DHAKA",
  "On our own main branch, the gate passes. Reliability, security and maintainability all rated one. Duplicated lines at zero point six against a limit of three. Hotspots one hundred percent reviewed. Read live from the SonarQube Cloud public API. Refused when it fails. Passed when it earns it.",
  [("Passed","quality gate"),("1 / 1 / 1","ratings"),("0.6","duplication, limit 3"),("100%","hotspots reviewed")],
  ["$ curl sonarcloud.io/api/qualitygates/",
   "    project_status?projectKey=",
   "    R453L_night-shift-crew",
   "{ \"projectStatus\": {",
   "    \"status\": \"OK\", \"conditions\": [",
   "  new_reliability_rating",
   "      OK   actual 1",
   "  new_security_rating",
   "      OK   actual 1",
   "  new_maintainability_rating",
   "      OK   actual 1",
   "  new_duplicated_lines_density",
   "      OK   actual 0.6, limit 3",
   "  new_security_hotspots_reviewed",
   "      OK   actual 100.0",
   "] } }",
   "Quality gate: Passed, branch main"],
  "Passed, every condition OK"),
 ("Pull the plug", "REPLAY: kill, restart, resume",
  "Now kill it. Mid job. No warning, no cleanup. Restart it, and it resumes from the last checkpoint. Finished work is skipped, nothing is repeated, nothing is lost. This already saved a real run when the host restarted mid shift, and the crew recovered by itself.",
  [("kill -9","mid job"),("0","steps repeated"),("7","cycles recovered"),("22:54","deadline kept")],
  ["$ npm start   # STEP_DELAY_MS=2500",
   "   docs-fixer  receipt=passed",
   "   [kill -9, no warning,",
   "    no cleanup, mid-cycle]",
   "",
   "$ npm start   # restart",
   "   resumed-from-checkpoint",
   "   step-skipped-already-done",
   "      docs-fixer",
   "   dependency-risk  receipt=passed",
   "   sonar-reader     receipt=passed",
   "   shift-finished",
   "",
   "Real host restart, 2026-12-23:",
   "resumed-from-checkpoint,",
   "cyclesDone 7, deadline 22:54 Dhaka,",
   "no step repeated, gap stated."],
  "Crash proof by checkpoint"),
 ("The morning report", "REPLAY: decisions for a human",
  "By morning there is one report, written for a human with coffee, not for a log file. Top actions first. Ready patches with their proof. Eight decisions only a person should make, each with options and the risk if ignored. And the refusals, stated plainly.",
  [("3","top actions"),("3","ready patches"),("8","decisions"),("1","report")],
  ["## Human decisions needed",
   "- [critical] epsilon advisory:",
   "  update to 0.9.1 or later",
   "- [critical] hard-coded credential:",
   "  human only, never auto-fixed",
   "- [high] gamma deprecated:",
   "  replace with maintained option",
   "- [medium] beta major update:",
   "  read changelog, test first",
   "- [medium] broken anchor:",
   "  #install-steps or #install",
   "- [low] UNUSED_FLAG undocumented",
   "- [low] deploy script undocumented",
   "",
   "Options and risk if ignored,",
   "for every single decision.",
   "The crew never merges itself."],
  "One report, ready to act on"),
 ("Boring chores, done", "REPLAY: tests and run log",
  "Tests pass, nine of nine. The overnight run kept its receipts through a host restart, with the downtime gap stated honestly in the log. Night Shift. Omega agents find the work, Tirion makes the fix, SonarQube decides, and a human merges. Boring chores, done while you sleep.",
  [("9/9","tests pass"),("30/30","receipts, cycle 9"),("4","tools, one loop"),("1","human merges")],
  ["$ npm test",
   "tests 9, pass 9, fail 0",
   "",
   "$ grep cycle-finished run log",
   "cycle 9 finished 17:55 Dhaka",
   "30/30 receipts passed",
   "run deadline 22:54 Dhaka",
   "host downtime gap stated,",
   "no step repeated after resume",
   "",
   "Omega agents find the work.",
   "Tirion makes the fix.",
   "SonarQube decides.",
   "A human merges.",
   "",
   "Night Shift: Docs Drift plus",
   "Dependency Crew. Sleep well."],
  "Night Shift"),
]

assert not any("\u2014" in s[2] or "\u2013" in s[2] for s in SCENES)

# ---- voice first (page standard: audio finished before picture) ----
durations = []
for i, s in enumerate(SCENES):
    mp3 = WORK / f"seg{i}.mp3"
    if not mp3.exists():
        subprocess.run(["/opt/hatch/bin/tts", "speak", "--voice", "avocado_v2:magnus",
                        "--speed", "96", "--format", "mp3", "--output", str(mp3),
                        "--text-stdin"], input=s[2], text=True, check=True,
                       capture_output=True)
    d = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(mp3)], text=True))
    durations.append(d + 0.6)
    print(f"seg{i} {d:.1f}s words {len(s[2].split())}")
total = sum(durations)
print(f"total {total:.1f}s")
assert 120 <= total <= 180, f"duration {total} outside 2-3 min"

# voice track with 0.6s pads, loudness normalised
parts = []
for i in range(len(SCENES)):
    wav = WORK / f"seg{i}.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(WORK / f"seg{i}.mp3"),
                    "-af", "apad=pad_dur=0.6", "-ar", "48000", "-ac", "1", str(wav)],
                   check=True)
    parts.append(wav)
lst = WORK / "list.txt"
lst.write_text("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
                "-i", str(lst), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "48000", str(WORK / "voice.wav")], check=True)

# ---- picture ----
def F(name, size):
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)
mono, mono_b = F("DejaVuSansMono.ttf", 27), F("DejaVuSansMono-Bold.ttf", 27)
sans, sans_b = F("DejaVuSans.ttf", 30), F("DejaVuSans-Bold.ttf", 30)
title_f, big_f, chip_f = F("DejaVuSans-Bold.ttf", 64), F("DejaVuSans-Bold.ttf", 72), F("DejaVuSans-Bold.ttf", 34)
BG, PANEL, BAR = (10, 14, 20), (20, 27, 36), (30, 38, 48)
GREEN, CYAN, YEL, RED, FG, DIM = (63,185,80),(88,166,255),(240,180,60),(248,81,73),(235,240,245),(150,160,172)
ACCENTS = [GREEN, RED, CYAN, YEL, CYAN, GREEN, RED, YEL, GREEN]

def line_color(ln):
    if ln.startswith("$"): return GREEN
    if ln.startswith("+") and not ln.startswith("++"): return GREEN
    if ln.startswith("-") and not ln.startswith("- ") and not ln.startswith("--"): return RED
    if "Passed" in ln or '"OK"' in ln or " OK " in ln: return GREEN
    if "REFUSED" in ln or "ERROR" in ln or "kill" in ln: return RED
    if "resumed" in ln or "skipped" in ln: return YEL
    if "receipt=passed" in ln or "verified" in ln: return GREEN
    if ln.startswith("#") or ln.startswith("##"): return CYAN
    return FG

starts, t = [], 0.0
for d in durations: starts.append(t); t += d

proc = subprocess.Popen(
    ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
     "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
     "-i", str(WORK / "voice.wav"), "-stream_loop", "-1", "-i", MUSIC,
     "-filter_complex",
     "[1:a]asplit=2[vox][sc];[2:a]volume=0.14[bed];"
     "[bed][sc]sidechaincompress=threshold=0.02:ratio=8:attack=80:release=600[duck];"
     "[vox][duck]amix=inputs=2:duration=first:dropout_transition=0,"
     "loudnorm=I=-15:TP=-1.5[a]",
     "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p",
     "-crf", "17", "-preset", "medium", "-c:a", "aac", "-b:a", "192k",
     "-shortest", "-movflags", "+faststart", str(OUT)],
    stdin=subprocess.PIPE)

for f in range(int(total * FPS)):
    ft = f / FPS
    seg = max(i for i, s in enumerate(starts) if s <= ft)
    title, label, voice, stats, lines, chip = SCENES[seg]
    local, dur = ft - starts[seg], durations[seg]
    frac = min(1.0, local / max(1.0, dur - 0.6))
    accent = ACCENTS[seg]
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    # header
    d.rectangle([0, 0, W, 118], fill=BAR)
    d.rectangle([0, 118, W, 124], fill=accent)
    d.text((56, 26), "NIGHT SHIFT", font=F("DejaVuSans-Bold.ttf", 40), fill=FG)
    d.text((56, 74), "Docs Drift + Dependency Crew", font=F("DejaVuSans.ttf", 24), fill=DIM)
    tag = label
    tw = d.textlength(tag, font=F("DejaVuSans-Bold.ttf", 25))
    d.rounded_rectangle([W-56-tw-36, 34, W-56, 84], 10, fill=(16, 32, 22) if "LIVE" in tag else (38, 32, 16))
    d.text((W-56-tw-18, 46), tag, font=F("DejaVuSans-Bold.ttf", 25),
           fill=GREEN if "LIVE" in tag else YEL)
    # left column: title, stats cards, chip
    tf=title_f
    while d.textlength(title, font=tf)>640: tf=F("DejaVuSans-Bold.ttf", tf.size-4)
    d.text((56, 160), title, font=tf, fill=FG)
    y = 268
    for j, (num, lab) in enumerate(stats):
        reveal = min(1.0, max(0.0, frac * 1.6 - j * 0.12))
        if reveal <= 0: continue
        x = 56 + (1 - reveal) * -40
        d.rounded_rectangle([x, y, 700, y + 118], 14, fill=PANEL)
        d.rectangle([x, y, x + 10, y + 118], fill=accent)
        d.text((x + 34, y + 16), num, font=big_f, fill=accent)
        nw = d.textlength(num, font=big_f)
        d.text((x + 52 + nw, y + 48), lab, font=sans, fill=FG)
        y += 136
    d.rounded_rectangle([56, 836, 700, 900], 12, fill=accent)
    cf=chip_f
    while d.textlength(chip, font=cf)>600: cf=F("DejaVuSans-Bold.ttf", cf.size-2)
    cw = d.textlength(chip, font=cf)
    d.text((56 + (644 - cw) / 2, 850), chip, font=cf, fill=(8, 14, 10))
    # right terminal panel, fully filled, wrapped by pixel width
    tx0, ty0, tx1, ty1 = 736, 160, 1864, 900
    d.rounded_rectangle([tx0, ty0, tx1, ty1], 16, fill=PANEL)
    d.rounded_rectangle([tx0, ty0, tx1, ty0 + 52], 16, fill=BAR)
    d.rectangle([tx0, ty0 + 36, tx1, ty0 + 52], fill=BAR)
    for i, c in enumerate([RED, YEL, GREEN]):
        d.ellipse([tx0+26+i*34, ty0+16, tx0+46+i*34, ty0+36], fill=c)
    d.text((tx0+140, ty0+12), "night-shift: product running", font=mono_b, fill=FG)
    shown = max(12, int(len(lines) * min(1.0, 0.75 + 0.25 * frac)))
    yy = ty0 + 72
    for ln in lines[:shown]:
        assert d.textlength(ln, font=mono_b) <= (tx1 - tx0 - 64), f"truncation risk: {ln}"
        d.text((tx0 + 32, yy), ln, font=mono_b if ln.startswith("$") else mono,
               fill=line_color(ln))
        yy += max(34, min(44, (ty1-ty0-96)//max(1,len(lines))))
    if int(ft * 2) % 2 == 0:
        d.rectangle([tx0 + 32, yy + 4, tx0 + 50, yy + 30], fill=accent)
    # progress bar
    d.rectangle([56, 920, 1864, 928], fill=BAR)
    d.rectangle([56, 920, 56 + 1808 * ft / total, 928], fill=accent)
    # karaoke captions
    sentences = re.split(r"(?<=[.!?]) ", voice)
    si = min(len(sentences) - 1, int(frac * len(sentences)))
    cap = sentences[si]
    d.rounded_rectangle([56, 944, 1864, 1044], 14, fill=(26, 36, 48))
    d.rectangle([56, 944, 66, 1044], fill=accent)
    words = cap.split()
    sent_start = sum(len(x.split()) for x in sentences[:si])
    cur = int(frac * len(voice.split())) - sent_start
    cx, cy, wi = 96, 962, 0
    for w in words:
        font = sans_b if wi == cur else sans
        ww = d.textlength(w + " ", font=font)
        if cx + ww > 1820: cx, cy = 96, cy + 40
        if cy > 1004: break
        d.text((cx, cy), w, font=font, fill=(126, 231, 135) if wi == cur else FG)
        cx += ww; wi += 1
    proc.stdin.write(img.tobytes())
proc.stdin.close(); proc.wait()
assert proc.returncode == 0
print("wrote", OUT, OUT.stat().st_size, f"{total:.1f}s")
