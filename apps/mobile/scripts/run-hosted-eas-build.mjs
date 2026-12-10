import { spawnSync } from "node:child_process";
import process from "node:process";

const [platform, profile = "production", ...options] = process.argv.slice(2);
const allowedPlatforms = new Set(["ios", "android", "all"]);
const allowedProfiles = new Set(["production", "preview", "development"]);

if (!allowedPlatforms.has(platform) || !allowedProfiles.has(profile)) {
  console.error("Usage: node scripts/run-hosted-eas-build.mjs <ios|android|all> <production|preview|development> [--allow-expo-hosted]");
  process.exit(2);
}

if (options.includes("--allow-expo-hosted") === false) {
  const platformLabel = platform === "all" ? "iOS and Android" : platform;
  console.error("No build was started. An Expo-hosted " + platformLabel + " build uses this account's monthly EAS build allowance.");
  if (platform === "ios") {
    console.error("Default route: start the manual 'Learn About Jainism — iOS candidate' workflow in Codemagic.");
  } else if (platform === "android") {
    console.error("Default route: start the manual 'Learn About Jainism — Android candidate' workflow in Codemagic.");
  } else {
    console.error("Default route: start the manual iOS or Android candidate workflow in Codemagic for the platform you need.");
  }
  console.error("If you intentionally want an Expo-hosted build, rerun with --allow-expo-hosted after checking the billing page.");
  console.error("Example: npm run mobile:build:" + (platform === "all" ? "preview" : platform) + " -- --allow-expo-hosted");
  process.exit(2);
}

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(
  command,
  [
    "--yes",
    "eas-cli@latest",
    "build",
    "--platform",
    platform,
    "--profile",
    profile,
  ],
  {
    stdio: "inherit",
    shell: process.platform === "win32",
  },
);

if (result.error) {
  console.error("Could not start the EAS CLI: " + result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
