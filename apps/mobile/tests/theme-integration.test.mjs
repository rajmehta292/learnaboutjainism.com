import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const appRoot = fileURLToPath(new URL("../src/app/", import.meta.url));
const componentRoot = fileURLToPath(new URL("../src/components/", import.meta.url));
const appConfigUrl = new URL("../app.json", import.meta.url);

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.name.endsWith(".tsx") || entry.name.endsWith(".ts") ? [path] : [];
  }));
  return files.flat();
}

test("mobile screens and shared components use semantic runtime colors", async () => {
  const files = [...await sourceFiles(appRoot), ...await sourceFiles(componentRoot)];
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, /import\s+\{[^}]*\bcolors\b[^}]*\}\s+from\s+["'][^"']*lib\/theme["']/, `${file} imports legacy static colors`);
    assert.doesNotMatch(source, /#[0-9A-Fa-f]{6}\b/, `${file} contains a hard-coded UI color`);
  }
});

test("native appearance configuration and system bars follow the system theme", async () => {
  const appConfig = JSON.parse(await readFile(appConfigUrl, "utf8"));
  const rootLayout = await readFile(new URL("../src/app/_layout.tsx", import.meta.url), "utf8");

  assert.equal(appConfig.expo.userInterfaceStyle, "automatic");
  assert.ok(appConfig.expo.plugins.includes("expo-system-ui"));
  assert.ok(appConfig.expo.plugins.includes("expo-navigation-bar"));
  assert.match(rootLayout, /<StatusBar style="auto"\s*\/>/);
  assert.match(rootLayout, /<NavigationBar style="auto"\s*\/>/);
  assert.match(rootLayout, /setBackgroundColorAsync\(palette\.canvas\)/);
});
