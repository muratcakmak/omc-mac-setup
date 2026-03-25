import { execSync } from "node:child_process";

/**
 * Run a shell command and return its stdout. Returns null on failure.
 */
export function run(cmd: string, options?: { sudo?: boolean }): string | null {
  const fullCmd = options?.sudo ? `sudo ${cmd}` : cmd;
  try {
    return execSync(fullCmd, {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
      timeout: 120_000,
    }).trim();
  } catch {
    return null;
  }
}

/**
 * Run a shell command, streaming output to the terminal.
 */
export function runLive(cmd: string, options?: { sudo?: boolean }): boolean {
  const fullCmd = options?.sudo ? `sudo ${cmd}` : cmd;
  try {
    execSync(fullCmd, {
      encoding: "utf-8",
      stdio: "inherit",
      timeout: 300_000,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a command exists on the system.
 */
export function commandExists(cmd: string): boolean {
  return run(`which ${cmd}`) !== null;
}
