import type { Category } from "../types.js";

export const shellSetup: Category = {
  id: "shell",
  name: "Shell Setup",
  description: "Zsh customization — Oh My Zsh, plugins, prompt, history",
  tools: [
    {
      name: "Oh My Zsh",
      description: "Zsh framework with plugins and themes",
      package:
        'sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)" "" --unattended',
      method: "shell",
      level: "recommended",
      check: "test -d ~/.oh-my-zsh",
    },
    {
      name: "zsh-syntax-highlighting",
      description: "Fish-like syntax highlighting for Zsh",
      package:
        "git clone https://github.com/zsh-users/zsh-syntax-highlighting.git ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-syntax-highlighting",
      method: "shell",
      level: "recommended",
      check: "test -d ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-syntax-highlighting",
    },
    {
      name: "zsh-autosuggestions",
      description: "Fish-like autosuggestions for Zsh",
      package:
        "git clone https://github.com/zsh-users/zsh-autosuggestions ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-autosuggestions",
      method: "shell",
      level: "recommended",
      check: "test -d ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-autosuggestions",
    },
    {
      name: "starship",
      description: "Cross-shell prompt — fast, customizable, Rust-powered",
      package: "starship",
      method: "formula",
      level: "recommended",
    },
  ],
};

/**
 * Shell init lines to write to ~/.omc-mac-setup.zsh.
 * Only lines for installed tools should be included.
 */
export const shellInitLines: Record<string, string> = {
  starship: 'eval "$(starship init zsh)"',
  zoxide: 'eval "$(zoxide init zsh)"',
  atuin: 'eval "$(atuin init zsh)"',
  direnv: 'eval "$(direnv hook zsh)"',
  bun: 'export BUN_INSTALL="$HOME/.bun"\nexport PATH="$BUN_INSTALL/bin:$PATH"',
};

/**
 * Lines only added when react-native category is installed.
 */
export const rnShellLines = `# Android SDK
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
# Java
export JAVA_HOME=$(/usr/libexec/java_home -v 17)`;

/**
 * Oh My Zsh plugin list for .omc-mac-setup.zsh.
 */
export const omzPlugins = "plugins=(git zsh-syntax-highlighting zsh-autosuggestions)";
