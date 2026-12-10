import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet } from "../sitemap.xml.js";

test("dynamic sitemap includes only published topic IDs in the canonical catalog", async () => {
  const context = {
    env: {
      LIBRARY_DB: {
        prepare() {
          return {
            all: async () => ({ results: [
              { topic_id: "D01.T001" },
              { topic_id: "D99.T999" },
              { topic_id: "D01.T001\n" },
            ] }),
          };
        },
      },
    },
    next: async () => new Response(
      "<?xml version=\"1.0\"?><urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"></urlset>",
      { headers: { "content-type": "application/xml" } },
    ),
  };

  const response = await onRequestGet(context);
  const sitemap = await response.text();
  assert.equal(response.status, 200);
  assert.equal(sitemap.includes("/en/ontology/D01.T001"), true);
  assert.equal(sitemap.includes("D99.T999"), false);
});
