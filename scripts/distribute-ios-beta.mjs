import { createPrivateKey, sign } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const APP_ID = "6841794856";
const BUNDLE_ID = "com.learnaboutjainism.app";
const KEY_ID = "366S8QRPY3";
const ISSUER_ID = "b6d5da9b-7118-4e78-987a-edf9ef868bf8";
const GROUP_NAME = "Family and Friends";
const APP_VERSION = JSON.parse(await readFile(path.join(process.cwd(), "apps/mobile/app.json"), "utf8")).expo.version;
const API_ROOT = "https://api.appstoreconnect.apple.com/v1";
const localAppData = process.env.LOCALAPPDATA ?? path.join(homedir(), "AppData", "Local");
const keyPath = path.join(localAppData, "LearnAboutJainism", "AppleKeys", "AuthKey_" + KEY_ID + ".p8");

function base64Url(value) {
  return Buffer.from(value).toString("base64url");
}

async function readToken() {
  let pem;
  try {
    pem = await readFile(keyPath);
  } catch {
    throw new Error("The local Apple API key is unavailable outside the repository.");
  }
  let privateKey;
  try {
    privateKey = createPrivateKey(pem);
  } catch {
    throw new Error("The local Apple API key could not be opened.");
  }
  pem.fill(0);

  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "ES256", kid: KEY_ID, typ: "JWT" }));
  const claims = base64Url(JSON.stringify({ iss: ISSUER_ID, iat: now, exp: now + 600, aud: "appstoreconnect-v1" }));
  const signingInput = header + "." + claims;
  const signature = sign("sha256", Buffer.from(signingInput), { key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return signingInput + "." + signature;
}

let token;
async function api(method, endpoint, payload, options = {}) {
  const response = await fetch(API_ROOT + endpoint, {
    method,
    headers: {
      Accept: "application/json",
      Authorization: "Bearer " + token,
      ...(payload ? { "Content-Type": "application/json" } : {}),
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  });
  const responseText = await response.text();
  let body = {};
  try {
    body = responseText ? JSON.parse(responseText) : {};
  } catch {
    body = {};
  }
  if (options.allow404 && response.status === 404) return null;
  if (!response.ok) {
    const details = (body.errors ?? []).slice(0, 3)
      .map((item) => [item.code, item.title, item.detail].filter(Boolean).join(": ").slice(0, 400))
      .filter(Boolean).join(" | ");
    throw new Error("Apple returned HTTP " + response.status + (details ? ": " + details : ""));
  }
  return body;
}

async function listBuilds() {
  return api("GET", "/apps/" + APP_ID + "/builds?limit=200&fields%5Bbuilds%5D=version%2CprocessingState%2CuploadedDate");
}

async function main() {
  const args = process.argv.slice(2);
  let requestedBuildNumber;
  if (args.length) {
    if (args.length !== 2 || args[0] !== "--build" || !/^\d+$/.test(args[1])) {
      throw new Error("Supported option: --build <number>. This helper is read-only.");
    }
    requestedBuildNumber = args[1];
  }
  token = await readToken();

  const buildBody = await listBuilds();
  const candidates = (buildBody.data ?? [])
    .filter((item) => item.attributes?.processingState === "VALID")
    .sort((a, b) => Number(b.attributes?.version ?? 0) - Number(a.attributes?.version ?? 0));
  let buildRecord;
  let marketingVersion;
  for (const candidate of candidates) {
    const buildNumber = String(candidate.attributes?.version ?? "");
    if (requestedBuildNumber && buildNumber !== requestedBuildNumber) continue;
    const prerelease = await api("GET", "/builds/" + candidate.id + "/preReleaseVersion?fields%5BpreReleaseVersions%5D=version%2Cplatform");
    if (prerelease.data?.attributes?.version !== APP_VERSION || prerelease.data?.attributes?.platform !== "IOS") {
      if (requestedBuildNumber) throw new Error("The requested build does not match the current iOS app version " + APP_VERSION + ". No distribution changes were made.");
      continue;
    }
    buildRecord = candidate;
    marketingVersion = prerelease.data.attributes.version;
    break;
  }
  if (!buildRecord) throw new Error(requestedBuildNumber
    ? "Apple did not return a VALID iOS build " + requestedBuildNumber + " for app version " + APP_VERSION + ". No distribution changes were made."
    : "Apple did not return a VALID iOS build for app version " + APP_VERSION + ". No distribution changes were made.");

  const groupBody = await api("GET", "/apps/" + APP_ID + "/betaGroups?limit=200&fields%5BbetaGroups%5D=name%2CisInternalGroup");
  const groupMatches = (groupBody.data ?? []).filter((item) => item.attributes?.name === GROUP_NAME);
  if (groupMatches.length !== 1 || groupMatches[0].attributes?.isInternalGroup !== false) {
    throw new Error("The external Family and Friends group could not be identified uniquely. No distribution changes were made.");
  }
  const group = groupMatches[0];

  const groupBuildsBody = await api("GET", "/betaGroups/" + group.id + "/builds?limit=200&fields%5Bbuilds%5D=version%2CprocessingState");
  const alreadyAssigned = (groupBuildsBody.data ?? []).some((item) => item.id === buildRecord.id);

  const localizationBody = await api(
    "GET",
    "/builds/" + buildRecord.id + "/betaBuildLocalizations?limit=200&fields%5BbetaBuildLocalizations%5D=whatsNew%2Clocale",
  );
  const englishLocalization = (localizationBody.data ?? []).find((item) => item.attributes?.locale === "en-US");

  const detailBody = await api(
    "GET",
    "/apps/" + APP_ID + "/betaAppReviewDetail?fields%5BbetaAppReviewDetails%5D=contactFirstName%2CcontactLastName%2CcontactPhone%2CcontactEmail%2CdemoAccountRequired%2Cnotes",
  );
  const detail = detailBody.data?.attributes ?? {};
  const reviewerContactReady = Boolean(
    detail.contactFirstName && detail.contactLastName && detail.contactPhone && detail.contactEmail
    && detail.demoAccountRequired === false,
  );

  const appLocalizationBody = await api(
    "GET",
    "/apps/" + APP_ID + "/betaAppLocalizations?limit=200&fields%5BbetaAppLocalizations%5D=description%2Clocale",
  );
  const appDescriptionsReady = (appLocalizationBody.data ?? []).length > 0
    && (appLocalizationBody.data ?? []).every((item) => Boolean(item.attributes?.description?.trim()));

  const priorReview = await api("GET", "/builds/" + buildRecord.id + "/betaAppReviewSubmission", undefined, { allow404: true });
  const priorReviewState = priorReview?.data?.attributes?.betaReviewState ?? "not submitted";
  const activeSameVersionReviews = [];
  for (const candidate of buildBody.data ?? []) {
    if (candidate.id === buildRecord.id || candidate.attributes?.processingState !== "VALID") continue;
    const prerelease = await api("GET", "/builds/" + candidate.id + "/preReleaseVersion?fields%5BpreReleaseVersions%5D=version%2Cplatform");
    if (prerelease.data?.attributes?.version !== marketingVersion || prerelease.data?.attributes?.platform !== "IOS") continue;
    const review = await api("GET", "/builds/" + candidate.id + "/betaAppReviewSubmission", undefined, { allow404: true });
    const state = review?.data?.attributes?.betaReviewState;
    if (["WAITING_FOR_REVIEW", "IN_REVIEW"].includes(state)) {
      activeSameVersionReviews.push("build " + candidate.attributes?.version + " (" + state + ")");
    }
  }

  console.log("App: Learn About Jainism (" + BUNDLE_ID + ")");
  console.log("Apple build: iOS " + marketingVersion + " (" + buildRecord.attributes.version + "), processing state " + buildRecord.attributes.processingState);
  console.log("External tester group: " + GROUP_NAME);
  console.log("Build already in group: " + (alreadyAssigned ? "yes" : "no"));
  console.log("English test note: " + (englishLocalization?.attributes?.whatsNew ?? "not saved yet"));
  console.log("Reviewer contact and no-login details ready: " + (reviewerContactReady ? "yes" : "no"));
  console.log("TestFlight description ready: " + (appDescriptionsReady ? "yes" : "no"));
  console.log("Existing beta review state: " + priorReviewState);
  console.log("Other same-version beta reviews in progress: " + (activeSameVersionReviews.length ? activeSameVersionReviews.join(", ") : "none reported"));
  if (activeSameVersionReviews.length) {
    console.log("Wait for the review already in progress to finish before submitting this build; Apple allows one build of each version in beta review at a time.");
  }
  console.log("No Apple changes will be made. Apple's required role for adding groups to builds and inviting external testers is Account Holder, Admin, or App Manager; this key is Developer role.");
  console.log("Use docs/mobile/TESTFLIGHT_OWNER_STEPS.md in the App Store Connect owner session.");

  if (!reviewerContactReady || !appDescriptionsReady) {
    throw new Error("Apple's beta review details or TestFlight description are incomplete. This check made no changes.");
  }
}

main().catch((error) => {
  console.error("External TestFlight status check stopped: " + (error instanceof Error ? error.message : "Unexpected error."));
  process.exitCode = 1;
});
