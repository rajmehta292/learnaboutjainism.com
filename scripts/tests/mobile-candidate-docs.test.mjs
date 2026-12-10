import assert from "node:assert/strict";
import test from "node:test";
import {
  candidateDocumentIssues,
  findLatestIosCandidate,
  parseCsvRecords,
} from "../mobile-candidate-docs.mjs";

const buildId = "18c1b137-a764-4db4-a90e-b632ca1f4056";
const sourceCommit = "82c4780ec54068e7b3e1236d5c73f18ef28358b8";

test("CSV parser preserves quoted commas, escaped quotes, and embedded newlines", () => {
  assert.deepEqual(parseCsvRecords('name,note\napp,"one, two and ""three""\nline"\r\n'), [
    ["name", "note"],
    ["app", 'one, two and "three"\nline'],
  ]);
});

test("CSV parser rejects malformed quoting and rows with missing fields", () => {
  assert.throws(() => parseCsvRecords('name,note\napp,"unfinished'), /unterminated/);
  assert.throws(() => parseCsvRecords('name,note\napp,"closed"suffix'), /after a closing quote/);
  assert.throws(() => findLatestIosCandidate("date,platform,version,build_or_change,status,evidence,next_action\n2026-01-01,iOS,1.0,1,valid,evidence"), /expected 7/);
});

test("release tracker must include unique candidate columns", () => {
  assert.throws(() => findLatestIosCandidate("date,platform,date,version,build_or_change,evidence\n"), /duplicate column: date/);
  assert.throws(() => findLatestIosCandidate("date,platform,version,build_or_change,status,next_action\n"), /missing required column: evidence/);
});

test("latest numeric iOS record wins while source-only and Android rows are ignored", () => {
  const tracker = [
    "date,platform,version,build_or_change,status,evidence,next_action",
    '2026-12-03,iOS,1.0.0,10,old,"EAS build aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa from commit aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",old',
    `2026-12-04,iOS,1.0.0,11,valid,"EAS build ${buildId} from commit ${sourceCommit}",install`,
    "2026-12-05,Android,1.0.0,12,android,evidence,action",
    "2026-12-06,iOS,1.0.0,current working branch,source-only,evidence,action",
  ].join("\n");
  assert.deepEqual(findLatestIosCandidate(tracker), {
    date: "2026-12-04",
    version: "1.0.0",
    build: "11",
    status: "valid",
    nextAction: "install",
    easBuildId: buildId,
    sourceCommit,
  });
});

test("latest iOS candidate requires full EAS and source identity", () => {
  assert.throws(() => findLatestIosCandidate([
    "date,platform,version,build_or_change,status,evidence,next_action",
    "2026-12-04,iOS,1.0.0,11,valid,missing identifiers,install",
  ].join("\n")), /EAS build ID and full source commit/);
});

test("candidate docs report missing identity and stale version/build by filename", () => {
  const pages = [
    "docs/mobile/APPLE_RELEASE_AUDIT.md",
    "docs/mobile/TESTFLIGHT_OWNER_STEPS.md",
    "docs/mobile/UI16_DEVICE_CHECKLIST.md",
    "docs/mobile/FEEDBACK_LOG.md",
    "docs/mobile/README.md",
    "apps/mobile/README.md",
  ];
  const candidate = {
    version: "1.0.0",
    build: "11",
    sourceCommit,
    easBuildId: buildId,
  };
  const documents = Object.fromEntries(pages.map((page) => [page, `1.0.0 (11) ${sourceCommit} ${buildId}`]));
  documents["docs/mobile/TESTFLIGHT_OWNER_STEPS.md"] += " Suggested “What to Test” notes Please check topic arrows";
  documents["docs/mobile/FEEDBACK_LOG.md"] += " Read-only status refresh no crash reports";
  assert.deepEqual(candidateDocumentIssues(candidate, documents), []);

  documents["docs/mobile/UI16_DEVICE_CHECKLIST.md"] = "1.0.0 (10)";
  const issues = candidateDocumentIssues(candidate, documents);
  assert.ok(issues.some((issue) => issue.includes("UI16_DEVICE_CHECKLIST.md") && issue.includes("version 1.0.0 build 11")));
  assert.ok(issues.some((issue) => issue.includes("source commit")));
  assert.ok(issues.some((issue) => issue.includes("EAS build ID")));
});
