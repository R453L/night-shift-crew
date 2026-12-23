import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
export function loadState(path) {
  if (!existsSync(path)) return { startedAt: null, cycles: [], completedSteps: [] };
  return JSON.parse(readFileSync(path, "utf8"));
}
export function saveState(path, state) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = path + ".tmp";
  writeFileSync(tmp, JSON.stringify(state, null, 2));
  renameSync(tmp, path); // atomic: a crash never leaves half a checkpoint
}
