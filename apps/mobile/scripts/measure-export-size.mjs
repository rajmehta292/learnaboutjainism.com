import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const appDirectory = resolve(scriptDirectory, "..");
const exportDirectory = resolve(appDirectory, ".expo/ci-export");
const baselineFile = resolve(appDirectory, "performance/export-baseline.json");
const budgetKeys = ["iosHermesEntryBytes", "androidHermesEntryBytes", "webJavaScriptBytes", "totalExportBytes"];

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return listFiles(entryPath);
    if (entry.isFile()) return [entryPath];
    return [];
  }));
  return nested.flat().sort((first, second) => first.localeCompare(second));
}

function normalizePath(path) {
  return path.split(sep).join("/");
}

function singleMatch(files, pattern, label) {
  const matches = files.filter(({ relativePath }) => pattern.test(relativePath));
  if (matches.length !== 1) {
    throw new Error(`Expected one ${label} export bundle, found ${matches.length}. Run npm run mobile:export first.`);
  }
  return matches[0];
}

export async function measureExportDirectory(directory) {
  let files;
  try {
    files = await listFiles(directory);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      throw new Error("Expo export was not found. Run npm run mobile:export first.");
    }
    throw error;
  }
  if (files.length === 0) throw new Error("Expo export is empty. Run npm run mobile:export first.");

  const measuredFiles = await Promise.all(files.map(async (filePath) => ({
    path: filePath,
    relativePath: normalizePath(relative(directory, filePath)),
    bytes: (await stat(filePath)).size,
  })));
  const iosBundle = singleMatch(measuredFiles, /^_expo\/static\/js\/ios\/entry-[^/]+\.hbc$/, "iOS Hermes");
  const androidBundle = singleMatch(measuredFiles, /^_expo\/static\/js\/android\/entry-[^/]+\.hbc$/, "Android Hermes");
  const webBundles = measuredFiles.filter(({ relativePath }) => /^_expo\/static\/js\/web\/.*\.js$/.test(relativePath));
  if (webBundles.length === 0) throw new Error("No web JavaScript bundles were found in the Expo export.");
  const webEntry = singleMatch(webBundles, /^_expo\/static\/js\/web\/entry-[^/]+\.js$/, "web entry JavaScript");

  return {
    fileCount: measuredFiles.length,
    totalExportBytes: measuredFiles.reduce((total, file) => total + file.bytes, 0),
    iosHermesEntryBytes: iosBundle.bytes,
    androidHermesEntryBytes: androidBundle.bytes,
    webEntryJavaScriptBytes: webEntry.bytes,
    webJavaScriptBytes: webBundles.reduce((total, file) => total + file.bytes, 0),
    webJavaScriptFileCount: webBundles.length,
    largestFiles: [...measuredFiles]
      .sort((first, second) => second.bytes - first.bytes || first.relativePath.localeCompare(second.relativePath))
      .slice(0, 10)
      .map(({ relativePath, bytes }) => ({ path: relativePath, bytes })),
  };
}

export function compareExportBudget(metrics, baseline) {
  if (!baseline || typeof baseline !== "object" || !Number.isFinite(baseline.reviewThresholdPercent) || baseline.reviewThresholdPercent < 0) {
    throw new Error("Export-size baseline has an invalid reviewThresholdPercent.");
  }
  const results = budgetKeys.map((key) => {
    const baselineBytes = baseline.baseline?.[key];
    const actualBytes = metrics[key];
    if (!Number.isSafeInteger(baselineBytes) || baselineBytes <= 0 || !Number.isSafeInteger(actualBytes) || actualBytes < 0) {
      throw new Error(`Export-size baseline or measurement is invalid for ${key}.`);
    }
    const maximumBytes = Math.ceil((baselineBytes * (100 + baseline.reviewThresholdPercent)) / 100);
    return { key, baselineBytes, maximumBytes, actualBytes, passed: actualBytes <= maximumBytes };
  });
  return { reviewThresholdPercent: baseline.reviewThresholdPercent, results, passed: results.every(({ passed }) => passed) };
}

async function main() {
  const metrics = await measureExportDirectory(exportDirectory);
  const report = {
    runtime: process.version,
    platform: `${process.platform}-${process.arch}`,
    expoExportDirectory: relative(appDirectory, exportDirectory),
    metrics,
  };
  if (process.argv.includes("--check")) {
    const baseline = JSON.parse(await readFile(baselineFile, "utf8"));
    const budget = compareExportBudget(metrics, baseline);
    report.budget = budget;
    console.log(JSON.stringify(report, null, 2));
    if (!budget.passed) process.exitCode = 1;
    return;
  }
  console.log(JSON.stringify(report, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Unable to measure Expo export size.");
    process.exitCode = 1;
  });
}
