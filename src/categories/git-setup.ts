import type { Category } from "../types.js";

export function gitSetup(email?: string, name?: string): Category {
  const sshCmd = email
    ? `ssh-keygen -t ed25519 -C "${email}"`
    : "ssh-keygen -t ed25519";

  const postInstall: string[] = [];
  if (name) postInstall.push(`git config --global user.name "${name}"`);
  if (email) postInstall.push(`git config --global user.email ${email}`);

  return {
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
        package: sshCmd,
        method: "shell",
        level: "recommended",
        check: "test -f ~/.ssh/id_ed25519",
        interactive: true,
      },
    ],
    postInstall,
  };
}
