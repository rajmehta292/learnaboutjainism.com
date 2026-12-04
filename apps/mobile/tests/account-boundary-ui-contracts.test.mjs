import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const mobileRoot = path.resolve(import.meta.dirname, "..");
const sourceRoot = path.join(mobileRoot, "src");
const about = await readFile(path.join(sourceRoot, "app/(tabs)/about.tsx"), "utf8");
const saved = await readFile(path.join(sourceRoot, "app/(tabs)/saved.tsx"), "utf8");
const readingState = await readFile(path.join(sourceRoot, "lib/reading-state.tsx"), "utf8");
const journalStore = await readFile(path.join(sourceRoot, "lib/journal-store.ts"), "utf8");

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(entryPath);
    return entry.isFile() && /\.(?:ts|tsx|mjs)$/.test(entry.name) ? [entryPath] : [];
  }));
  return nested.flat();
}

test("My study states that its list does not use or sync with the website account", () => {
  assert.match(saved, /kept in this app on this device/);
  assert.match(saved, /does not sign in to or sync with a website account/);
  assert.match(saved, /device backups are controlled by your phone settings/);
});

test("About names the local data classes and distinguishes sharing from device backup", () => {
  assert.match(about, /Your app data and website account are separate/);
  assert.match(about, /Saved topics, reading progress, the article cache, journal entries, reflection choices, and reminders/);
  assert.match(about, /Using the same email for your phone and the website does not connect them/);
  assert.match(about, /Device backups are controlled by your phone settings/);
  assert.match(about, /Journal export creates a temporary file for the share menu/);
});

test("the mobile source has no website account route or account API call", async () => {
  const files = await sourceFiles(sourceRoot);
  const combinedSource = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");
  assert.doesNotMatch(combinedSource, /\/api\/account(?:[/?"'`])/i);
  assert.doesNotMatch(combinedSource, /\bsignInWith[A-Z]\w*/);
  const appRoutes = await sourceFiles(path.join(sourceRoot, "app"));
  assert.equal(appRoutes.some((file) => /(?:^|[\\/])(?:account|sign-in)\.tsx$/i.test(file)), false);
});

test("the reading list and journal are stored by local SQLite adapters", () => {
  assert.match(readingState, /from "expo-sqlite\/kv-store"/);
  assert.match(readingState, /learn-about-jainism:reading-state:v1/);
  assert.match(journalStore, /import \* as SQLite from "expo-sqlite"/);
  assert.match(journalStore, /learn-about-jainism-journal\.db/);
});
