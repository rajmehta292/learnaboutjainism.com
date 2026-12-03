import { createPrivateKey, sign } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const APP_ID = "6841794856";
const KEY_ID = "366S8QRPY3";
const ISSUER_ID = "b6d5da9b-7118-4e78-987a-edf9ef868bf8";
const API_ROOT = "https://api.appstoreconnect.apple.com/v1";
const appData = process.env.LOCALAPPDATA ?? path.join(homedir(), "AppData", "Local");
const keyPath = path.join(appData, "LearnAboutJainism", "AppleKeys", `AuthKey_${KEY_ID}.p8`);
const screenshotDirectory = path.join(appData, "LearnAboutJainism", "TestFlightFeedback");

function base64Url(value) {
  return Buffer.from(value).toString("base64url");
}

async function createToken() {
  let pem;
  try {
    pem = await readFile(keyPath);
  } catch {
    throw new Error("The local Apple API key is unavailable outside the repository.");
  }

  let key;
  try {
    key = createPrivateKey(pem);
  } catch {
    throw new Error("The local Apple API key could not be opened.");
  }
  pem.fill(0);

  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "ES256", kid: KEY_ID, typ: "JWT" }));
  const claims = base64Url(JSON.stringify({ iss: ISSUER_ID, iat: now, exp: now + 600, aud: "appstoreconnect-v1" }));
  const input = `${header}.${claims}`;
  const signature = sign("sha256", Buffer.from(input), { key, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return `${input}.${signature}`;
}

function safeText(value) {
  return String(value ?? "")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email omitted]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone omitted]")
    .replace(/[\r\n]+/g, " ")
    .trim();
}

async function api(token, endpoint) {
  const response = await fetch(API_ROOT + endpoint, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`Apple App Store Connect returned HTTP ${response.status} for the read-only feedback check.`);
  }
  return response.json();
}

async function listAll(token, resource, fields) {
  const rows = [];
  const query = new URLSearchParams({
    limit: "200",
    include: "build",
    [`fields[${resource}]`]: fields.join(","),
    "fields[builds]": "version",
  });
  let endpoint = `/apps/${APP_ID}/${resource}?${query}`;
  while (endpoint && rows.length < 1000) {
    const page = await api(token, endpoint);
    rows.push(...(page.data ?? []));
    const next = page.links?.next;
    endpoint = next ? new URL(next).pathname + new URL(next).search : "";
  }
  return rows;
}

async function getBuildNumbers(token, rows) {
  const ids = [...new Set(rows.map((row) => row.relationships?.build?.data?.id).filter(Boolean))];
  const pairs = await Promise.all(ids.map(async (id) => {
    try {
      const result = await api(token, `/builds/${encodeURIComponent(id)}?fields%5Bbuilds%5D=version`);
      return [id, String(result.data?.attributes?.version ?? "unknown")];
    } catch {
      return [id, "unavailable"];
    }
  }));
  return new Map(pairs);
}

function formatFeedback(kind, rows, buildNumbers) {
  const sorted = [...rows].sort((a, b) => String(a.attributes?.createdDate ?? "").localeCompare(String(b.attributes?.createdDate ?? "")));
  if (!sorted.length) {
    console.log(`${kind}: no reports returned.`);
    return;
  }

  console.log(`${kind}: ${sorted.length} report(s)`);
  for (const row of sorted) {
    const attributes = row.attributes ?? {};
    const buildId = row.relationships?.build?.data?.id;
    const build = buildId ? buildNumbers.get(buildId) ?? "unknown" : "unknown";
    const device = [attributes.deviceModel, attributes.osVersion].filter(Boolean).join(" / ") || "device not returned";
    const date = attributes.createdDate ?? "date not returned";
    const comment = safeText(attributes.comment);
    const imageCount = Array.isArray(attributes.screenshots) ? attributes.screenshots.length : 0;
    console.log(`- ${date}; build ${build}; ${device}${comment ? `; ${comment}` : ""}${imageCount ? `; ${imageCount} attached screenshot(s)` : ""}`);
  }
}

async function downloadScreenshots(rows) {
  await mkdir(screenshotDirectory, { recursive: true });
  let saved = 0;
  for (const row of rows) {
    const images = Array.isArray(row.attributes?.screenshots) ? row.attributes.screenshots : [];
    for (let index = 0; index < images.length; index += 1) {
      const url = images[index]?.url;
      if (typeof url !== "string" || !url.startsWith("https://")) continue;
      const response = await fetch(url);
      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok || !contentType.startsWith("image/")) {
        throw new Error("Apple's feedback image could not be downloaded as an image. No file was saved for that item.");
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 20 * 1024 * 1024) {
        throw new Error("A feedback image exceeded the 20 MB safety limit. No oversized image was saved.");
      }
      const extension = contentType.includes("png") ? ".png" : contentType.includes("webp") ? ".webp" : ".jpg";
      const safeId = String(row.id).replace(/[^a-zA-Z0-9_-]/g, "_");
      const outputPath = path.join(screenshotDirectory, `feedback-${safeId}-${index + 1}${extension}`);
      await writeFile(outputPath, bytes, { flag: "wx" }).catch((error) => {
        if (error?.code === "EEXIST") return;
        throw error;
      });
      saved += 1;
    }
  }
  console.log(`Saved ${saved} feedback screenshot(s) outside the repository in the local app-data folder.`);
}

async function main() {
  const args = process.argv.slice(2);
  const downloadRequested = args.length === 1 && args[0] === "--download-screenshots";
  if (args.length && !downloadRequested) throw new Error("Supported option: --download-screenshots. Feedback is never written to Git.");
  const token = await createToken();
  const [screenshots, crashes] = await Promise.all([
    listAll(token, "betaFeedbackScreenshotSubmissions", ["createdDate", "comment", "deviceModel", "osVersion", "screenshots", "build"]),
    listAll(token, "betaFeedbackCrashSubmissions", ["createdDate", "comment", "deviceModel", "osVersion", "build"]),
  ]);
  const buildNumbers = await getBuildNumbers(token, [...screenshots, ...crashes]);
  console.log("TestFlight feedback for Learn About Jainism. Account contact fields, identifiers, and crash logs are not displayed or saved. By default, screenshot images are not saved; --download-screenshots saves them outside the repository. Free-text comments are shown after basic email and phone redaction; review them before copying anything into Git.");
  formatFeedback("Screenshot feedback", screenshots, buildNumbers);
  formatFeedback("Crash feedback", crashes, buildNumbers);
  if (downloadRequested) await downloadScreenshots(screenshots);
  console.log("This check only reads Apple feedback. Add privacy-safe summaries to docs/mobile/FEEDBACK_LOG.md after review.");
}

main().catch((error) => {
  console.error("TestFlight feedback check stopped: " + (error instanceof Error ? error.message : "Unexpected error."));
  process.exitCode = 1;
});
