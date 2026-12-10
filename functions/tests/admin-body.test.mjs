import assert from "node:assert/strict";
import test from "node:test";
import { onRequestPut as adminTaskPut } from "../api/admin/task/[topic_id].js";
import { readBody } from "../_shared/admin.js";

const ORIGIN = "https://learnaboutjainism.test";
const MAX_BODY_BYTES = 240_000;
const TOO_LARGE = "This page is larger than the editor can save.";

function requestWithStream(stream, headers = {}) {
  return new Request(`${ORIGIN}/api/admin/draft/D01.T001`, {
    method: "PUT",
    headers,
    body: stream,
    duplex: "half",
  });
}

function largeStream({ chunkBytes = 32_000, size = MAX_BODY_BYTES + 128_000 } = {}) {
  let sentBytes = 0;
  let cancelled = false;
  const body = new ReadableStream({
    pull(controller) {
      if (sentBytes >= size) {
        controller.close();
        return;
      }
      const chunkBytesNow = Math.min(chunkBytes, size - sentBytes);
      controller.enqueue(new Uint8Array(chunkBytesNow).fill(0x61));
      sentBytes += chunkBytesNow;
    },
    cancel() {
      cancelled = true;
    },
  });
  return { body, get sentBytes() { return sentBytes; }, get cancelled() { return cancelled; } };
}

test("a declared oversized admin body is rejected before its stream is read", async () => {
  let readerRequested = false;
  const request = {
    headers: new Headers({ "content-length": String(MAX_BODY_BYTES + 1) }),
    body: { getReader() { readerRequested = true; throw new Error("The body should not be read."); } },
  };

  assert.deepEqual(await readBody(request), { error: TOO_LARGE });
  assert.equal(readerRequested, false);
});

test("an unsigned editor request is rejected before its body is opened", async () => {
  let readerRequested = false;
  const response = await adminTaskPut({
    params: { topic_id: "D01.T001" },
    request: {
      method: "PUT",
      url: `${ORIGIN}/api/admin/task/D01.T001`,
      headers: new Headers({ origin: ORIGIN }),
      body: { getReader() { readerRequested = true; throw new Error("The body should not be read."); } },
    },
    env: {},
  });

  assert.equal(response.status, 401);
  assert.equal(readerRequested, false);
});

test("an admin JSON request exactly at the byte limit remains valid", async () => {
  const bodyText = `{"x":"${"a".repeat(MAX_BODY_BYTES - 8)}"}`;
  assert.equal(new TextEncoder().encode(bodyText).byteLength, MAX_BODY_BYTES);
  const request = new Request(`${ORIGIN}/api/admin/draft/D01.T001`, {
    method: "PUT",
    headers: { "content-length": String(MAX_BODY_BYTES) },
    body: bodyText,
  });

  const parsed = await readBody(request);
  assert.equal(parsed.value.x.length, MAX_BODY_BYTES - 8);
});

for (const [label, headers] of [
  ["missing Content-Length", {}],
  ["underreported Content-Length", { "content-length": "1" }],
]) {
  test(`an oversized admin body is stopped while streaming with ${label}`, async () => {
    const stream = largeStream();
    const parsed = await readBody(requestWithStream(stream.body, headers));

    assert.deepEqual(parsed, { error: TOO_LARGE });
    assert.equal(stream.cancelled, true);
    assert.ok(stream.sentBytes <= MAX_BODY_BYTES + 64_000, `only a bounded prefix should be read, got ${stream.sentBytes} bytes`);
  });
}

test("small streamed JSON is parsed and object-shape rules stay intact", async () => {
  const encoder = new TextEncoder();
  const encoded = encoder.encode(JSON.stringify({ content: { title: "A Jain topic" }, expectedVersion: 4 }));
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(encoded.subarray(0, 11));
      controller.enqueue(encoded.subarray(11));
      controller.close();
    },
  });

  const parsed = await readBody(requestWithStream(body));
  assert.deepEqual(parsed, { value: { content: { title: "A Jain topic" }, expectedVersion: 4 } });
  assert.deepEqual(await readBody(requestWithStream(new ReadableStream({ start(controller) { controller.enqueue(encoder.encode("[]")); controller.close(); } }))), {
    error: "The request body must be an object.",
  });
});
