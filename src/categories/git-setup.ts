import type { Category } from "../types.js";

export const gitSetup: Category = {
  id: "git",
  name: "Git & SSH",
  description: "Git configuration and SSH key setup",
  tools: [
    {
      name: "git",
      description: "Version control",
      package: "git",
      method: "formula",
      level: "recommended",
      check: "which git",
    },
    {
      name: "SSH key (ed25519)",
      description: "Generate SSH key for GitHub authentication",
      package: 'ssh-keygen -t ed25519 -C "oguzhanmc@gmail.com"',
      method: "shell",
      level: "recommended",
      check: "test -f ~/.ssh/id_ed25519",
    },
  ],
  postInstall: [
    'git config --global user.name "Oguzhan Cakmak"',
    "git config --global user.email oguzhanmc@gmail.com",
  ],
};
