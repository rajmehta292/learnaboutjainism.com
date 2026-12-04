import assert from "node:assert/strict";
import test from "node:test";
import { TOPIC_ROW_LAYOUT, topicRowAccessibilityLabel } from "../src/components/topic-row-layout.mjs";

test("topic row reserves a non-wrapping trailing icon target while text may wrap", () => {
  assert.equal(TOPIC_ROW_LAYOUT.row.flexDirection, "row");
  assert.equal(TOPIC_ROW_LAYOUT.row.flexWrap, "nowrap");
  assert.equal(TOPIC_ROW_LAYOUT.row.position, "relative");
  assert.ok(TOPIC_ROW_LAYOUT.row.paddingRight >= TOPIC_ROW_LAYOUT.accessory.width + TOPIC_ROW_LAYOUT.accessory.right);
  assert.equal(TOPIC_ROW_LAYOUT.copy.flexGrow, 1);
  assert.equal(TOPIC_ROW_LAYOUT.copy.flexShrink, 1);
  assert.equal(TOPIC_ROW_LAYOUT.copy.minWidth, 0);
  assert.equal(TOPIC_ROW_LAYOUT.leading.width, 32);
  assert.equal(TOPIC_ROW_LAYOUT.leading.minHeight, 44);
  assert.equal(TOPIC_ROW_LAYOUT.leading.flexShrink, 0);
  assert.equal(TOPIC_ROW_LAYOUT.accessory.width, 44);
  assert.equal(TOPIC_ROW_LAYOUT.accessory.position, "absolute");
  assert.equal(TOPIC_ROW_LAYOUT.accessory.right, 8);
  assert.equal(TOPIC_ROW_LAYOUT.accessory.top, 0);
  assert.equal(TOPIC_ROW_LAYOUT.accessory.bottom, 0);
  assert.equal(TOPIC_ROW_LAYOUT.accessory.flexShrink, 0);
});

test("topic row accessibility label includes the subject only when it is shown", () => {
  const topic = { title: "Ahimsa", domainTitle: "Ethics and five vows" };
  assert.equal(topicRowAccessibilityLabel(topic), "Ahimsa, Ethics and five vows");
  assert.equal(topicRowAccessibilityLabel(topic, false), "Ahimsa");
  assert.equal(topicRowAccessibilityLabel(topic, true, 3), "Step 03, Ahimsa, Ethics and five vows");
});
