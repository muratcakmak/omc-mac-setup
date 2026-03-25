import type { Category } from "../types.js";

// Core development tools.
// Rejected: fnm (owner prefers bun + direct node), yarn (use bun),
//   typescript global (project-local dependency)
export const devTools: Category = {
  id: "dev-tools",
  name: "Dev Tools",
  description: "Core development tools — Node.js, Bun, tmux",
  tools: [
    {
      name: "node",
      description: "Node.js runtime (needed for Metro/Expo)",
      package: "node",
      method: "formula",
      level: "required",
    },
    {
      name: "bun",
      description: "Fast JS runtime + package manager — bun install, bunx",
      package: "oven-sh/bun/bun",
      method: "formula",
      level: "required",
    },
    {
      name: "pnpm",
      description: "Alternative package manager — disk-efficient, strict deps",
      package: "pnpm",
      method: "formula",
      level: "optional",
    },
    {
      name: "tmux",
      description: "Terminal multiplexer — split panes, persistent sessions",
      package: "tmux",
      method: "formula",
      level: "recommended",
    },
  ],
};
