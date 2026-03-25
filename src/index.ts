#!/usr/bin/env node
import {
  intro,
  outro,
  select,
  multiselect,
  confirm,
  spinner,
  note,
  cancel,
  isCancel,
  text,
} from "@clack/prompts";
import pc from "picocolors";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import type { Category, Preset, PresetName, RunOptions, Tool } from "./types.js";
import { run, runLive } from "./utils/shell.js";
import { ensureBrew, installFormula, installCask, installNpmGlobal } from "./utils/brew.js";
import { isInstalled, isMacOS, hasXcodeTools, getArch, detectDotfileManager } from "./utils/checks.js";
import {
  initLog, log, recordInstalled, recordSkipped, recordFailed,
  recordManual, getReport, getLogPath,
} from "./utils/logger.js";

import { gitSetup } from "./categories/git-setup.js";
import { cliTools } from "./categories/cli-tools.js";
import { devTools } from "./categories/dev-tools.js";
import { aiTools } from "./categories/ai-tools.js";
import { reactNative } from "./categories/react-native.js";
import { apps } from "./categories/apps.js";
import { shellSetup, shellInitLines, rnShellLines, omzPlugins } from "./categories/shell-setup.js";
import { safeDefaults, riskyDefaults, postDefaultsCommands, capsLockPlist } from "./categories/macos-defaults.js";

// ─── All categories (built in main after prompting for git info) ──
function buildCategories(gitEmail?: string, gitName?: string): Category[] {
  return [gitSetup(gitEmail, gitName), cliTools, devTools, aiTools, reactNative, apps, shellSetup];
}

// ─── Presets ─────────────────────────────────────────────────────
const presets: Preset[] = [
  {
    name: "minimal",
    description: "Lean machine — CLI tools + shell only",
    categories: ["git", "cli-tools", "shell"],
    promptApps: false,
  },
  {
    name: "frontend",
    description: "Frontend dev — CLI + dev tools + apps",
    categories: ["git", "cli-tools", "dev-tools", "shell", "apps"],
    promptApps: true,
  },
  {
    name: "react-native",
    description: "Full RN setup — everything including Android Studio, JDK",
    categories: ["git", "cli-tools", "dev-tools", "ai-tools", "react-native", "shell", "apps"],
    promptApps: true,
  },
  {
    name: "custom",
    description: "Pick your own categories",
    categories: [],
    promptApps: true,
  },
];

// ─── CLI arg parsing ─────────────────────────────────────────────
function parseArgs(): RunOptions {
  const args = process.argv.slice(2);
  const opts: RunOptions = { dryRun: false };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--dry-run") opts.dryRun = true;
    if (args[i] === "--preset" && args[i + 1]) {
      opts.preset = args[++i] as PresetName;
    }
    if (args[i] === "--category" && args[i + 1]) {
      opts.categories = args[++i].split(",");
    }
  }
  return opts;
}

/** True when running non-interactively (preset flag or not a TTY). */
function isNonInteractive(opts: RunOptions): boolean {
  return !!opts.preset || !process.stdout.isTTY;
}

// ─── Helpers ─────────────────────────────────────────────────────
function bail(message: string): never {
  cancel(message);
  process.exit(0);
}

function handleCancel(value: unknown): void {
  if (isCancel(value)) bail("Setup cancelled.");
}

async function installTool(tool: Tool, dryRun: boolean): Promise<void> {
  const alreadyInstalled = isInstalled(tool);

  if (dryRun) {
    if (alreadyInstalled) {
      console.log(pc.dim(`  [skip] ${tool.name} (already installed)`));
      recordSkipped(tool.name);
    } else {
      const method = tool.method === "shell" ? tool.package : `brew install ${tool.method === "cask" ? "--cask " : ""}${tool.package}`;
      console.log(pc.dim(`  [dry-run] ${tool.name}: ${method}`));
    }
    return;
  }

  if (alreadyInstalled) {
    recordSkipped(tool.name);
    return;
  }

  log(`Installing ${tool.name} via ${tool.method}: ${tool.package}`);

  let success = false;

  if (tool.interactive) {
    console.log(pc.dim(`  Setting up ${tool.name}...`));
    success = runLive(tool.package);
    console.log(success ? `  ${pc.green("✓")} ${tool.name} installed` : `  ${pc.red("✗")} ${tool.name} failed`);
  } else {
    const s = spinner();
    s.start(`Installing ${tool.name}...`);

    switch (tool.method) {
      case "formula":
        success = installFormula(tool.package);
        break;
      case "cask":
        success = installCask(tool.package);
        break;
      case "npm":
        success = installNpmGlobal(tool.package);
        break;
      case "shell":
        success = runLive(tool.package);
        break;
    }

    if (success) {
      s.stop(`${pc.green("✓")} ${tool.name} installed`);
    } else {
      s.stop(`${pc.red("✗")} ${tool.name} failed`);
    }
  }

  if (success) {
    recordInstalled(tool.name);
  } else {
    recordFailed(tool.name);
  }

  if (tool.notes) {
    recordManual(`${tool.name}: ${tool.notes}`);
  }
}

// ─── Shell config ────────────────────────────────────────────────
function writeShellConfig(installedTools: string[], includeRN: boolean): void {
  const configPath = join(homedir(), ".omc-mac-setup.zsh");
  const zshrcPath = join(homedir(), ".zshrc");
  const marker = "# omc-mac-setup";
  const sourceLine = `${marker}\n[ -f ~/.omc-mac-setup.zsh ] && source ~/.omc-mac-setup.zsh`;

  // Build config content
  const lines: string[] = [
    "# Generated by omc-mac-setup — safe to regenerate",
    `# Last run: ${new Date().toISOString()}`,
    "",
  ];

  // Add init lines for installed tools
  const toolNames = new Set(installedTools.map((n) => n.toLowerCase()));
  for (const [tool, line] of Object.entries(shellInitLines)) {
    if (toolNames.has(tool) || toolNames.has(tool.toLowerCase())) {
      lines.push(`# ${tool}`);
      lines.push(line);
      lines.push("");
    }
  }

  // Add RN env vars if react-native category was installed
  if (includeRN) {
    lines.push(rnShellLines);
    lines.push("");
  }

  // Add OMZ plugins
  lines.push(omzPlugins);

  writeFileSync(configPath, lines.join("\n") + "\n");
  log(`Wrote shell config to ${configPath}`);

  // Add source line to .zshrc if not already present
  const dotfileManager = detectDotfileManager();
  if (dotfileManager) {
    console.log(
      pc.yellow(
        `\n  ⚠ Detected ${dotfileManager} managing dotfiles.\n  Add this line to your .zshrc manually:\n  ${sourceLine}\n`
      )
    );
    return;
  }

  if (existsSync(zshrcPath)) {
    const content = readFileSync(zshrcPath, "utf-8");
    if (content.includes(marker)) return; // Already sourced
    writeFileSync(zshrcPath, content + "\n" + sourceLine + "\n");
  } else {
    writeFileSync(zshrcPath, sourceLine + "\n");
  }
  log(`Added source line to ${zshrcPath}`);
}

// ─── macOS defaults ──────────────────────────────────────────────
async function applyDefaults(dryRun: boolean): Promise<void> {
  const applySafe = await confirm({
    message: "Apply safe macOS defaults? (Dock, Finder, keyboard, screenshots)",
  });
  handleCancel(applySafe);

  if (applySafe) {
    for (const setting of safeDefaults) {
      if (dryRun) {
        console.log(pc.dim(`  [dry-run] ${setting.description}`));
        continue;
      }
      const success = run(setting.command, { sudo: setting.sudo }) !== null;
      if (success) {
        console.log(`  ${pc.green("✓")} ${setting.description}`);
      } else {
        console.log(`  ${pc.red("✗")} ${setting.description}`);
      }
    }

    if (!dryRun) {
      for (const cmd of postDefaultsCommands) {
        run(cmd);
      }
    }
  }

  const applyRisky = await confirm({
    message: "Apply risky defaults? (Gatekeeper disable, Caps Lock → Escape)",
    initialValue: false,
  });
  handleCancel(applyRisky);

  if (applyRisky) {
    // Double confirmation for risky defaults
    const reallyApply = await confirm({
      message: pc.red(
        "⚠  Are you sure? Disabling Gatekeeper reduces macOS security. Proceed?"
      ),
      initialValue: false,
    });
    handleCancel(reallyApply);

    if (reallyApply) {
      for (const setting of riskyDefaults) {
        if (dryRun) {
          console.log(pc.dim(`  [dry-run] ${setting.description}`));
          continue;
        }
        const success = run(setting.command, { sudo: setting.sudo }) !== null;
        console.log(
          `  ${success ? pc.green("✓") : pc.red("✗")} ${setting.description}`
        );
      }

      // Create LaunchAgent for persistent Caps Lock remap
      if (!dryRun) {
        const launchAgentDir = join(homedir(), "Library", "LaunchAgents");
        const plistPath = join(launchAgentDir, "com.local.CapsLockToEscape.plist");
        mkdirSync(launchAgentDir, { recursive: true });
        writeFileSync(plistPath, capsLockPlist);
        run(`launchctl load ${plistPath}`);
      }
    }
  }
}

// ─── Main ────────────────────────────────────────────────────────
async function main(): Promise<void> {
  const opts = parseArgs();

  const nonInteractive = isNonInteractive(opts);

  if (!nonInteractive) {
    intro(pc.bgCyan(pc.black(" omc-mac-setup ")));
  } else {
    console.log(pc.bgCyan(pc.black(" omc-mac-setup ")) + (opts.dryRun ? pc.dim(" (dry run)") : ""));
  }
  initLog();

  // Pre-flight checks
  if (!isMacOS()) bail("This tool only runs on macOS.");

  const arch = getArch();
  console.log(pc.dim(`  Architecture: ${arch}`));
  console.log(pc.dim(`  Log: ${getLogPath()}`));

  if (!hasXcodeTools()) {
    if (nonInteractive) {
      console.log(pc.yellow("  ⚠ Xcode Command Line Tools not found. Run: xcode-select --install"));
    } else {
      note("Xcode Command Line Tools not found.\nRun: xcode-select --install", "Pre-flight");
      const proceed = await confirm({ message: "Continue anyway?" });
      handleCancel(proceed);
      if (!proceed) bail("Install Xcode CLI tools first.");
    }
  }

  if (!opts.dryRun && !ensureBrew()) bail("Failed to install Homebrew.");

  // Git identity
  let gitName: string | undefined;
  let gitEmail: string | undefined;

  if (!nonInteractive) {
    const nameInput = await text({
      message: "Git user name",
      placeholder: "Your Name",
    });
    handleCancel(nameInput);
    gitName = (nameInput as string) || undefined;

    const emailInput = await text({
      message: "Git email (used for commits & SSH key)",
      placeholder: "you@example.com",
    });
    handleCancel(emailInput);
    gitEmail = (emailInput as string) || undefined;
  }

  const allCategories = buildCategories(gitEmail, gitName);

  // Preset selection
  let selectedPreset: Preset;

  if (nonInteractive) {
    const found = presets.find((p) => p.name === (opts.preset ?? "react-native"));
    if (!found) bail(`Unknown preset: ${opts.preset}`);
    selectedPreset = found;
  } else {
    const presetChoice = await select({
      message: "Choose a setup preset",
      options: presets.map((p) => ({
        value: p.name,
        label: p.name,
        hint: p.description,
      })),
    });
    handleCancel(presetChoice);
    selectedPreset = presets.find((p) => p.name === presetChoice)!;
  }

  // Determine categories
  let categoriesToInstall: Category[];

  if (selectedPreset.name === "custom" || opts.categories) {
    const catIds = opts.categories;
    if (catIds) {
      categoriesToInstall = allCategories.filter((c) => catIds.includes(c.id));
    } else {
      const chosen = await multiselect({
        message: "Select categories to install",
        options: allCategories.map((c) => ({
          value: c.id,
          label: c.name,
          hint: c.description,
        })),
        required: true,
      });
      handleCancel(chosen);
      categoriesToInstall = allCategories.filter((c) =>
        (chosen as string[]).includes(c.id)
      );
    }
  } else {
    categoriesToInstall = allCategories.filter((c) =>
      selectedPreset.categories.includes(c.id)
    );
  }

  // Separate apps for opt-in prompt (skip in non-interactive)
  const hasApps = categoriesToInstall.some((c) => c.id === "apps");
  if (hasApps && !nonInteractive) {
    const appsConfirm = await confirm({
      message: "Install GUI applications? (editors, browsers, utilities)",
      initialValue: false,
    });
    handleCancel(appsConfirm);
    if (!appsConfirm) {
      categoriesToInstall = categoriesToInstall.filter((c) => c.id !== "apps");
    }
  } else if (hasApps && nonInteractive) {
    // In non-interactive mode, include apps (preset explicitly includes them)
  }

  // Per-category tool selection
  const allSelectedTools: Tool[] = [];
  const includeRN = categoriesToInstall.some((c) => c.id === "react-native");

  for (const category of categoriesToInstall) {
    const tools = category.tools;

    // Required tools are auto-selected
    const requiredTools = tools.filter((t) => t.level === "required");
    const selectableTools = tools.filter((t) => t.level !== "required");

    if (selectableTools.length > 0 && !nonInteractive) {
      const chosen = await multiselect({
        message: `${category.name} — select tools`,
        options: selectableTools.map((t) => ({
          value: t.name,
          label: `${t.name}${t.notes ? pc.dim(` (${t.notes})`) : ""}`,
          hint: t.description,
          initialValue: t.level === "recommended",
        })),
      });
      handleCancel(chosen);
      const chosenNames = new Set(chosen as string[]);
      allSelectedTools.push(...requiredTools);
      allSelectedTools.push(
        ...selectableTools.filter((t) => chosenNames.has(t.name))
      );
    } else {
      // Non-interactive: include required + recommended
      allSelectedTools.push(...requiredTools);
      allSelectedTools.push(
        ...selectableTools.filter((t) => t.level === "recommended")
      );
    }
  }

  // Confirm
  if (!nonInteractive) {
    console.log("");
    note(
      allSelectedTools.map((t) => `  ${t.name}`).join("\n"),
      `${allSelectedTools.length} tools to install`
    );
    const proceed = await confirm({ message: "Proceed with installation?" });
    handleCancel(proceed);
    if (!proceed) bail("Setup cancelled.");
  }

  // Install
  console.log("");
  for (const tool of allSelectedTools) {
    await installTool(tool, opts.dryRun);
  }

  // Post-install commands per category
  if (!opts.dryRun) {
    for (const category of categoriesToInstall) {
      if (category.postInstall) {
        for (const cmd of category.postInstall) {
          run(cmd);
        }
      }
    }
  }

  // Shell config
  if (!opts.dryRun) {
    const installedNames = getReport().installed;
    writeShellConfig(installedNames, includeRN);
  }

  // macOS defaults (skip in non-interactive mode — safe defaults only applied interactively)
  if (!nonInteractive) {
    console.log("");
    await applyDefaults(opts.dryRun);
  } else if (opts.dryRun) {
    console.log(pc.dim("\n  [dry-run] macOS defaults skipped (use interactive mode)"));
  }

  // Summary
  const report = getReport();
  console.log("");

  if (report.installed.length > 0) {
    note(report.installed.map((n) => `  ${pc.green("✓")} ${n}`).join("\n"), "Installed");
  }
  if (report.skipped.length > 0) {
    note(report.skipped.map((n) => `  ${pc.dim("○")} ${n}`).join("\n"), "Skipped (already installed)");
  }
  if (report.failed.length > 0) {
    note(report.failed.map((n) => `  ${pc.red("✗")} ${n}`).join("\n"), "Failed");
  }
  if (report.manual.length > 0) {
    note(report.manual.map((n) => `  ${pc.yellow("→")} ${n}`).join("\n"), "Manual steps needed");
  }

  note(
    `All tools installed via Homebrew.\n` +
    `Uninstall any tool: ${pc.cyan("brew remove <name>")}\n` +
    `Uninstall cask apps: ${pc.cyan("brew uninstall --cask <name>")}\n` +
    `Shell config: ${pc.cyan("~/.omc-mac-setup.zsh")}`,
    "Uninstall"
  );

  if (!nonInteractive) {
    outro(pc.green("Setup complete! Restart your terminal to apply changes."));
  } else {
    console.log(pc.green("\n  Setup complete! Restart your terminal to apply changes.\n"));
  }
}

main().catch((err) => {
  console.error(pc.red("Fatal error:"), err);
  process.exit(1);
});
