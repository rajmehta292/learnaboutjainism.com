import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const appConfigUrl = new URL("../app.json", import.meta.url);
const packageUrl = new URL("../package.json", import.meta.url);

test("system appearance and Android system bars use SDK-matched native modules", async () => {
  const appConfig = JSON.parse(await readFile(appConfigUrl, "utf8"));
  const packageConfig = JSON.parse(await readFile(packageUrl, "utf8"));
  const expoVersion = packageConfig.dependencies.expo;
  const systemUiVersion = packageConfig.dependencies["expo-system-ui"];
  const navigationBarVersion = packageConfig.dependencies["expo-navigation-bar"];

  assert.match(expoVersion, /^~58\./);
  assert.match(systemUiVersion, /^~58\./);
  assert.match(navigationBarVersion, /^~58\./);
  assert.equal(appConfig.expo.userInterfaceStyle, "automatic");
  assert.ok(appConfig.expo.plugins.includes("expo-system-ui"));
  assert.ok(appConfig.expo.plugins.includes("expo-navigation-bar"));
});
