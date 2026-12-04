import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const appConfigUrl = new URL("../app.json", import.meta.url);
const appConfig = JSON.parse(await readFile(appConfigUrl, "utf8"));

test("journal file export blocks Android shared-storage permissions", () => {
  const blocked = new Set(appConfig.expo.android.blockedPermissions ?? []);
  const allowed = new Set(appConfig.expo.android.permissions ?? []);

  assert.ok(blocked.has("android.permission.READ_EXTERNAL_STORAGE"));
  assert.ok(blocked.has("android.permission.WRITE_EXTERNAL_STORAGE"));
  assert.equal(allowed.has("android.permission.READ_EXTERNAL_STORAGE"), false);
  assert.equal(allowed.has("android.permission.WRITE_EXTERNAL_STORAGE"), false);
});
