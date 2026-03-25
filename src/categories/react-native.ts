import type { Category } from "../types.js";

// React Native specific tools — skip this entire category for lean machines.
// Rejected: expo-cli (deprecated → npx expo), @react-native-community/cli
//   (bundled with RN), ruby (system ruby works)
export const reactNative: Category = {
  id: "react-native",
  name: "React Native",
  description: "React Native / Expo development environment",
  tools: [
    {
      name: "watchman",
      description: "File watcher for Metro bundler",
      package: "watchman",
      method: "formula",
      level: "required",
    },
    {
      name: "Azul Zulu JDK 17",
      description: "Java Development Kit for Android builds",
      package: "zulu@17",
      method: "cask",
      level: "required",
    },
    {
      name: "Android Studio",
      description: "Android IDE and SDK manager",
      package: "android-studio",
      method: "cask",
      level: "required",
      notes: "Manual: open Android Studio → SDK Manager → install SDK after install",
    },
    {
      name: "CocoaPods",
      description: "iOS dependency manager (deprecating Dec 2026)",
      package: "gem install cocoapods",
      method: "shell",
      level: "required",
      check: "which pod",
      notes: "CocoaPods deprecating new podspecs after Dec 2, 2026",
    },
    {
      name: "fastlane",
      description: "Automate building and releasing iOS/Android apps",
      package: "fastlane",
      method: "formula",
      level: "recommended",
    },
    {
      name: "eas-cli",
      description: "Expo Application Services — cloud builds and submissions",
      package: "eas-cli",
      method: "npm",
      level: "recommended",
    },
    {
      name: "Android SDK env vars",
      description: "Set ANDROID_HOME, JAVA_HOME, and PATH in shell config",
      package: "echo 'Android SDK env vars configured'",
      method: "shell",
      level: "required",
      check: "test -n \"$ANDROID_HOME\"",
    },
  ],
};
