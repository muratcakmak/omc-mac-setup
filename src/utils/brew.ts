import { run, runLive, commandExists } from "./shell.js";

/**
 * Ensure Homebrew is installed. Installs it if missing.
 */
export function ensureBrew(): boolean {
  if (commandExists("brew")) {
    return true;
  }
  console.log("Installing Homebrew...");
  return runLive(
    '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
  );
}

/**
 * Check if a brew formula is installed.
 */
export function isFormulaInstalled(formula: string): boolean {
  return run(`brew list --formula ${formula} 2>/dev/null`) !== null;
}

/**
 * Check if a brew cask is installed.
 */
export function isCaskInstalled(cask: string): boolean {
  return run(`brew list --cask ${cask} 2>/dev/null`) !== null;
}

/**
 * Check if a global npm package is installed.
 */
export function isNpmGlobalInstalled(pkg: string): boolean {
  // Strip scope for the check command
  const binName = pkg.includes("/") ? pkg.split("/").pop()! : pkg;
  return run(`npm list -g ${pkg} 2>/dev/null`) !== null || commandExists(binName);
}

/**
 * Install a brew formula. Returns true on success.
 */
export function installFormula(formula: string): boolean {
  return runLive(`brew install ${formula}`);
}

/**
 * Install a brew cask. Returns true on success.
 */
export function installCask(cask: string): boolean {
  return runLive(`brew install --cask ${cask}`);
}

/**
 * Install a global npm package. Returns true on success.
 */
export function installNpmGlobal(pkg: string): boolean {
  return runLive(`npm install -g ${pkg}`);
}

/**
 * Update brew and upgrade all packages.
 */
export function updateBrew(): boolean {
  return runLive("brew update && brew upgrade");
}
