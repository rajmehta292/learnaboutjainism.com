import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const appConfigUrl = new URL("../app.json", import.meta.url);
const appConfig = JSON.parse(await readFile(appConfigUrl, "utf8"));

test("Android blocks unused overlay and shared-storage permissions", () => {
  const blocked = new Set(appConfig.expo.android.blockedPermissions ?? []);
  const allowed = new Set(appConfig.expo.android.permissions ?? []);

  assert.ok(blocked.has("android.permission.SYSTEM_ALERT_WINDOW"));
  assert.ok(blocked.has("android.permission.READ_EXTERNAL_STORAGE"));
  assert.ok(blocked.has("android.permission.WRITE_EXTERNAL_STORAGE"));
  assert.equal(allowed.has("android.permission.SYSTEM_ALERT_WINDOW"), false);
  assert.equal(allowed.has("android.permission.READ_EXTERNAL_STORAGE"), false);
  assert.equal(allowed.has("android.permission.WRITE_EXTERNAL_STORAGE"), false);
  assert.equal(allowed.has("android.permission.SCHEDULE_EXACT_ALARM"), false);
  assert.equal(allowed.has("android.permission.USE_EXACT_ALARM"), false);
});
