import assert from "node:assert/strict";
import test from "node:test";
import {
  DARK_PALETTE,
  LIGHT_PALETTE,
  contrastRatio,
  paletteForScheme,
} from "../src/lib/color-palette.mjs";

const backgrounds = ["canvas", "surface", "surfaceMuted"];
const textRoles = ["textPrimary", "textSecondary", "accent", "accentWarm", "destructive", "statusDraft"];

test("light and dark palettes keep matching semantic roles", () => {
  assert.deepEqual(Object.keys(LIGHT_PALETTE), Object.keys(DARK_PALETTE));
  assert.equal(paletteForScheme("light"), LIGHT_PALETTE);
  assert.equal(paletteForScheme("dark"), DARK_PALETTE);
  assert.equal(paletteForScheme(null), LIGHT_PALETTE);
});

test("all reading and status text roles meet 4.5:1 on every app surface", () => {
  for (const [scheme, palette] of [["light", LIGHT_PALETTE], ["dark", DARK_PALETTE]]) {
    for (const textRole of textRoles) {
      for (const backgroundRole of backgrounds) {
        assert.ok(
          contrastRatio(palette[textRole], palette[backgroundRole]) >= 4.5,
          `${scheme} ${textRole} on ${backgroundRole} must meet 4.5:1`,
        );
      }
    }
  }
});

test("destructive recovery messages remain readable on their dedicated surface", () => {
  for (const [scheme, palette] of [["light", LIGHT_PALETTE], ["dark", DARK_PALETTE]]) {
    assert.ok(
      contrastRatio(palette.destructive, palette.surfaceDanger) >= 4.5,
      `${scheme} destructive text on its error surface must meet 4.5:1`,
    );
  }
});

test("accent labels and component outlines meet non-text contrast targets", () => {
  for (const [scheme, palette] of [["light", LIGHT_PALETTE], ["dark", DARK_PALETTE]]) {
    assert.ok(contrastRatio(palette.accentText, palette.accent) >= 4.5, `${scheme} accent label must meet 4.5:1`);
    for (const backgroundRole of backgrounds) {
      assert.ok(
        contrastRatio(palette.outline, palette[backgroundRole]) >= 3,
        `${scheme} outline on ${backgroundRole} must meet 3:1`,
      );
    }
  }
});

test("contrast helper rejects malformed colors instead of returning a misleading ratio", () => {
  assert.throws(() => contrastRatio("#fff", "#000000"), /six-digit hex/);
  assert.throws(() => contrastRatio("red", "#000000"), /six-digit hex/);
});
