import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const appConfigUrl = new URL("../app.json", import.meta.url);
const packageUrl = new URL("../package.json", import.meta.url);

test("system UI support is SDK-matched while dark appearance stays disabled until screen integration", async () => {
  const appConfig = JSON.parse(await readFile(appConfigUrl, "utf8"));
  const packageConfig = JSON.parse(await readFile(packageUrl, "utf8"));
  const expoVersion = packageConfig.dependencies.expo;
  const systemUiVersion = packageConfig.dependencies["expo-system-ui"];

  assert.match(expoVersion, /^~58\./);
  assert.match(systemUiVersion, /^~58\./);
  assert.equal(appConfig.expo.userInterfaceStyle, "light");
});
