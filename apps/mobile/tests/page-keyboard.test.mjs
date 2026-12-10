import assert from "node:assert/strict";
import test from "node:test";
import { pageKeyboardSettings } from "../src/components/page-keyboard.mjs";

test("keyboard-aware pages use iOS scroll insets and interactive dismissal", () => {
  assert.deepEqual(pageKeyboardSettings(true, "ios"), {
    automaticallyAdjustKeyboardInsets: true,
    keyboardDismissMode: "interactive",
  });
});

test("keyboard-aware Android pages keep resize behavior and can dismiss by dragging", () => {
  assert.deepEqual(pageKeyboardSettings(true, "android"), {
    automaticallyAdjustKeyboardInsets: false,
    keyboardDismissMode: "on-drag",
  });
});

test("ordinary pages and web remain unaffected by the Journal keyboard settings", () => {
  assert.deepEqual(pageKeyboardSettings(false, "ios"), {
    automaticallyAdjustKeyboardInsets: false,
    keyboardDismissMode: "none",
  });
  assert.deepEqual(pageKeyboardSettings(true, "web"), {
    automaticallyAdjustKeyboardInsets: false,
    keyboardDismissMode: "none",
  });
});
