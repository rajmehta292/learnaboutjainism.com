import { createPrivateKey, sign } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const APP_ID = "6841794856";
const APPLE_KEY_ID = "366S8QRPY3";
const APPLE_ISSUER_ID = "b6d5da9b-7118-4e78-987a-edf9ef868bf8";
const root = process.cwd();
const localAppData = process.env.LOCALAPPDATA ?? path.join(homedir(), "AppData", "Local");
const appleKeyPath = path.join(localAppData, "LearnAboutJainism", "AppleKeys", "AuthKey_" + APPLE_KEY_ID + ".p8");
const outputPath = path.join(root, "docs/mobile/LOCAL_STATUS.md");

const readJson = async (relativePath) => JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
const runGit = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const base64Url = (value) => Buffer.from(value).toString("base64url");

function createAppleToken(privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "ES256", kid: APPLE_KEY_ID, typ: "JWT" }));
  const claims = base64Url(JSON.stringify({ iss: APPLE_ISSUER_ID, iat: now, exp: now + 600, aud: "appstoreconnect-v1" }));
  const signingInput = header + "." + claims;
  const signature = sign("sha256", Buffer.from(signingInput), { key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return signingInput + "." + signature;
}

async function getLatestAppleUpload(version) {
  let pem;
  try {
    pem = await readFile(appleKeyPath);
  } catch {
    throw new Error("The local Apple API key is unavailable. No credentials were read from the repository.");
  }
  let privateKey;
  try {
    privateKey = createPrivateKey(pem);
  } catch {
    throw new Error("The local Apple API key could not be opened. No credentials were changed.");
  }
  pem.fill(0);

  const token = createAppleToken(privateKey);
  const endpoint = "https://api.appstoreconnect.apple.com/v1/apps/" + APP_ID
    + "/buildUploads?limit=200&fields%5BbuildUploads%5D=cfBundleShortVersionString%2CcfBundleVersion%2Cstate%2Cplatform";
  const response = await fetch(endpoint, {
    headers: { Accept: "application/json", Authorization: "Bearer " + token },
  });
  if (!response.ok) {
    throw new Error("Apple App Store Connect returned HTTP " + response.status + " to the read-only build-status check.");
  }
  const body = await response.json();
  const uploads = (body.data ?? [])
    .filter(({ attributes }) => attributes?.cfBundleShortVersionString === version && attributes?.platform === "IOS")
    .sort((a, b) => Number(b.attributes?.cfBundleVersion ?? 0) - Number(a.attributes?.cfBundleVersion ?? 0));
  if (!uploads.length) return null;
  const attributes = uploads[0].attributes ?? {};
  const rawState = attributes.state;
  const state = typeof rawState === "string" ? rawState : rawState?.state ?? "UNKNOWN";
  const buildNumber = String(attributes.cfBundleVersion ?? "unknown");
  let processingState = "not yet confirmed";
  let betaGroups = [];
  let externalGroupState = "not confirmed";
  let betaReviewState = "not checked";
  let sameVersionReviewBlockers = [];
  let detailNote = "";
  const buildEndpoint = "https://api.appstoreconnect.apple.com/v1/apps/" + APP_ID
    + "/builds?limit=50&fields%5Bbuilds%5D=version%2CprocessingState%2CbetaGroups";
  const buildResponse = await fetch(buildEndpoint, {
    headers: { Accept: "application/json", Authorization: "Bearer " + token },
  });
  if (buildResponse.ok) {
    const buildBody = await buildResponse.json();
    const buildRecord = (buildBody.data ?? []).find((item) => String(item.attributes?.version) === buildNumber);
    if (buildRecord) {
      processingState = buildRecord.attributes?.processingState ?? "unknown";
      const groupEndpoint = "https://api.appstoreconnect.apple.com/v1/betaGroups?filter%5Bbuilds%5D=" + encodeURIComponent(buildRecord.id) + "&limit=100&fields%5BbetaGroups%5D=name%2CisInternalGroup";
      const groupResponse = await fetch(groupEndpoint, {
        headers: { Accept: "application/json", Authorization: "Bearer " + token },
      });
      if (groupResponse.ok) {
        const groupBody = await groupResponse.json();
        betaGroups = (groupBody.data ?? []).map((item) => item.attributes?.name).filter(Boolean);
      } else {
        const errorBody = await groupResponse.json().catch(() => ({}));
        const safeDetails = (errorBody.errors ?? []).slice(0, 2).map((item) => [item.code, item.title, item.detail].filter(Boolean).join(": ").slice(0, 300)).join(" | ");
        detailNote = "Beta-group check returned HTTP " + groupResponse.status + (safeDetails ? ": " + safeDetails : "");
      }
      const allGroupsEndpoint = "https://api.appstoreconnect.apple.com/v1/apps/" + APP_ID
        + "/betaGroups?limit=200&fields%5BbetaGroups%5D=name%2CisInternalGroup";
      const allGroupsResponse = await fetch(allGroupsEndpoint, {
        headers: { Accept: "application/json", Authorization: "Bearer " + token },
      });
      if (allGroupsResponse.ok) {
        const allGroupsBody = await allGroupsResponse.json();
        const externalGroup = (allGroupsBody.data ?? []).find((item) =>
          item.attributes?.name === "Family and Friends" && item.attributes?.isInternalGroup === false,
        );
        externalGroupState = !externalGroup
          ? "group not found"
          : betaGroups.includes("Family and Friends") ? "assigned" : "not assigned";
      } else {
        const errorBody = await allGroupsResponse.json().catch(() => ({}));
        const safeDetails = (errorBody.errors ?? []).slice(0, 2).map((item) => [item.code, item.title, item.detail].filter(Boolean).join(": ").slice(0, 300)).join(" | ");
        externalGroupState = "not confirmed (HTTP " + allGroupsResponse.status + ")";
        detailNote = [detailNote, "External-group check returned HTTP " + allGroupsResponse.status + (safeDetails ? ": " + safeDetails : "")].filter(Boolean).join("; ");
      }
      const reviewResponse = await fetch("https://api.appstoreconnect.apple.com/v1/builds/" + buildRecord.id + "/betaAppReviewSubmission", {
        headers: { Accept: "application/json", Authorization: "Bearer " + token },
      });
      if (reviewResponse.status === 404) {
        betaReviewState = "not submitted";
      } else if (reviewResponse.ok) {
        const reviewBody = await reviewResponse.json();
        betaReviewState = reviewBody.data?.attributes?.betaReviewState ?? "not submitted";
      } else {
        betaReviewState = "not confirmed (HTTP " + reviewResponse.status + ")";
      }
      for (const candidate of buildBody.data ?? []) {
        const candidateMarketingResponse = await fetch("https://api.appstoreconnect.apple.com/v1/builds/" + candidate.id + "/preReleaseVersion?fields%5BpreReleaseVersions%5D=version%2Cplatform", {
          headers: { Accept: "application/json", Authorization: "Bearer " + token },
        });
        if (!candidateMarketingResponse.ok) continue;
        const candidateMarketing = await candidateMarketingResponse.json();
        if (candidateMarketing.data?.attributes?.version !== version
          || candidateMarketing.data?.attributes?.platform !== "IOS") continue;

        const candidateBuildNumber = String(candidate.attributes?.version ?? "unknown");
        const candidateReviewResponse = await fetch("https://api.appstoreconnect.apple.com/v1/builds/" + candidate.id + "/betaAppReviewSubmission", {
          headers: { Accept: "application/json", Authorization: "Bearer " + token },
        });
        if (candidateReviewResponse.status === 404) continue;
        if (!candidateReviewResponse.ok) {
          sameVersionReviewBlockers.push(candidateBuildNumber + " (status not confirmed)");
          continue;
        }
        const candidateReview = await candidateReviewResponse.json();
        const candidateState = candidateReview.data?.attributes?.betaReviewState;
        if (["WAITING_FOR_REVIEW", "IN_REVIEW"].includes(candidateState)) {
          sameVersionReviewBlockers.push(candidateBuildNumber + " (" + candidateState + ")");
        }
      }
    } else {
      processingState = "build record not returned yet";
    }
  } else {
    const errorBody = await buildResponse.json().catch(() => ({}));
    const safeDetails = (errorBody.errors ?? []).slice(0, 2).map((item) => [item.code, item.title, item.detail].filter(Boolean).join(": ").slice(0, 300)).join(" | ");
    detailNote = "Build metadata check returned HTTP " + buildResponse.status + (safeDetails ? ": " + safeDetails : "");
  }
  return { build: buildNumber, state, processingState, betaGroups, externalGroupState, betaReviewState, sameVersionReviewBlockers, detailNote };
}

function getLatestEasBuild(platform) {
  const mobileRoot = path.join(root, "apps/mobile");
  const args = ["eas-cli@latest", "build:list", "--platform", platform, "--limit", "1", "--json"];
  const command = process.platform === "win32" ? (process.env.ComSpec ?? "cmd.exe") : "npx";
  const commandArgs = process.platform === "win32"
    ? ["/d", "/s", "/c", "npx " + args.join(" ")]
    : args;
  try {
    const output = execFileSync(command, commandArgs, {
      cwd: mobileRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
      maxBuffer: 8 * 1024 * 1024,
    });
    const records = JSON.parse(output);
    const build = Array.isArray(records) ? records[0] : null;
    if (!build) return { platform, state: "no builds found" };

    // EAS JSON includes short-lived signed artifact and log URLs. Keep only these non-secret fields.
    return {
      platform,
      state: String(build.status ?? "unknown"),
      version: String(build.appVersion ?? "unknown"),
      build: String(build.appBuildVersion ?? "unknown"),
      sdk: String(build.sdkVersion ?? "unknown"),
      commit: String(build.gitCommitHash ?? "unknown"),
      updatedAt: String(build.updatedAt ?? build.createdAt ?? "unknown"),
    };
  } catch {
    return { platform, state: "not refreshed; check Expo sign-in in apps/mobile" };
  }
}

function getMobileSourceRelation(buildCommit, currentCommit) {
  if (!buildCommit || buildCommit === "unknown") return "source commit not reported";
  try {
    const changedMobileInputs = runGit([
      "diff",
      "--name-only",
      buildCommit + ".." + currentCommit,
      "--",
      "apps/mobile/src",
      "apps/mobile/app.json",
      "apps/mobile/eas.json",
      "apps/mobile/package.json",
      "apps/mobile/assets",
      "package.json",
      "package-lock.json",
      "patches",
    ]);
    return changedMobileInputs
      ? "mobile source, assets, dependencies, or build configuration differ from the build commit"
      : "mobile source, assets, dependencies, and build configuration match the build commit; later repository changes are outside the app binary";
  } catch {
    return "build commit is not available for a local mobile-source comparison";
  }
}

function normalizePageText(value) {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const codePoint = Number.parseInt(hex, 16);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : " ";
    })
    .replace(/&#(\d+);/g, (_, decimal) => {
      const codePoint = Number.parseInt(decimal, 10);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : " ";
    })
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .normalize("NFC");
}

async function fetchPublicPage(url) {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
    });
    const html = response.headers.get("content-type")?.includes("text/html") ? await response.text() : "";
    return { status: response.status, html };
  } catch (error) {
    return { status: "unavailable (" + (error instanceof Error ? error.name : "request failed") + ")", html: "" };
  }
}

async function inspectPublicWebsite() {
  const locales = ["en", "hi", "gu"];
  return Promise.all(locales.map(async (locale) => {
    const messages = await readJson("messages/" + locale + ".json");
    const [home, privacy] = await Promise.all([
      fetchPublicPage("https://learnaboutjainism.com/" + locale),
      fetchPublicPage("https://learnaboutjainism.com/" + locale + "/privacy"),
    ]);
    const homeText = normalizePageText(home.html);
    const privacyText = normalizePageText(privacy.html);
    const anchorCount = (html, id) => html.split('id="' + id + '"').length - 1;
    return {
      locale,
      homeStatus: home.status,
      comingSoonTitlePresent: Boolean(home.html) && homeText.includes(normalizePageText(messages.Home.mobile.title)),
      privacyStatus: privacy.status,
      currentMobilePrivacyCopyPresent: Boolean(privacy.html) && privacyText.includes(normalizePageText(messages.Privacy.mobile)),
      sourceLinkAnchorCount: anchorCount(privacy.html, "mobile-source-links"),
      deletionAnchorCount: anchorCount(privacy.html, "delete-mobile-data"),
    };
  }));
}

const mobilePackage = await readJson("apps/mobile/package.json");
const appConfig = await readJson("apps/mobile/app.json");
const expo = appConfig.expo;
const eas = await readJson("apps/mobile/eas.json");
const trackedFiles = runGit(["ls-files"]).split(/\r?\n/).filter(Boolean);
const secretLikeTracked = trackedFiles.filter((file) =>
  /\.(p8|p12|pfx|mobileprovision|keystore|jks)$/i.test(file)
  || /(^|\/)(service-account|google-services-private|credentials)(\.|\/)/i.test(file),
);
const changes = runGit(["status", "--short"]).split(/\r?\n/).filter(Boolean)
  .filter((line) => !line.endsWith("docs/mobile/LOCAL_STATUS.md"));
const tracker = await readFile(path.join(root, "docs/mobile/RELEASE_TRACKER.csv"), "utf8");
const lastRecordDate = tracker.split(/\r?\n/).filter(Boolean).at(-1)?.split(",")[0] ?? "unknown";
const hasNotificationsPackage = Boolean(mobilePackage.dependencies?.["expo-notifications"]);
const hasSqlite = Boolean(mobilePackage.dependencies?.["expo-sqlite"]);
const androidPermissions = expo.android?.permissions ?? [];
const androidBlockedPermissions = expo.android?.blockedPermissions ?? [];
const iosPermissions = Object.keys(expo.ios?.infoPlist ?? {}).filter((key) => key.startsWith("NS") && key.endsWith("UsageDescription"));
const notificationPlugin = (expo.plugins ?? []).find((plugin) =>
  (Array.isArray(plugin) ? plugin[0] : plugin) === "expo-notifications",
);
const remoteNotificationsEnabled = Array.isArray(notificationPlugin)
  ? notificationPlugin[1]?.enableRemoteNotifications !== false
  : true;
const localReminderSourceExists = await readFile(path.join(root, "apps/mobile/src/lib/reflection-reminders.ts"), "utf8")
  .then(() => true, () => false);
const journalSourceExists = await readFile(path.join(root, "apps/mobile/src/app/(tabs)/journal/index.tsx"), "utf8")
  .then(() => true, () => false);
const websitePreferencesSourceExists = await readFile(path.join(root, "functions/api/account/preferences.js"), "utf8")
  .then(() => true, () => false);
const websitePreferencesMigrationExists = await readFile(path.join(root, "functions/migrations/0003_reader_preferences.sql"), "utf8")
  .then(() => true, () => false);
const now = new Date().toISOString();
const branch = runGit(["branch", "--show-current"]);
const requestedOptions = process.argv.slice(2);
const unsupportedOptions = requestedOptions.filter((option) => !["--apple", "--eas", "--website"].includes(option));
if (unsupportedOptions.length) {
  throw new Error("Supported options: --apple, --eas, and --website (read-only status checks).");
}
const appleRequested = requestedOptions.includes("--apple");
const easRequested = requestedOptions.includes("--eas");
const websiteRequested = requestedOptions.includes("--website");
const appleUpload = appleRequested ? await getLatestAppleUpload(expo.version) : null;
const appleStatus = !appleRequested
  ? "Not queried; run npm run mobile:status -- --apple to read the latest iOS build-upload state."
  : appleUpload
    ? "Apple reports iOS " + expo.version + " build " + appleUpload.build + " upload state " + appleUpload.state + " and TestFlight build state " + appleUpload.processingState + " at " + now + ". Assigned groups: " + (appleUpload.betaGroups.length ? appleUpload.betaGroups.join(", ") : "none shown") + ". External Family and Friends: " + appleUpload.externalGroupState + ". This build's beta review: " + appleUpload.betaReviewState + ". Same-version reviews still in progress: " + (appleUpload.sameVersionReviewBlockers.length ? appleUpload.sameVersionReviewBlockers.join(", ") : "none reported") + (appleUpload.detailNote ? ". " + appleUpload.detailNote : "")
    : "No matching iOS build upload was returned by Apple at " + now + ".";
const currentCommit = runGit(["rev-parse", "HEAD"]);
const easBuilds = easRequested ? [getLatestEasBuild("ios"), getLatestEasBuild("android")] : [];
const easStatus = !easRequested
  ? "Not queried; run npm run mobile:status -- --eas to read the latest iOS and Android builds."
  : easBuilds.map((build) => {
    if (build.version === undefined) return "Latest " + build.platform + " build: " + build.state + ".";
    const sourceRelation = build.commit === currentCommit
      ? "built from current Git commit"
      : getMobileSourceRelation(build.commit, currentCommit);
    return "Latest " + build.platform + " build: " + build.version + " (" + build.build + "), " + build.state
      + ", Expo SDK " + build.sdk + ", updated " + build.updatedAt + "; " + sourceRelation + " [" + build.commit.slice(0, 12) + "].";
  }).join(" ");
const websiteRoutes = websiteRequested ? await inspectPublicWebsite() : [];
const websiteStatus = !websiteRequested
  ? "Not queried; run npm run mobile:status -- --website to fetch the public English, Hindi, and Gujarati home and privacy pages."
  : websiteRoutes.map((route) => route.locale + " home HTTP " + route.homeStatus
    + (route.comingSoonTitlePresent ? "; current Coming Soon title present" : "; current Coming Soon title not confirmed")
    + ", privacy HTTP " + route.privacyStatus
    + (route.currentMobilePrivacyCopyPresent ? "; current mobile privacy copy matches source" : "; current mobile privacy copy does not match source")
    + "; reading-link anchor count " + route.sourceLinkAnchorCount
    + "; deletion anchor count " + route.deletionAnchorCount + "."
  ).join(" ");

const lines = [
  "# Local mobile project status",
  "",
  "Generated locally: " + now,
  "",
  "This snapshot reads project files and Git by default. Optional --apple reads iOS build and TestFlight status from App Store Connect with the existing local Developer-role key. Optional --eas reads the latest iOS and Android builds through the signed-in EAS CLI. Optional --website fetches the public localized home and privacy pages and compares visible copy with this branch. These checks use GET requests only; website checks do not access Cloudflare credentials, deployment settings, or databases. The Expo check discards temporary signed artifact/log links and stores only status, version, build, SDK, timestamp, and source commit.",
  "",
  "## App identity",
  "",
  "- App: " + expo.name,
  "- Version: " + expo.version,
  "- iOS bundle ID: " + (expo.ios?.bundleIdentifier ?? "not set"),
  "- Android package: " + (expo.android?.package ?? "not set"),
  "- Expo project ID: " + (expo.extra?.eas?.projectId ?? "not linked"),
  "- EAS production profile: " + (eas.build?.production ? "present" : "missing"),
  "",
  "## Permissions and data features",
  "",
  "- Android permissions explicitly added in app config: " + (androidPermissions.length ? androidPermissions.join(", ") : "none"),
  "- Android package permissions blocked by app config: " + (androidBlockedPermissions.length ? androidBlockedPermissions.join(", ") : "none"),
  "- expo-notifications config plugin: " + (notificationPlugin ? "present" : "not configured"),
  "- Expo remote-notification entitlement: " + (notificationPlugin && !remoteNotificationsEnabled ? "disabled" : "not confirmed enabled/disabled from config"),
  "- Local reminder implementation in source: " + (localReminderSourceExists ? "present; verify the exact build includes it" : "not found"),
  "- Journal implementation in source: " + (journalSourceExists ? "present; verify the exact build and privacy disclosures before distribution" : "not found"),
  "- Website account reading-path preferences: " + (websitePreferencesSourceExists ? "API source present" : "API source not found") + "; D1 migration file " + (websitePreferencesMigrationExists ? "present" : "not found") + ". Live migration/deployment state is not queried and must be checked in Cloudflare before saying this feature is available.",
  "- Android notification library permissions: Expo may add runtime notification and reboot-rescheduling entries to the generated manifest; inspect the merged manifest for the actual binary. The JSON list above is not the whole native permission set.",
  "- iOS usage-description prompts declared by the app: " + (iosPermissions.length ? iosPermissions.join(", ") : "none"),
  "- Local SQLite package: " + (hasSqlite ? "installed" : "not installed"),
  "- Notifications package: " + (hasNotificationsPackage ? "installed" : "not installed"),
  "- Recheck the actual native build and store privacy forms after any dependency or permission change.",
  "",
  "## Live Apple read-only check",
  "",
  "- " + appleStatus,
  "- This check reads build/group assignment and beta-review state. Only an Account Holder, Admin, or App Manager can assign the external group; use docs/mobile/TESTFLIGHT_OWNER_STEPS.md for the owner workflow.",
  "",
  "## Live Expo/EAS read-only check",
  "",
  "- " + easStatus,
  "- This check never creates, uploads, or submits a build. EAS signing-credential expiry and Android Play publication state are not included.",
  "",
  "## Live public website read-only check",
  "",
  "- " + websiteStatus,
  "- This check requests only the public website's home and privacy pages. It does not query the Cloudflare deployment API, read environment settings, access D1, or modify the website.",
  "",
  "## Source-control snapshot",
  "",
  "- Branch: " + (branch || "detached"),
  "- Changed or untracked paths: " + changes.length,
  "- Last date present in the release tracker: " + lastRecordDate,
  "- Credential-like files tracked in Git: " + secretLikeTracked.length,
  ...(secretLikeTracked.length ? ["  - Review the listed paths before publishing; never print secret values."] : []),
  "",
  "## Checks this snapshot does not refresh",
  "",
  "- Apple: TestFlight group/review, screenshots, privacy answers, age rating, content rights, and regional declarations.",
  "- Expo: signing-credential expiry and build details beyond latest platform status.",
  "- Google Play: testing track, tester-count period, listing, Data safety, and policy tasks.",
  "- Cloudflare: project deployment metadata, D1 migration state, and environment settings. --website checks public pages only; use the latest Cloudflare connector check in the release tracker for deployment metadata.",
  "- Feedback: TestFlight reports and the website issue inbox.",
  "",
  "Use the dated release tracker and follow the refresh guide. A row is historical evidence until that service is checked again.",
  "",
];
await writeFile(outputPath, lines.join("\n"), "utf8");
console.log("Updated docs/mobile/LOCAL_STATUS.md at " + now + ".");
console.log("App version " + expo.version + "; iOS " + expo.ios?.bundleIdentifier + "; Android " + expo.android?.package + ".");
console.log("App-config Android permissions: " + androidPermissions.length + "; blocked: " + androidBlockedPermissions.length + "; iOS usage prompts: " + iosPermissions.length + "; notification plugin: " + Boolean(notificationPlugin) + "; remote notifications disabled: " + Boolean(notificationPlugin && !remoteNotificationsEnabled) + ".");
console.log("Git branch " + (branch || "detached") + "; changed paths " + changes.length + "; credential-like tracked files " + secretLikeTracked.length + ".");
console.log(appleStatus);
console.log(easStatus);
console.log(websiteStatus);
