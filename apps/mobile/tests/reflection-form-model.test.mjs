import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { adjustClockTime, formatClockTime, toggleSelection } from "../src/lib/reflection-form-model.mjs";

test("clock adjustments wrap across midnight in either direction", () => {
  assert.deepEqual(adjustClockTime(0, 0, -15), { hour: 23, minute: 45 });
  assert.deepEqual(adjustClockTime(23, 45, 15), { hour: 0, minute: 0 });
  assert.deepEqual(adjustClockTime(0, 5, -15), { hour: 23, minute: 50 });
  assert.deepEqual(adjustClockTime(23, 55, 15), { hour: 0, minute: 10 });
});

test("clock adjustments preserve minute arithmetic for ordinary and multi-day changes", () => {
  assert.deepEqual(adjustClockTime(10, 50, 15), { hour: 11, minute: 5 });
  assert.deepEqual(adjustClockTime(12, 0, -15), { hour: 11, minute: 45 });
  assert.deepEqual(adjustClockTime(7, 30, 1440), { hour: 7, minute: 30 });
  assert.deepEqual(adjustClockTime(7, 30, Number.MAX_SAFE_INTEGER), { hour: 8, minute: 1 });
});

test("clock display uses 12-hour time with a leading zero for minutes", () => {
  assert.equal(formatClockTime(0, 0), "12:00 AM");
  assert.equal(formatClockTime(0, 5), "12:05 AM");
  assert.equal(formatClockTime(12, 0), "12:00 PM");
  assert.equal(formatClockTime(23, 45), "11:45 PM");
});

test("invalid clock values and non-integer adjustments fail clearly", () => {
  assert.throws(() => adjustClockTime(24, 0, 15), RangeError);
  assert.throws(() => adjustClockTime(10, 60, 15), RangeError);
  assert.throws(() => adjustClockTime(10, 30, 1.5), RangeError);
  assert.throws(() => formatClockTime(-1, 0), RangeError);
});

test("selection toggles are immutable and remove all copies of the chosen value", () => {
  const selected = ["ahimsa", "compassion"];
  assert.deepEqual(toggleSelection(selected, "anekantavada"), ["ahimsa", "compassion", "anekantavada"]);
  assert.deepEqual(toggleSelection(selected, "ahimsa"), ["compassion"]);
  assert.deepEqual(toggleSelection(["ahimsa", "ahimsa"], "ahimsa"), []);
  assert.deepEqual(selected, ["ahimsa", "compassion"]);
});

test("Reflect delegates clock and selection rules to the pure model", async () => {
  const source = await readFile(fileURLToPath(new URL("../src/app/(tabs)/reflect.tsx", import.meta.url)), "utf8");
  assert.match(source, /import \{ adjustClockTime, formatClockTime, toggleSelection \} from "\.\.\/\.\.\/lib\/reflection-form-model\.mjs"/);
  assert.match(source, /formatClockTime\(draft\.hour, draft\.minute\)/);
  assert.match(source, /adjustClockTime\(draft\.hour, draft\.minute, deltaMinutes\)/);
  assert.match(source, /toggleSelection\(value\.themes, theme\.id\)/);
  assert.match(source, /toggleSelection\(value\.weekdays, day\.id\)\.sort\(\(a, b\) => a - b\)/);
});
