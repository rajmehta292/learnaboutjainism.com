import { createHash, createPrivateKey, sign } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { homedir } from "node:os";
import path from "node:path";
import process from "node:process";

const APP_ID = "6841794856";
const APP_NAME = "Learn About Jainism";
const BUNDLE_ID = "com.learnaboutjainism.app";
const VERSION = "1.0.0";
const BUILD_4_NUMBER = "4";
const KEY_ID = "366S8QRPY3";
const ISSUER_ID = "b6d5da9b-7118-4e78-987a-edf9ef868bf8";
const BUILD_4_SHA256 = "8ab87e0920d065760d26b1e1b89b9bba6d28f22574707bd82ffe84e36d2aadab";
const LOCAL_APP_DATA = process.env.LOCALAPPDATA ?? path.join(homedir(), "AppData", "Local");
const DEFAULT_IPA = path.join(
  LOCAL_APP_DATA,
  "LearnAboutJainism",
  "Builds",
  `LearnAboutJainism-${VERSION}-build-${BUILD_4_NUMBER}.ipa`,
);
const PRIVATE_KEY_PATH = path.join(
  LOCAL_APP_DATA,
  "LearnAboutJainism",
  "AppleKeys",
  `AuthKey_${KEY_ID}.p8`,
);
const API_ROOT = "https://api.appstoreconnect.apple.com/v1";

function parseUploadArgs(args) {
  if (args.length === 0) {
    return {
      version: VERSION,
      buildNumber: BUILD_4_NUMBER,
      ipaPath: DEFAULT_IPA,
      expectedSha256: BUILD_4_SHA256,
    };
  }

  const values = new Map();
  for (let index = 0; index < args.length; index += 2) {
    const option = args[index];
    const value = args[index + 1];
    if (!option?.startsWith("--") || !value || values.has(option)) {
      throw new Error("Use --version <version> --build <number> --ipa <path> --sha256 <64-digit-hash>.");
    }
    values.set(option, value);
  }

  const version = values.get("--version");
  const buildNumber = values.get("--build");
  const ipaPath = values.get("--ipa");
  const expectedSha256 = values.get("--sha256")?.toLowerCase();
  if (
    values.size !== 4
    || !/^\d+\.\d+(?:\.\d+)?$/.test(version ?? "")
    || !/^\d{1,6}$/.test(buildNumber ?? "")
    || !ipaPath
    || !/^[a-f\d]{64}$/.test(expectedSha256 ?? "")
  ) {
    throw new Error("Use --version <version> --build <number> --ipa <path> --sha256 <64-digit-hash>.");
  }
  return { version, buildNumber, ipaPath, expectedSha256 };
}

function base64Url(value) {
  return Buffer.from(value).toString("base64url");
}

function createToken(privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "ES256", kid: KEY_ID, typ: "JWT" }));
  const claims = base64Url(JSON.stringify({
    iss: ISSUER_ID,
    iat: now,
    exp: now + 10 * 60,
    aud: "appstoreconnect-v1",
  }));
  const signingInput = `${header}.${claims}`;
  const signature = sign("sha256", Buffer.from(signingInput), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  }).toString("base64url");
  return `${signingInput}.${signature}`;
}

function summarizeAppleErrors(body) {
  const errors = body?.errors;
  if (!Array.isArray(errors)) return "";
  return errors
    .slice(0, 3)
    .map((error) => [error.code, error.title, error.detail].filter(Boolean).join(": ").slice(0, 500))
    .filter(Boolean)
    .join(" | ");
}

async function appStoreConnectRequest(method, endpoint, privateKey, body) {
  const response = await fetch(`${API_ROOT}${endpoint}`, {
    method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${createToken(privateKey)}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const responseText = await response.text();
  let parsed;
  try {
    parsed = responseText ? JSON.parse(responseText) : {};
  } catch {
    parsed = {};
  }
  if (!response.ok) {
    const details = summarizeAppleErrors(parsed);
    throw new Error(`Apple returned HTTP ${response.status} for ${method} ${endpoint}${details ? `: ${details}` : "."}`);
  }
  return parsed;
}

function uploadHeaders(operation) {
  if (!Array.isArray(operation.requestHeaders)) {
    throw new Error("Apple did not return the upload headers this file needs.");
  }
  const headers = {};
  for (const header of operation.requestHeaders) {
    if (typeof header?.name !== "string" || typeof header?.value !== "string") {
      throw new Error("Apple returned an invalid upload header.");
    }
    if (header.name.toLowerCase() === "authorization") {
      throw new Error("Apple unexpectedly requested an Authorization header for the file transfer; stopped without sending it.");
    }
    headers[header.name] = header.value;
  }
  return headers;
}

function validateUploadOperations(operations, fileSize) {
  if (!Array.isArray(operations) || operations.length === 0) {
    throw new Error("Apple did not return any file-transfer instructions.");
  }
  const ordered = [...operations].sort((a, b) => a.offset - b.offset);
  let nextOffset = 0;
  for (const operation of ordered) {
    if (operation.method !== "PUT") throw new Error("Apple returned an unexpected upload method; stopped before transferring the file.");
    if (!Number.isSafeInteger(operation.offset) || !Number.isSafeInteger(operation.length) || operation.length <= 0) {
      throw new Error("Apple returned an invalid file range.");
    }
    if (operation.offset !== nextOffset || operation.offset + operation.length > fileSize) {
      throw new Error("Apple's upload ranges do not cover this file exactly; stopped before transferring it.");
    }
    let uploadUrl;
    try {
      uploadUrl = new URL(operation.url);
    } catch {
      throw new Error("Apple returned an invalid file-transfer address.");
    }
    if (uploadUrl.protocol !== "https:" || !uploadUrl.hostname.toLowerCase().endsWith(".apple.com")) {
      throw new Error("Apple returned a file-transfer address outside its HTTPS Apple domain; stopped.");
    }
    uploadHeaders(operation);
    nextOffset += operation.length;
  }
  if (nextOffset !== fileSize) throw new Error("Apple's upload ranges do not cover the complete file.");
  return ordered;
}

async function main() {
  if (process.platform !== "win32") {
    throw new Error("This prepared uploader is configured for Raj's Windows computer.");
  }
  const { version, buildNumber, ipaPath: inputPath, expectedSha256 } = parseUploadArgs(process.argv.slice(2));
  const ipaPath = path.resolve(inputPath);
  const fileInfo = await stat(ipaPath).catch(() => null);
  if (!fileInfo?.isFile()) throw new Error(`The selected iOS build IPA is missing: ${ipaPath}`);
  const ipa = await readFile(ipaPath);
  const sha256 = createHash("sha256").update(ipa).digest("hex");
  if (sha256 !== expectedSha256) {
    throw new Error("The IPA hash does not match the value supplied for this build. No upload was sent.");
  }

  console.log(`${APP_NAME} — iOS ${version} (build ${buildNumber})`);
  console.log(`Bundle ID: ${BUNDLE_ID}`);
  console.log(`IPA: ${ipaPath}`);
  console.log(`File size: ${ipa.length.toLocaleString("en-US")} bytes`);
  console.log(`SHA-256: ${sha256}`);
  console.log("The signed IPA will be sent directly from this computer to Apple's App Store Connect.");
  console.log("The .p8 private key stays on this computer; the script does not send it to Expo or print it.");
  console.log("This uploads the build for Apple processing. It does not submit the app for App Review or publish it.");

  const readline = createInterface({ input: process.stdin, output: process.stdout });
  let confirmation;
  try {
    confirmation = await readline.question("Type UPLOAD to send this build to Apple now: ");
  } finally {
    readline.close();
  }
  if (confirmation !== "UPLOAD") {
    console.log("Canceled. No request was sent to Apple.");
    return;
  }

  let pem;
  try {
    pem = await readFile(PRIVATE_KEY_PATH);
  } catch {
    throw new Error(`The local API private key is missing at ${PRIVATE_KEY_PATH}. No upload was started.`);
  }
  let privateKey;
  try {
    privateKey = createPrivateKey(pem);
  } catch {
    throw new Error("The local API private key could not be read. No upload was started.");
  }
  pem.fill(0);

  const recentUploads = await appStoreConnectRequest(
    "GET",
    `/apps/${APP_ID}/buildUploads?limit=200&fields%5BbuildUploads%5D=cfBundleShortVersionString%2CcfBundleVersion%2Cstate%2Cplatform`,
    privateKey,
  );
  const previousUpload = recentUploads?.data?.find(({ attributes }) =>
    attributes?.cfBundleShortVersionString === version
    && attributes?.cfBundleVersion === buildNumber
    && attributes?.platform === "IOS",
  );
  if (previousUpload) {
    const previousState = previousUpload.attributes?.state?.state ?? previousUpload.attributes?.state;
    throw new Error(`Apple already has iOS ${version} build ${buildNumber}${previousState ? ` (${previousState})` : ""}. No duplicate upload was started; check App Store Connect > Learn About Jainism > TestFlight.`);
  }

  const buildUpload = await appStoreConnectRequest("POST", "/buildUploads", privateKey, {
    data: {
      type: "buildUploads",
      attributes: {
        cfBundleShortVersionString: version,
        cfBundleVersion: buildNumber,
        platform: "IOS",
      },
      relationships: {
        app: { data: { type: "apps", id: APP_ID } },
      },
    },
  });
  const buildUploadId = buildUpload?.data?.id;
  if (!buildUploadId) throw new Error("Apple did not return a build upload ID.");

  const fileReservation = await appStoreConnectRequest("POST", "/buildUploadFiles", privateKey, {
    data: {
      type: "buildUploadFiles",
      attributes: {
        assetType: "ASSET",
        fileName: path.basename(ipaPath),
        fileSize: ipa.length,
        uti: "com.apple.ipa",
      },
      relationships: {
        buildUpload: { data: { type: "buildUploads", id: buildUploadId } },
      },
    },
  });
  const fileId = fileReservation?.data?.id;
  const operations = validateUploadOperations(fileReservation?.data?.attributes?.uploadOperations, ipa.length);
  if (!fileId) throw new Error("Apple did not return a file reservation ID.");

  for (let index = 0; index < operations.length; index += 1) {
    const operation = operations[index];
    const response = await fetch(operation.url, {
      method: operation.method,
      headers: uploadHeaders(operation),
      body: ipa.subarray(operation.offset, operation.offset + operation.length),
    });
    if (!response.ok) {
      throw new Error(`Apple's file-transfer service returned HTTP ${response.status} for part ${index + 1} of ${operations.length}. The upload was not committed; ask the account owner to check App Store Connect before retrying.`);
    }
    console.log(`Transferred file part ${index + 1} of ${operations.length}.`);
  }

  await appStoreConnectRequest("PATCH", `/buildUploadFiles/${fileId}`, privateKey, {
    data: {
      type: "buildUploadFiles",
      id: fileId,
      attributes: { uploaded: true },
    },
  });

  const status = await appStoreConnectRequest("GET", `/buildUploads/${buildUploadId}`, privateKey);
  const rawState = status?.data?.attributes?.state;
  const state = typeof rawState === "string" ? rawState : rawState?.state ?? "submitted for processing";
  console.log(`Apple accepted the upload. Current processing state: ${state}.`);
  console.log("When processing finishes, open App Store Connect > Learn About Jainism > TestFlight to continue testing.");
}

main().catch((error) => {
  console.error(`Upload stopped: ${error instanceof Error ? error.message : "Unexpected error."}`);
  process.exitCode = 1;
});
