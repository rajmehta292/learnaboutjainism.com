import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { compareExportBudget, measureExportDirectory } from "../scripts/measure-export-size.mjs";

async function withExportFixture(run) {
  const directory = await mkdtemp(join(os.tmpdir(), "laj-export-size-"));
  try {
    const files = [
      ["_expo/static/js/ios/entry-ios.hbc", "12345"],
      ["_expo/static/js/android/entry-android.hbc", "123456"],
      ["_expo/static/js/web/entry-web.js", "web-entry"],
      ["_expo/static/js/web/__common.js", "common"],
      ["assets/image.png", "asset-bytes"],
    ];
    for (const [path, contents] of files) {
      const target = join(directory, path);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, contents);
    }
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("export measurement totals platform entries and all web JavaScript separately", async () => {
  await withExportFixture(async (directory) => {
    const metrics = await measureExportDirectory(directory);
    assert.equal(metrics.fileCount, 5);
    assert.equal(metrics.iosHermesEntryBytes, 5);
    assert.equal(metrics.androidHermesEntryBytes, 6);
    assert.equal(metrics.webEntryJavaScriptBytes, 9);
    assert.equal(metrics.webJavaScriptBytes, 15);
    assert.equal(metrics.webJavaScriptFileCount, 2);
    assert.equal(metrics.totalExportBytes, 37);
    assert.equal(metrics.largestFiles[0].path, "assets/image.png");
  });
});

test("export measurement rejects missing and ambiguous platform entries", async () => {
  await withExportFixture(async (directory) => {
    await assert.rejects(measureExportDirectory(join(directory, "missing")), /Run npm run mobile:export first/);
  });
  await withExportFixture(async (directory) => {
    const second = join(directory, "_expo/static/js/ios/entry-extra.hbc");
    await writeFile(second, "extra");
    await assert.rejects(measureExportDirectory(directory), /Expected one iOS Hermes export bundle, found 2/);
  });
});

test("export budgets allow expected growth and identify a bundle over the review threshold", () => {
  const baseline = {
    reviewThresholdPercent: 10,
    baseline: { iosHermesEntryBytes: 100, androidHermesEntryBytes: 200, webJavaScriptBytes: 300, totalExportBytes: 400 },
  };
  assert.equal(compareExportBudget({ iosHermesEntryBytes: 110, androidHermesEntryBytes: 220, webJavaScriptBytes: 330, totalExportBytes: 440 }, baseline).passed, true);
  const overBudget = compareExportBudget({ iosHermesEntryBytes: 111, androidHermesEntryBytes: 200, webJavaScriptBytes: 300, totalExportBytes: 400 }, baseline);
  assert.equal(overBudget.passed, false);
  assert.deepEqual(overBudget.results.filter(({ passed }) => !passed).map(({ key }) => key), ["iosHermesEntryBytes"]);
});

test("export budget rejects incomplete measurements and invalid baseline values", () => {
  const baseline = { reviewThresholdPercent: 10, baseline: { iosHermesEntryBytes: 100 } };
  assert.throws(() => compareExportBudget({}, baseline), /invalid for iosHermesEntryBytes/);
  assert.throws(() => compareExportBudget({ iosHermesEntryBytes: 100 }, { ...baseline, reviewThresholdPercent: -1 }), /invalid reviewThresholdPercent/);
});
