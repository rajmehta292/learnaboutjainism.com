import assert from "node:assert/strict";
import test from "node:test";
import { PAGE_CONTENT_FRAME } from "../src/components/page-layout.mjs";

test("shared page content fills phone gutters and centers within a readable maximum on wide windows", () => {
  assert.equal(PAGE_CONTENT_FRAME.width, "100%");
  assert.equal(PAGE_CONTENT_FRAME.maxWidth, 760);
  assert.equal(PAGE_CONTENT_FRAME.alignSelf, "center");
  assert.ok(PAGE_CONTENT_FRAME.maxWidth < 1024);
});
