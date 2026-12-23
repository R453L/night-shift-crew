import { resolve } from "node:path";

export function loadConfig(env = process.env, crewRoot = process.cwd()) {
  return {
    targetRepo: resolve(env.TARGET_REPO || crewRoot),
    runsDir: resolve(env.RUNS_DIR || resolve(crewRoot, "runs")),
    registryTimeoutMs: Number(env.REGISTRY_TIMEOUT_MS || 5000),
    intervalMs: Number(env.INTERVAL_MS || 5 * 60 * 1000),
    durationMs: Number(env.DURATION_MS || 6 * 60 * 60 * 1000),
    stepDelayMs: Number(env.STEP_DELAY_MS || 0),
    metadataPath: env.DEP_METADATA_PATH || null,
    ignoreDirs: new Set(["node_modules", ".git", ".omega", "runs", "coverage", "dist"]),
  };
}
