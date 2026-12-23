import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

export function tirionBinary() {
  if (process.env.TIRION_BIN) return process.env.TIRION_BIN;
  const local = join(homedir(), ".local", "bin", "tirion");
  return existsSync(local) ? local : "/usr/local/bin/tirion";
}

function git(cwd, args) {
  return execFileSync("/usr/bin/git", args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
}
function isGitRepo(dir) {
  try { return git(dir, ["rev-parse", "--is-inside-work-tree"]).trim() === "true"; }
  catch { return false; }
}

// Best tier handoff: every code change is handed to Tirion, in isolation.
// Each patch and each safe SonarQube issue gets a handoff manifest with the
// exact headless command. With TIRION_RUN=1 the crew runs Tirion headless
// in a throwaway git worktree of the target repo, never in the target
// working tree itself, so one handoff can never revert another handoff's
// fix or touch the human's checkout. The resulting diff is captured to
// runs/tirion/<id>.diff and verified: an empty diff is a refusal, not a
// success. The crew never merges; a human applies the diff in the morning.
// Without TIRION_RUN=1 the manifest is queued and reported honestly as
// queued, never claimed as done.
// TIRION_MAX_HANDOFFS caps live runs per step. TIRION_TIMEOUT_MS caps one run.
// TIRION_PROVIDER_PROFILE and TIRION_MODEL select the Tirion provider/model.
export function tirionHandoffs(runsDir, patches = [], findings = [], targetRepo = process.cwd(), opts = {}) {
  // Omega governed commands do not inherit the parent environment, so the
  // crew passes Tirion config explicitly. Env stays as a fallback for
  // direct agent-step runs. No secret values travel in opts.
  const cfg = {
    run: opts.run ?? process.env.TIRION_RUN === "1",
    max: opts.max ?? Number(process.env.TIRION_MAX_HANDOFFS || 0),
    profile: opts.profile ?? process.env.TIRION_PROVIDER_PROFILE,
    model: opts.model ?? process.env.TIRION_MODEL,
    timeoutMs: opts.timeoutMs ?? Number(process.env.TIRION_TIMEOUT_MS || 10 * 60 * 1000),
  };
  const dir = join(runsDir, "tirion");
  mkdirSync(dir, { recursive: true });
  const handoffs = [];
  const byId = new Map(findings.map((f) => [f.id, f]));
  const items = [
    ...patches.map((p) => ({ id: p.findingId, summary: p.summary, patch: p.name, file: byId.get(p.findingId)?.evidence?.file || null })),
    ...findings.filter((f) => f.tirionHandoff).map((f) => ({ id: f.id, summary: f.title, patch: null, file: f.evidence?.file || null })),
  ];
  const maxLive = cfg.max > 0 ? cfg.max : items.length;
  let liveRun = 0;
  for (const item of items) {
    const prompt = [
      `Fix this Night Crew finding with the smallest safe change: ${item.summary}.`,
      `Finding id ${item.id}.`,
      item.file ? `Edit only ${item.file}.` : "Edit only files in this repo.",
      "Never run git checkout, git reset, or revert any other change.",
      "If a test script exists in package.json, run it; if none exists, say so, that is not a failure.",
      "For a missing env var, add an empty NAME= line, never a placeholder value.",
      "Stop if SonarQube would fail. Then summarise the diff and stop.",
    ].join(" ");
    const providerArgs = [];
    if (cfg.profile) providerArgs.push("--build-provider-profile", cfg.profile);
    if (cfg.model) providerArgs.push("--build-base-model", cfg.model);
    const manifest = {
      findingId: item.id, summary: item.summary, patch: item.patch, file: item.file,
      command: `tirion -C <isolated-worktree-of:${targetRepo}> ${providerArgs.join(" ")} --prompt ${JSON.stringify(prompt)}`,
      cwd: targetRepo, status: "queued-for-tirion", createdAt: new Date().toISOString(),
    };
    if (cfg.run && liveRun < maxLive) {
      liveRun += 1;
      const started = Date.now();
      let worktree = null;
      try {
        let runDir = targetRepo;
        if (isGitRepo(targetRepo)) {
          worktree = mkdtempSync(join(tmpdir(), "nightcrew-tirion-"));
          rmSync(worktree, { recursive: true, force: true });
          git(targetRepo, ["worktree", "add", "--detach", worktree, "HEAD"]);
          runDir = worktree;
          manifest.isolation = "git-worktree";
        } else {
          manifest.isolation = "in-place, target is not a git repo";
        }
        const res = spawnSync(tirionBinary(), ["-C", runDir, ...providerArgs, "--prompt", prompt], {
          cwd: runDir,
          timeout: cfg.timeoutMs,
          encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
        });
        const out = `${res.stdout || ""}\n${res.stderr || ""}`;
        const exitCode = typeof res.status === "number" ? res.status : 1;
        if (res.error) manifest.errorTail = String(res.error.message || res.error).slice(-2000);
        manifest.exitCode = exitCode;
        manifest.durationMs = Date.now() - started;
        manifest.outputTail = out.slice(-4000);
        const session = out.match(/sess_[a-z0-9]+/i);
        if (session) manifest.tirionSession = session[0];
        // Verify by diff, not by exit code or by the model's own summary.
        let diff = "";
        if (worktree) {
          git(runDir, ["add", "-A"]);
          diff = git(runDir, ["diff", "--cached"]);
        }
        if (diff.trim()) {
          const diffName = `handoff-${item.id.replace(/[^a-z0-9]+/gi, "-")}.diff`;
          writeFileSync(join(dir, diffName), diff);
          manifest.diffFile = `runs/tirion/${diffName}`;
          manifest.changedFiles = [...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1]);
          manifest.status = "tirion-fix-verified-diff";
        } else {
          manifest.status = "tirion-no-diff-refused";
          manifest.refusal = "Tirion produced no diff in the isolated worktree. Refusing to claim a fix.";
        }
      } catch (err) {
        manifest.status = "tirion-failed";
        manifest.durationMs = Date.now() - started;
        manifest.errorTail = String(err.stderr || err.message || err).slice(-2000);
      } finally {
        if (worktree) {
          try { git(targetRepo, ["worktree", "remove", "--force", worktree]); } catch { rmSync(worktree, { recursive: true, force: true }); }
        }
      }
    }
    const name = `handoff-${item.id.replace(/[^a-z0-9]+/gi, "-")}.json`;
    writeFileSync(join(dir, name), JSON.stringify(manifest, null, 2) + "\n");
    handoffs.push({ ...manifest, file: `runs/tirion/${name}` });
  }
  return handoffs;
}
