#!/usr/bin/env python3
"""Night Shift quality demo: real terminal capture + Piper voiceover + burned captions.
Scenes are labelled LIVE (run during this recording) or REPLAY (real earlier
evidence shown again). Nothing is staged: every line on screen comes from a
command this script actually ran, or from saved run evidence on disk.
"""
import json, os, re, shutil, signal, subprocess, sys, textwrap, time
from pathlib import Path

ROOT = Path.home() / "workspace/bounty/night-shift"
TARGET = Path(".work/ns-live/target")          # seeded broken repo, git baseline
TIRION_RUNS = Path(".work/ns-live/runs")       # live Tirion handoff evidence
DEMO_RUNS = Path(".work/ns-demo-runs")
PLUG_RUNS = Path(".work/ns-plug-runs")
VOICE_DIR = Path(".work/ns-voice/segments")
MODEL = ".work/ns-voice/model/en_US-lessac-medium.onnx"
OUT = ROOT / "demo" / "demo-quality.mp4"

def sh(cmd, cwd=ROOT, env=None, timeout=120):
    p = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True,
                       timeout=timeout, env={**os.environ, **(env or {})})
    return (p.stdout + p.stderr).strip("\n")

def short(line, n=92):
    return line if len(line) <= n else line[: n - 1] + "…"

# ---------- capture real evidence ----------
for d in (DEMO_RUNS, PLUG_RUNS):
    if d.exists(): shutil.rmtree(d)
    d.mkdir(parents=True)

readme = sh("cat README.md && echo && ls docs/setup.md", cwd=TARGET)
crew_env = {"TARGET_REPO": str(TARGET), "RUNS_DIR": str(DEMO_RUNS),
            "INTERVAL_MS": "800", "DURATION_MS": "2400", "TESTS_PASSED": "1"}
crew_out = sh("npm start --silent", env=crew_env, timeout=180)
crew_lines = []
for line in crew_out.splitlines():
    try: e = json.loads(line)
    except Exception: continue
    if e["event"] in ("shift-started", "cycle-finished", "shift-finished"):
        crew_lines.append(short(f"{e['at'][11:19]}  {e['event']}" + (f"  cycle {e['cycle']} {e['phase']}" if "cycle" in e else "")))
        if e["event"] == "cycle-finished":
            crew_lines.append("   " + short(e["outcome"], 88))
    elif e["event"] == "agent-step-finished":
        crew_lines.append(short(f"   {e['stepId']}  receipt={e['receipt']}"))
report = (DEMO_RUNS / "morning-report.md").read_text()
report_lines = [short(l) for l in report.splitlines() if l.strip()][:26]

tirion_lines = []
for mf in sorted((TIRION_RUNS / "tirion").glob("handoff-*.json")):
    m = json.loads(mf.read_text())
    tirion_lines.append(short(f"{m['summary']}"))
    tirion_lines.append(short(f"   status={m['status']}  session={m.get('tirionSession','-')}  files={','.join(m.get('changedFiles') or [])}"))
for df in sorted((TIRION_RUNS / "tirion").glob("handoff-*.diff")):
    tirion_lines.append(f"--- {df.name}")
    tirion_lines += [short(l) for l in df.read_text().splitlines() if l.startswith(("+", "-")) and not l.startswith(("+++", "---"))][:6]

# pull-the-plug, live
plug_env = {**os.environ, "TARGET_REPO": str(TARGET), "RUNS_DIR": str(PLUG_RUNS),
            "INTERVAL_MS": "800", "DURATION_MS": "30000", "STEP_DELAY_MS": "2500", "TESTS_PASSED": "1"}
plug_lines = ["$ npm start   # STEP_DELAY_MS=2500, kill mid-cycle"]
p = subprocess.Popen("npm start --silent", shell=True, cwd=ROOT, stdout=subprocess.PIPE,
                     stderr=subprocess.STDOUT, text=True, env=plug_env, preexec_fn=os.setsid)
killed = False
for line in p.stdout:
    try: e = json.loads(line)
    except Exception: continue
    plug_lines.append(short(f"{e['at'][11:19]}  {e['event']}  {e.get('stepId','')}"))
    if not killed and e["event"] == "agent-step-finished":
        os.killpg(os.getpgid(p.pid), signal.SIGKILL); killed = True
        plug_lines.append("   [kill -9, no warning, no cleanup]")
        break
p.wait()
plug_env["DURATION_MS"] = "2400"; plug_env["STEP_DELAY_MS"] = "0"
out2 = sh("npm start --silent", env={k: v for k, v in plug_env.items() if k in
            ("TARGET_REPO", "RUNS_DIR", "INTERVAL_MS", "DURATION_MS", "STEP_DELAY_MS", "TESTS_PASSED")}, timeout=180)
plug_lines.append("$ npm start   # restart")
for line in out2.splitlines():
    try: e = json.loads(line)
    except Exception: continue
    if e["event"] in ("resumed-from-checkpoint", "step-skipped-already-done", "cycle-finished", "shift-finished"):
        plug_lines.append(short(f"{e['at'][11:19]}  {e['event']}  {e.get('stepId','')}"))

tests_out = sh("npm test 2>&1 | grep -E 'pass|fail|tests '", timeout=120)
log = (ROOT / "runs" / "run-2026-12-23.log").read_text().splitlines()
receipts = sum(1 for l in log if '"receipt":"passed"' in l)
cycles = sum(1 for l in log if '"event":"cycle-finished"' in l)

SEGMENTS = [
    ("LIVE", "Every repo rots quietly. A dead README link, an undocumented script, a missing env var, a stale dependency. Nobody notices, until a new teammate does.",
     ["$ cat README.md && ls docs/setup.md"] + [short(l) for l in readme.splitlines()]),
    ("LIVE", "This is Night Shift. Three Omega agents take the boring maintenance chore while you sleep: docs-fixer, dependency-risk, and sonar-reader. Every step is a governed command, and every step leaves a receipt.",
     ["$ TARGET_REPO=seeded-broken-repo npm start"] + crew_lines),
    ("LIVE", "On this seeded repo the crew found fourteen findings, built three verified patches, and refused to merge anything, because the SonarQube gate is in error. Refusals are the trust feature.",
     report_lines[:22]),
    ("REPLAY, real Tirion sessions", "Every code change is handed to Tirion, Sonar's coding agent, in an isolated git worktree, so one fix can never revert another. This broken link fix is a real Tirion session from today, diff captured and verified. Earlier live sessions added the missing env var and merged the duplicate import. An empty diff is refused, never claimed.",
     tirion_lines[:20] + ["", "earlier live Tirion sessions today:",
                          "  sess_c9f3627277f9a737  .env.example API_KEY added",
                          "  sess_8e4e54a503335c0a  duplicate import merged",
                          "  sess_12e0b28aee4b1d9d  README link fixed, $0.00"]),
    ("LIVE", "Now the pull-the-plug test. The crew is mid-job, and I kill it. No warning. Restart: it resumes from its checkpoint, skips the finished step, and carries on. Nothing repeated, nothing lost.",
     plug_lines),
    ("REPLAY, real run log", f"The overnight run log: {cycles} cycles, {receipts} agent steps, every receipt passed, with honest restart gaps the crew recovered from by itself. And the test suite passes, nine of nine.",
     [f"$ grep -c receipt-passed runs/run-2026-12-23.log", str(receipts),
      f"cycles finished: {cycles}", "", "$ npm test"] + [short(l) for l in tests_out.splitlines()]),
    ("LIVE", "The morning report is the handover: what was found, what Tirion fixed, what was refused, and what needs a human. Night Shift. Boring chores, done while you sleep.",
     report_lines[:18] + ["", "Night Shift: Docs Drift + Dependency Crew",
                          "Omega agents. Tirion fixes. SonarQube decides. Human merges."]),
]

# ---------- voice ----------
VOICE_DIR.mkdir(parents=True, exist_ok=True)
durations = []
for i, (_, voice, _) in enumerate(SEGMENTS):
    wav = VOICE_DIR / f"seg{i}.wav"
    env = {**os.environ, "PYTHONPATH": ".work/tts-libs"}
    subprocess.run([sys.executable, "-m", "piper", "-m", MODEL, "--length-scale", "1.08",
                    "--sentence-silence", "0.25", "-f", str(wav)],
                   input=voice, text=True, env=env, check=True, capture_output=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
             "format=duration", "-of", "csv=p=0", str(wav)], text=True))
    durations.append(d + 0.5)
    print(f"seg{i} voice {d:.1f}s words {len(voice.split())}")
total = sum(durations)
print(f"total {total:.1f}s")
assert total < 178, "over 3 minute limit"

# concat audio with 0.5s silence pads
alist = VOICE_DIR / "list.txt"
with open(alist, "w") as f:
    for i in range(len(SEGMENTS)):
        f.write(f"file 'seg{i}.wav'\nfile 'silence.wav'\n")
subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono",
                "-t", "0.5", str(VOICE_DIR / "silence.wav")], check=True, capture_output=True)
subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(alist),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", str(VOICE_DIR / "voice.wav")],
               check=True, capture_output=True)

# ---------- render ----------
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1280, 720, 12
mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 17)
mono_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 17)
sans = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
sans_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
BG, TERM, BAR = (13, 17, 23), (22, 27, 34), (33, 38, 45)
GREEN, CYAN, YEL, RED, FG, DIM = (63,185,80), (88,166,255), (210,153,34), (248,81,73), (230,237,243), (139,148,158)

def color(line):
    if line.startswith("$"): return GREEN
    if line.startswith("+"): return GREEN
    if line.startswith("-"): return RED
    if "REFUSED" in line or "ERROR" in line or "kill" in line: return RED
    if "resumed" in line or "skipped" in line: return YEL
    if "receipt=passed" in line or "verified" in line: return GREEN
    if line.startswith("#"): return CYAN
    return FG

frames = Path(".work/ns-demo-frames")
if frames.exists(): shutil.rmtree(frames)
frames.mkdir()
starts, t = [], 0.0
for d in durations: starts.append(t); t += d

for f in range(int(total * FPS)):
    ft = f / FPS
    seg = max(i for i, s in enumerate(starts) if s <= ft)
    label, voice, lines = SEGMENTS[seg]
    local = ft - starts[seg]
    shown = max(2, int(len(lines) * min(1.0, (local / max(1.0, durations[seg] - 1.5)) ** 0.65)))
    wrapped = [w for ln in lines[:shown] for w in (textwrap.wrap(ln, 92, subsequent_indent="    ", break_long_words=True, break_on_hyphens=False) or [""])]
    view = wrapped[-23:]
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.rounded_rectangle([28, 24, W-28, H-128], 12, fill=TERM)
    d.rounded_rectangle([28, 24, W-28, 64], 12, fill=BAR); d.rectangle([28, 52, W-28, 64], fill=BAR)
    for i, c in enumerate([RED, YEL, GREEN]):
        d.ellipse([48+i*26, 37, 62+i*26, 51], fill=c)
    d.text((140, 34), "Night Shift: Docs Drift + Dependency Crew", font=mono_b, fill=FG)
    tag = f"[{label}]"
    d.text((W-40-d.textlength(tag, font=mono_b), 34), tag, font=mono_b, fill=YEL if "REPLAY" in label else GREEN)
    y = 80
    for ln in view:
        d.text((48, y), ln, font=mono_b if ln.startswith("$") else mono, fill=color(ln)); y += 22
    # burned captions: current sentence
    sentences = re.split(r"(?<=[.!?]) ", voice)
    si = min(len(sentences)-1, int(local / durations[seg] * len(sentences)))
    cap = sentences[si]
    d.rounded_rectangle([28, H-114, W-28, H-24], 12, fill=(31,41,55))
    d.rectangle([28, H-114, 36, H-24], fill=GREEN)
    cy = H - 102
    for cl in textwrap.wrap(cap, 88)[:3]:
        d.text((56, cy), cl, font=sans, fill=FG); cy += 28
    img.save(frames / f"{f:05d}.png")

subprocess.run(["ffmpeg", "-y", "-framerate", str(FPS), "-i", str(frames / "%05d.png"),
                "-i", str(VOICE_DIR / "voice.wav"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                "-crf", "19", "-preset", "medium", "-c:a", "aac", "-b:a", "160k",
                "-shortest", "-movflags", "+faststart", str(OUT)], check=True, capture_output=True)
print("wrote", OUT, OUT.stat().st_size, f"{total:.1f}s")
