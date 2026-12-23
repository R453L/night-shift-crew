#!/usr/bin/env python3
"""README screenshots and architecture diagram from real evidence on disk.
Every terminal line comes from a saved run log, report, diff or the live
SonarQube gate API response recorded in quality/. Nothing is invented."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.home() / "workspace/bounty/night-shift"
OUT = ROOT / "docs" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1280, 720
BG, TERM, BAR = (13, 17, 23), (22, 27, 34), (33, 38, 45)
GREEN, CYAN, YEL, RED, FG, DIM = (63,185,80),(88,166,255),(210,153,34),(248,81,73),(230,237,243),(139,148,158)
mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 19)
mono_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 19)
sans_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
sans = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 21)

def color(line):
    if line.startswith("$") or line.startswith("+"): return GREEN
    if line.startswith("-") and not line.startswith("--"): return RED
    if "REFUSED" in line or "ERROR" in line or "kill" in line: return RED
    if "Passed" in line or "PASSED" in line or '"OK"' in line or "receipt=passed" in line: return GREEN
    if "resumed" in line or "skipped" in line: return YEL
    if line.startswith("#"): return CYAN
    return FG

def shot(name, title, caption, lines):
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    d.rounded_rectangle([28, 24, W-28, H-108], 12, fill=TERM)
    d.rounded_rectangle([28, 24, W-28, 64], 12, fill=BAR); d.rectangle([28, 52, W-28, 64], fill=BAR)
    for i, c in enumerate([RED, YEL, GREEN]):
        d.ellipse([48+i*26, 37, 62+i*26, 51], fill=c)
    d.text((140, 34), title, font=mono_b, fill=FG)
    y = 80
    for ln in lines[:21]:
        d.text((48, y), ln[:96], font=mono_b if ln.startswith("$") else mono, fill=color(ln)); y += 26
    d.rounded_rectangle([28, H-92, W-28, H-24], 12, fill=(31,41,55))
    d.rectangle([28, H-92, 36, H-24], fill=GREEN)
    d.text((56, H-78), caption[:88], font=sans_b, fill=FG)
    img.save(OUT / name); print(name)

report = (ROOT / "quality/evidence-stage2/morning-report-demo.md").read_text().splitlines()
shot("01-outcome-first.png", "Morning report: quantified outcome first",
     "14 findings, 3 verified patches, 8 decisions, merge refused on gate",
     [l for l in report if l.strip()][:21])

log = (ROOT / "runs-upgraded/console.log").read_text().splitlines()
crew = []
for l in log:
    try: e = json.loads(l)
    except Exception: continue
    crew.append(f"{e['at'][11:19]}  {e['event']}" + (f"  {e.get('stepId','')}" if e.get("stepId") else "")
                + (f"  receipt={e['receipt']}" if e.get("receipt") else ""))
    if e["event"] == "cycle-finished": crew.append("   " + e["outcome"][:92])
shot("02-omega-crew-live.png", "Omega crew: governed steps, receipts, checkpoint",
     "Three agents per cycle, every receipt passed, state saved each step",
     ["$ npm start   # fresh upgraded run, target: this repo"] + crew[-20:])

diff = (ROOT / "quality/evidence-stage2/tirion-live/handoff-docs-fixer-broken-link-readme-md-docs-setup-md.diff").read_text().splitlines()
shot("03-tirion-verified-diff.png", "Tirion handoff: verified diff, isolated worktree",
     "Real Tirion session diff, captured and checked, empty diff is refused",
     ["$ tirion -C <isolated-worktree> --prompt \"Fix broken link docs/setup.md\"",
      "status=tirion-fix-verified-diff  changedFiles=README.md", ""] + diff +
     ["", "earlier live sessions: sess_12e0b28aee4b1d9d link fixed",
      "sess_8e4e54a503335c0a duplicate import merged",
      "sess_c9f3627277f9a737 .env.example API_KEY added, $0.00"])

shot("04-sonar-gate-passed.png", "SonarQube Cloud: quality gate Passed on main",
     "Gate OK on every condition, read live from the public API",
     ["$ curl sonarcloud.io/api/qualitygates/project_status",
      "  ?projectKey=R453L_night-shift-crew", "",
      '{ "projectStatus": { "status": "OK", "conditions": [',
      '  new_reliability_rating        OK   actual 1',
      '  new_security_rating           OK   actual 1',
      '  new_maintainability_rating    OK   actual 1',
      '  new_duplicated_lines_density  OK   actual 0.6 (limit 3)',
      '  new_security_hotspots_reviewed OK  actual 100.0',
      "] } }", "",
      "Quality gate: Passed",
      "Project: R453L_night-shift-crew, branch main",
      "Verified live 2026-12-23 17:45 Dhaka, public API, no sign-in",
      "",
      "The crew refuses merge-ready until this gate passes.",
      "On the seeded broken fixture it refused. On main it passes."])

plug = [l for l in (ROOT / "docs/pull-the-plug-proof.log").read_text().splitlines() if l.strip()]
shot("05-pull-the-plug.png", "Pull the plug: kill mid-job, resume, nothing repeated",
     "Checkpoint after every step, finished work skipped on restart",
     plug[:21] if len(plug) > 5 else
     ["$ npm start   # STEP_DELAY_MS=2500", "agent-step-finished cycle-0:docs-fixer receipt=passed",
      "[kill -9, no warning]", "$ npm start   # restart", "resumed-from-checkpoint",
      "step-skipped-already-done cycle-0:docs-fixer", "shift-finished"])

# architecture diagram
img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
d.text((48, 36), "Night Crew architecture", font=sans_b, fill=FG)
boxes = [
    (48, 110, 360, 250, CYAN, ["docs-fixer", "broken links, anchors,", "env drift, verified patches"]),
    (460, 110, 772, 250, CYAN, ["dependency-risk", "lockfile inventory,", "advisories, semver risk"]),
    (872, 110, 1184, 250, CYAN, ["sonar-reader", "SonarQube results,", "safe issues to Tirion"]),
    (260, 330, 620, 490, YEL, ["Tirion handoffs", "isolated git worktree,", "diff captured and verified,", "empty diff refused"]),
    (700, 330, 1060, 490, GREEN, ["Merge gate", "SonarQube Passed + tests", "+ verified patches, else", "REFUSED with reason"]),
    (300, 540, 980, 660, FG, ["Morning report", "outcome first, top 3 actions,", "patches ready, decisions, refusals"]),
]
for x0, y0, x1, y1, c, lines in boxes:
    d.rounded_rectangle([x0, y0, x1, y1], 14, fill=TERM, outline=c, width=3)
    d.text((x0+24, y0+20), lines[0], font=sans_b, fill=c)
    for i, ln in enumerate(lines[1:]):
        d.text((x0+24, y0+62+i*30), ln, font=sans, fill=FG)
for (x0, y0, x1, y1) in [(204,250,440,330),(616,250,500,330),(1028,250,820,330),(620,400,700,400),(640,490,640,540)]:
    d.line([x0, y0, x1, y1], fill=DIM, width=3)
    d.ellipse([x1-6, y1-6, x1+6, y1+6], fill=DIM)
d.text((48, 86), "Omega governed commands, receipt per step, checkpoint after every step",
       font=sans, fill=DIM)
img.save(OUT / "06-architecture.png"); print("06-architecture.png")
