// Build stamp shown at the bottom of every app (shell's BuildFooter), via Vite's define.
// On GitHub Actions: the run number as the build number and the commit; locally: "dev".
import { execSync } from 'node:child_process';

function commit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

export function buildDefine(): Record<string, string> {
  const run = process.env.GITHUB_RUN_NUMBER;
  return {
    __BUILD__: JSON.stringify({
      version: run ? `1.0.${run}` : 'dev',
      commit: commit(),
      time: new Date().toISOString(),
    }),
  };
}
