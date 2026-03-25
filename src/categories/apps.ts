import type { Category } from "../types.js";

// GUI applications. Prompted separately: "Install GUI apps? (y/N)"
// Rejected: postman (→ bruno), cleanmymac (bloatware), iterm2 (→ ghostty),
//   docker (→ orbstack), arc, zed, discord, zoom, firefox
export const apps: Category = {
  id: "apps",
  name: "Applications",
  description: "GUI apps — editors, browsers, utilities, communication",
  tools: [
    // --- Core ---
    {
      name: "Antigravity",
      description: "Google account sign-in app",
      package: "antigravity",
      method: "cask",
      level: "recommended",
    },
    {
      name: "Ghostty",
      description: "Fast, native macOS terminal emulator",
      package: "ghostty",
      method: "cask",
      level: "recommended",
    },
    {
      name: "Warp",
      description: "AI-powered terminal with modern UX",
      package: "warp",
      method: "cask",
      level: "optional",
    },
    {
      name: "Visual Studio Code",
      description: "Industry standard code editor",
      package: "visual-studio-code",
      method: "cask",
      level: "recommended",
    },
    {
      name: "Cursor",
      description: "AI-powered code editor (VS Code fork)",
      package: "cursor",
      method: "cask",
      level: "optional",
      notes: "Requires account ($20/mo)",
    },
    {
      name: "OrbStack",
      description: "Docker Desktop replacement — 2s startup, 60% less RAM",
      package: "orbstack",
      method: "cask",
      level: "recommended",
      notes: "$8/mo after free trial",
    },
    {
      name: "Bruno",
      description: "Git-friendly API client — replaces Postman",
      package: "bruno",
      method: "cask",
      level: "recommended",
    },
    // --- Browser ---
    {
      name: "Google Chrome",
      description: "Web browser",
      package: "google-chrome",
      method: "cask",
      level: "recommended",
    },
    // --- Utilities ---
    {
      name: "Raycast",
      description: "Spotlight replacement — launcher, window management, snippets",
      package: "raycast",
      method: "cask",
      level: "recommended",
    },
    {
      name: "1Password",
      description: "Password manager",
      package: "1password",
      method: "cask",
      level: "optional",
      notes: "Requires license",
    },
    {
      name: "Rectangle",
      description: "Window management — snap windows to edges",
      package: "rectangle",
      method: "cask",
      level: "optional",
      notes: "macOS Sequoia has built-in window tiling",
    },
    {
      name: "MonitorControl",
      description: "Control external monitor brightness and volume",
      package: "monitorcontrol",
      method: "cask",
      level: "optional",
    },
    // --- Communication ---
    {
      name: "Slack",
      description: "Team communication",
      package: "slack",
      method: "cask",
      level: "optional",
    },
    {
      name: "Notion",
      description: "Notes, docs, and project management",
      package: "notion",
      method: "cask",
      level: "optional",
    },
    // --- Media ---
    {
      name: "Spotify",
      description: "Music streaming",
      package: "spotify",
      method: "cask",
      level: "optional",
    },
    {
      name: "VLC",
      description: "Media player — plays everything",
      package: "vlc",
      method: "cask",
      level: "optional",
    },
    {
      name: "Figma",
      description: "Design and prototyping tool",
      package: "figma",
      method: "cask",
      level: "optional",
    },
  ],
};
