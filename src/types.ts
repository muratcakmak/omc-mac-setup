export type ToolLevel = "required" | "recommended" | "optional";

export type PresetName = "minimal" | "frontend" | "react-native" | "custom";

/**
 * A single tool/app to be installed.
 */
export interface Tool {
  name: string;
  description: string;
  /** brew formula, cask name, npm package, or shell command */
  package: string;
  method: "formula" | "cask" | "npm" | "shell";
  /** Shell command to check if already installed (exit 0 = installed) */
  check?: string;
  level: ToolLevel;
  /** If true, command needs user input — skip spinner so stdin works */
  interactive?: boolean;
  /** Extra info shown in UI: license requirements, manual steps, etc. */
  notes?: string;
}

/**
 * A group of related tools.
 */
export interface Category {
  /** Machine-readable key used in --preset and --category flags */
  id: string;
  name: string;
  description: string;
  tools: Tool[];
  /** Shell commands to run after all tools in this category are installed */
  postInstall?: string[];
}

/**
 * A macOS defaults command to configure system preferences.
 */
export interface DefaultsSetting {
  description: string;
  command: string;
  sudo?: boolean;
  /** If true, requires double confirmation before execution */
  risky?: boolean;
}

/**
 * Preset defines which categories are included and whether apps are prompted.
 */
export interface Preset {
  name: PresetName;
  description: string;
  /** Category IDs included in this preset */
  categories: string[];
  /** Whether to prompt for GUI apps (false = skip apps entirely) */
  promptApps: boolean;
}

/**
 * Runtime options parsed from CLI flags.
 */
export interface RunOptions {
  dryRun: boolean;
  preset?: PresetName;
  /** Specific categories to install (overrides preset) */
  categories?: string[];
}

/**
 * Tracks install results for the summary report.
 */
export interface InstallReport {
  installed: string[];
  skipped: string[];
  failed: string[];
  manual: string[];
}
