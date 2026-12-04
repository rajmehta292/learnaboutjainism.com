import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.cwd();
const trackerPath = "docs/mobile/RELEASE_TRACKER.csv";
const requiredColumns = ["date", "platform", "version", "build_or_change", "status", "evidence", "next_action"];
const candidateDocuments = [
  "docs/mobile/APPLE_RELEASE_AUDIT.md",
  "docs/mobile/TESTFLIGHT_OWNER_STEPS.md",
  "docs/mobile/UI16_DEVICE_CHECKLIST.md",
  "docs/mobile/FEEDBACK_LOG.md",
  "docs/mobile/README.md",
  "apps/mobile/README.md",
];

export function parseCsvRecords(source) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  let justClosedQuote = false;

  function finishField() {
    row.push(field);
    field = "";
    justClosedQuote = false;
  }

  function finishRecord() {
    finishField();
    if (row.some((value) => value.length > 0)) rows.push(row);
    row = [];
  }

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
          justClosedQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"') {
      if (field.length > 0) throw new Error("CSV quote must start at the beginning of a field.");
      quoted = true;
    } else if (character === ",") {
      finishField();
    } else if (character === "\n") {
      finishRecord();
    } else if (character === "\r") {
      if (source[index + 1] === "\n") index += 1;
      finishRecord();
    } else {
      if (justClosedQuote) throw new Error("CSV has unexpected content after a closing quote.");
      field += character;
    }
  }

  if (quoted) throw new Error("CSV contains an unterminated quoted field.");
  if (field.length > 0 || row.length > 0) finishRecord();
  return rows;
}

function parseReleaseRows(source) {
  const records = parseCsvRecords(source);
  const [headerRow, ...dataRows] = records;
  if (!headerRow) throw new Error("Release tracker has no header row.");

  const headers = headerRow.map((value) => value.trim());
  const duplicateHeaders = headers.filter((header, index) => headers.indexOf(header) !== index);
  if (duplicateHeaders.length) throw new Error("Release tracker has duplicate column: " + duplicateHeaders[0] + ".");
  const missingColumns = requiredColumns.filter((column) => !headers.includes(column));
  if (missingColumns.length) throw new Error("Release tracker is missing required column: " + missingColumns[0] + ".");

  return dataRows.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error("Release tracker row " + (index + 2) + " has " + values.length + " fields; expected " + headers.length + ".");
    }
    return Object.fromEntries(headers.map((header, column) => [header, values[column].trim()]));
  });
}

function candidateIdentityFromEvidence(evidence) {
  const identity = evidence.match(/EAS build ([0-9a-f-]{36}) from commit ([0-9a-f]{40})/i);
  if (!identity) throw new Error("Latest iOS candidate evidence must contain its EAS build ID and full source commit.");
  return { easBuildId: identity[1], sourceCommit: identity[2] };
}

export function findLatestIosCandidate(source) {
  const records = parseReleaseRows(source);
  const candidates = records
    .map((record, index) => ({ record, index }))
    .filter(({ record }) => record.platform.toLowerCase() === "ios" && /^\d+$/.test(record.build_or_change));
  if (!candidates.length) throw new Error("Release tracker has no numeric iOS build candidate.");

  candidates.sort((left, right) => left.record.date.localeCompare(right.record.date) || left.index - right.index);
  const { record } = candidates.at(-1);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(record.date) || Number.isNaN(Date.parse(record.date))) {
    throw new Error("Latest iOS candidate has an invalid release date.");
  }
  if (!record.version.trim()) throw new Error("Latest iOS candidate has no marketing version.");

  return {
    date: record.date,
    version: record.version,
    build: record.build_or_change,
    status: record.status,
    nextAction: record.next_action,
    ...candidateIdentityFromEvidence(record.evidence),
  };
}

function escapeRegularExpression(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasVersionAndBuild(text, candidate) {
  const version = escapeRegularExpression(candidate.version);
  const build = escapeRegularExpression(candidate.build);
  const patterns = [
    new RegExp(`${version}\\s*\\(\\s*${build}\\s*\\)`, "i"),
    new RegExp(`version\\s+${version}\\s*,?\\s*build\\s+${build}\\b`, "i"),
    new RegExp(`build\\s+${build}\\s*\\(\\s*(?:version\\s+)?${version}\\s*\\)`, "i"),
  ];
  return patterns.some((pattern) => pattern.test(text));
}

export function candidateDocumentIssues(candidate, documents) {
  const issues = [];
  for (const file of candidateDocuments) {
    const text = documents[file];
    if (typeof text !== "string") {
      issues.push(file + ": required candidate page is missing.");
      continue;
    }
    if (!hasVersionAndBuild(text, candidate)) {
      issues.push(file + ": current candidate must identify version " + candidate.version + " build " + candidate.build + ".");
    }
    if (!text.includes(candidate.sourceCommit)) {
      issues.push(file + ": current candidate source commit " + candidate.sourceCommit + " is missing.");
    }
    if (!text.includes(candidate.easBuildId)) {
      issues.push(file + ": current candidate EAS build ID " + candidate.easBuildId + " is missing.");
    }
  }

  const ownerGuide = documents["docs/mobile/TESTFLIGHT_OWNER_STEPS.md"] ?? "";
  if (!ownerGuide.includes("Suggested “What to Test” notes") || !ownerGuide.includes("Please check topic arrows")) {
    issues.push("docs/mobile/TESTFLIGHT_OWNER_STEPS.md: candidate-specific What to Test steps are missing.");
  }

  const feedbackLog = documents["docs/mobile/FEEDBACK_LOG.md"] ?? "";
  if (!feedbackLog.includes("Read-only status refresh") || !feedbackLog.includes("no crash reports")) {
    issues.push("docs/mobile/FEEDBACK_LOG.md: latest read-only feedback snapshot is missing.");
  }
  return issues;
}

async function main() {
  const tracker = await readFile(path.join(root, trackerPath), "utf8");
  const candidate = findLatestIosCandidate(tracker);
  const documents = Object.fromEntries(await Promise.all(candidateDocuments.map(async (file) => [
    file,
    await readFile(path.join(root, file), "utf8").catch(() => undefined),
  ])));
  const issues = candidateDocumentIssues(candidate, documents);
  if (issues.length) {
    throw new Error("TestFlight candidate documentation is out of sync:\n- " + issues.join("\n- "));
  }

  console.log("Candidate documentation is aligned for iOS " + candidate.version + " (" + candidate.build + ").");
  console.log("EAS build " + candidate.easBuildId + " from commit " + candidate.sourceCommit + ".");
  console.log("This local check does not query Apple or confirm current TestFlight feedback; refresh those separately.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error("Candidate documentation check failed: " + (error instanceof Error ? error.message : "Unexpected error."));
    process.exitCode = 1;
  });
}
