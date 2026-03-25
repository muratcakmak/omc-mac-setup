import type { Category } from "../types.js";

export const aiTools: Category = {
  id: "ai-tools",
  name: "AI Tools",
  description: "AI-powered developer tools",
  tools: [
    {
      name: "ollama",
      description: "Run LLMs locally — llama, codellama, mistral",
      package: "ollama",
      method: "formula",
      level: "optional",
    },
    {
      name: "claude-code",
      description: "Anthropic's AI coding agent (native installer)",
      package: 'curl -fsSL https://claude.ai/install.sh | bash',
      method: "shell",
      level: "optional",
      check: "which claude",
      notes: "Requires Anthropic account ($20+/mo)",
    },
  ],
};
