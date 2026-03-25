import { appendFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { InstallReport } from "../types.js";

const LOG_PATH = join(homedir(), ".omc-mac-setup.log");

const report: InstallReport = {
  installed: [],
  skipped: [],
  failed: [],
  manual: [],
};

function timestamp(): string {
  return new Date().toISOString();
}

/**
 * Initialize log file with a run header.
 */
export function initLog(): void {
  const header = `\n${"=".repeat(60)}\nomc-mac-setup run at ${timestamp()}\n${"=".repeat(60)}\n`;
  try {
    appendFileSync(LOG_PATH, header);
  } catch {
    // First run or permission issue — create new file
    writeFileSync(LOG_PATH, header);
  }
}

/**
 * Append a line to the log file.
 */
export function log(message: string): void {
  try {
    appendFileSync(LOG_PATH, `[${timestamp()}] ${message}\n`);
  } catch {
    // Silently fail — logging should never break the tool
  }
}

export function recordInstalled(name: string): void {
  report.installed.push(name);
  log(`INSTALLED: ${name}`);
}

export function recordSkipped(name: string): void {
  report.skipped.push(name);
  log(`SKIPPED (already installed): ${name}`);
}

export function recordFailed(name: string): void {
  report.failed.push(name);
  log(`FAILED: ${name}`);
}

export function recordManual(step: string): void {
  report.manual.push(step);
  log(`MANUAL STEP: ${step}`);
}

export function getReport(): InstallReport {
  return { ...report };
}

export function getLogPath(): string {
  return LOG_PATH;
}
