import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../../../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const config = JSON.parse(await read("apps/mobile/app.json")).expo;
const reminders = await read("apps/mobile/src/lib/reflection-reminders.ts");
const journal = await read("apps/mobile/src/lib/journal-store.ts");

test("iOS encryption declarations agree and no sensitive access strings are configured", () => {
  assert.equal(config.ios.config.usesNonExemptEncryption, false);
  assert.equal(config.ios.infoPlist.ITSAppUsesNonExemptEncryption, false);
  assert.equal(config.ios.infoPlist.NSAppTransportSecurity.NSAllowsArbitraryLoads, false);
  assert.equal(config.ios.infoPlist.NSAppTransportSecurity.NSExceptionDomains.localhost.NSExceptionAllowsInsecureHTTPLoads, true);
  for (const key of Object.keys(config.ios.infoPlist)) {
    assert.doesNotMatch(key, /^NS(?:Camera|Microphone|Location|Contacts|PhotoLibrary)/);
  }
});

test("Android permissions stay limited and unused access is blocked", () => {
  assert.deepEqual(config.android.permissions, ["android.permission.INTERNET"]);
  const blocked = new Set(config.android.blockedPermissions);
  for (const permission of [
    "android.permission.SYSTEM_ALERT_WINDOW",
    "android.permission.READ_EXTERNAL_STORAGE",
    "android.permission.WRITE_EXTERNAL_STORAGE",
  ]) assert.ok(blocked.has(permission), `${permission} should be blocked`);
  assert.equal(config.android.permissions.includes("android.permission.SCHEDULE_EXACT_ALARM"), false);
  assert.equal(config.android.permissions.includes("android.permission.USE_EXACT_ALARM"), false);
});

test("notification configuration disables remote notifications and keeps reminder copy generic", () => {
  const plugin = config.plugins.find((item) => Array.isArray(item) && item[0] === "expo-notifications");
  assert.ok(plugin, "notification plugin is configured");
  assert.equal(plugin[1].enableRemoteNotifications, false);
  assert.match(reminders, /title:\s*"A moment to reflect"/);
  assert.match(reminders, /body:\s*"A quiet moment for a practice you chose is here when you are ready\."/);
  assert.doesNotMatch(reminders, /getExpoPushTokenAsync|getDevicePushTokenAsync/);
});

test("journal adapter stores entries in SQLite without a network client", () => {
  assert.match(journal, /expo-sqlite/);
  assert.match(journal, /learn-about-jainism-journal\.db/);
  assert.doesNotMatch(journal, /fetch\s*\(|XMLHttpRequest|WebSocket/);
});

test("privacy guidance identifies current candidate and limits source-only evidence", async () => {
  const privacy = await read("docs/mobile/JOURNAL_PRIVACY.md");
  const audit = await read("docs/mobile/PRIVACY_PERMISSION_AUDIT.md");
  assert.match(privacy, /build 11/i);
  assert.match(privacy, /Later source changes are not included/i);
  assert.match(audit, /merged manifest/i);
  assert.match(audit, /Apple App Privacy/i);
  assert.match(audit, /Google Play Data safety/i);
  assert.match(audit, /device backup/i);
  assert.match(audit, /Source tests cannot submit or validate those answers/i);
});
