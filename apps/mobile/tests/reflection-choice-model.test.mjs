import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { DARK_PALETTE, LIGHT_PALETTE, contrastRatio } from "../src/lib/color-palette.mjs";
import { nextReflectionChoiceId, reflectionChoicesForThemes } from "../src/lib/reflection-choice-model.mjs";

const prompts = [
  { id: "ahimsa-1", theme: "ahimsa" },
  { id: "care-1", theme: "compassion" },
  { id: "anekanta-1", theme: "anekantavada" },
];

test("clearing themes keeps all source-linked prompt choices available", () => {
  assert.deepEqual(reflectionChoicesForThemes(prompts, []), prompts);
});

test("a selected theme narrows the prompt choice pool without changing its order", () => {
  assert.deepEqual(reflectionChoicesForThemes(prompts, ["anekantavada", "ahimsa"]), [prompts[0], prompts[2]]);
});

test("unknown themes fall back to the full prompt pool instead of hiding content", () => {
  assert.deepEqual(reflectionChoicesForThemes(prompts, ["unknown"]), prompts);
});

test("next prompt selection cycles through available choices and handles empty pools", () => {
  assert.equal(nextReflectionChoiceId("ahimsa-1", prompts), "care-1");
  assert.equal(nextReflectionChoiceId("anekanta-1", prompts), "ahimsa-1");
  assert.equal(nextReflectionChoiceId("not-in-list", prompts), "ahimsa-1");
  assert.equal(nextReflectionChoiceId(null, []), null);
  assert.equal(nextReflectionChoiceId("care-1", [prompts[1]]), "care-1");
});

test("selected theme text clears the normal-text contrast threshold in light and dark palettes", () => {
  assert.ok(contrastRatio(LIGHT_PALETTE.accent, LIGHT_PALETTE.accentText) >= 4.5);
  assert.ok(contrastRatio(DARK_PALETTE.accent, DARK_PALETTE.accentText) >= 4.5);
});

test("Reflect uses the selected foreground for both theme title and description", async () => {
  const source = await readFile(fileURLToPath(new URL("../src/app/(tabs)/reflect.tsx", import.meta.url)), "utf8");
  assert.match(source, /themeDescription, selected && styles\.choiceTextSelected/);
  assert.match(source, /choiceTextSelected:\s*\{\s*color:\s*palette\.accentText\s*\}/);
  assert.match(source, /Show another reflection prompt/);
  assert.match(source, /Choose the practice and guidance that fit your tradition/);
});
