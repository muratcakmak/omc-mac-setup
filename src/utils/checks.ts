import { run, commandExists } from "./shell.js";
import type { Tool } from "../types.js";
import {
  isFormulaInstalled,
  isCaskInstalled,
  isNpmGlobalInstalled,
} from "./brew.js";

/**
 * Check if a tool is already installed on the system.
 */
export function isInstalled(tool: Tool): boolean {
  if (tool.check) {
    return run(tool.check) !== null;
  }

  switch (tool.method) {
    case "formula":
      return isFormulaInstalled(tool.package);
    case "cask":
      return isCaskInstalled(tool.package);
    case "npm":
      return isNpmGlobalInstalled(tool.package);
    case "shell":
      return false; // Shell commands always re-run
  }
}

export function isMacOS(): boolean {
  return process.platform === "darwin";
}

export function hasXcodeTools(): boolean {
  return commandExists("xcode-select") && run("xcode-select -p") !== null;
}

export function getMacOSVersion(): string | null {
  return run("sw_vers -productVersion");
}

/**
 * Detect CPU architecture. Homebrew installs to different paths.
 */
export function getArch(): "arm64" | "x64" {
  return process.arch === "arm64" ? "arm64" : "x64";
}

/**
 * Get the Homebrew prefix based on architecture.
 */
export function getBrewPrefix(): string {
  return getArch() === "arm64" ? "/opt/homebrew" : "/usr/local";
}

/**
 * Detect if a dotfile manager is active (chezmoi, stow, yadm).
 * Returns the name of the detected manager, or null.
 */
export function detectDotfileManager(): string | null {
  if (commandExists("chezmoi") && run("chezmoi managed") !== null) {
    return "chezmoi";
  }
  if (commandExists("stow")) {
    return "stow";
  }
  if (commandExists("yadm") && run("yadm status") !== null) {
    return "yadm";
  }
  return null;
}
