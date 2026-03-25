import type { DefaultsSetting } from "../types.js";

/**
 * Safe macOS defaults — single confirmation.
 */
export const safeDefaults: DefaultsSetting[] = [
  // Dock
  {
    description: "Auto-hide Dock with zero delay",
    command:
      "defaults write com.apple.dock autohide -bool true && defaults write com.apple.dock autohide-delay -float 0 && defaults write com.apple.dock autohide-time-modifier -float 0",
  },
  {
    description: "Set Dock icon size to 42px",
    command: "defaults write com.apple.dock tilesize -int 42",
  },
  // Finder
  {
    description: "Show all filename extensions",
    command: "defaults write NSGlobalDomain AppleShowAllExtensions -bool true",
  },
  {
    description: "Disable extension change warning",
    command:
      "defaults write com.apple.finder FXEnableExtensionChangeWarning -bool false",
  },
  {
    description: "Use column view in Finder",
    command: "defaults write com.apple.finder FXPreferredViewStyle Clmv",
  },
  {
    description: "Avoid .DS_Store on network volumes",
    command:
      "defaults write com.apple.desktopservices DSDontWriteNetworkStores -bool true",
  },
  // Keyboard
  {
    description: "Fast key repeat rate (great for Vim users)",
    command:
      "defaults write NSGlobalDomain KeyRepeat -int 2 && defaults write NSGlobalDomain InitialKeyRepeat -int 15",
  },
  {
    description: "Disable auto-correct",
    command:
      "defaults write NSGlobalDomain NSAutomaticSpellingCorrectionEnabled -bool false",
  },
  {
    description: "Disable auto-capitalization",
    command:
      "defaults write NSGlobalDomain NSAutomaticCapitalizationEnabled -bool false",
  },
  {
    description: "Disable smart quotes and dashes",
    command:
      "defaults write NSGlobalDomain NSAutomaticQuoteSubstitutionEnabled -bool false && defaults write NSGlobalDomain NSAutomaticDashSubstitutionEnabled -bool false",
  },
  {
    description: "Disable automatic period substitution",
    command:
      "defaults write NSGlobalDomain NSAutomaticPeriodSubstitutionEnabled -bool false",
  },
  // Screenshots
  {
    description: "Save screenshots to Desktop as PNG",
    command:
      'defaults write com.apple.screencapture location -string "$HOME/Desktop" && defaults write com.apple.screencapture type -string "png"',
  },
  // Safari
  {
    description: "Enable Safari developer tools",
    command:
      'defaults write com.apple.Safari IncludeDevelopMenu -bool true && defaults write com.apple.Safari WebKitDeveloperExtrasEnabledPreferenceKey -bool true && defaults write com.apple.Safari "com.apple.Safari.ContentPageGroupIdentifier.WebKit2DeveloperExtrasEnabled" -bool true && defaults write NSGlobalDomain WebKitDeveloperExtras -bool true',
  },
  // Save to disk
  {
    description: "Save to disk by default (not iCloud)",
    command:
      "defaults write NSGlobalDomain NSDocumentSaveNewDocumentsToCloud -bool false",
  },
  // Disable Quarantine
  {
    description: "Disable 'Are you sure you want to open this?' for downloads",
    command:
      "defaults write com.apple.LaunchServices LSQuarantine -bool false",
  },
];

/**
 * Risky macOS defaults — require double confirmation with explicit warning.
 */
export const riskyDefaults: DefaultsSetting[] = [
  {
    description:
      "Disable Gatekeeper (allow apps from anywhere) — SECURITY RISK",
    command: "sudo spctl --master-disable",
    sudo: true,
    risky: true,
  },
  {
    description: "Map Caps Lock to Escape (via hidutil)",
    command: `hidutil property --set '{"UserKeyMapping":[{"HIDKeyboardModifierMappingSrc":0x700000039,"HIDKeyboardModifierMappingDst":0x700000029}]}'`,
    risky: true,
  },
];

/**
 * Commands to apply after defaults are written.
 */
export const postDefaultsCommands = ["killall Finder", "killall Dock"];

/**
 * LaunchAgent plist for persistent Caps Lock → Escape mapping.
 */
export const capsLockPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.local.CapsLockToEscape</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/bin/hidutil</string>
        <string>property</string>
        <string>--set</string>
        <string>{"UserKeyMapping":[{"HIDKeyboardModifierMappingSrc":0x700000039,"HIDKeyboardModifierMappingDst":0x700000029}]}</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
</dict>
</plist>`;
