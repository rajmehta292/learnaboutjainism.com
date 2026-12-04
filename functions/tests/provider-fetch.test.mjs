import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet as googleCallback } from "../api/auth/google/callback.js";
import { editorContext } from "../_shared/admin.js";
import { oauthCookie } from "../_shared/reader-auth.js";
import { fetchAuthProvider } from "../_shared/provider-fetch.js";

function accessToken() {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "RS256", kid: "test-key" });
  const claims = encode({
    iss: "https://team.cloudflareaccess.com",
    aud: ["editor-audience"],
    exp: Math.floor(Date.now() / 1000) + 60,
    email: "editor@example.test",
  });
  return `${header}.${claims}.AA`;
}

function googleCallbackRequest() {
  const flow = { state: "expected-state", nonce: "expected-nonce", verifier: "pkce-verifier", returnTo: "/en/account", createdAt: Date.now() };
  const headers = new Headers();
  oauthCookie(headers, flow);
  const cookie = headers.get("set-cookie").split(";", 1)[0];
  return new Request("https://learnaboutjainism.com/api/auth/google/callback?code=oauth-code&state=expected-state", { headers: { cookie } });
}

function googleIdToken() {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return `${encode({ alg: "RS256", kid: "test-google-key" })}.${encode({
    iss: "https://accounts.google.com",
    aud: "client-id",
    exp: now + 60,
    iat: now,
    nonce: "expected-nonce",
    sub: "google-reader-id",
    email: "reader@example.test",
    email_verified: true,
  })}.AA`;
}

function withFetch(replacement, callback) {
  const original = globalThis.fetch;
  globalThis.fetch = replacement;
  return Promise.resolve().then(callback).finally(() => { globalThis.fetch = original; });
}

test("provider fetch aborts a request that exceeds its timeout", async () => {
  let signal;
  await withFetch((_url, options) => new Promise((_, reject) => {
    signal = options.signal;
    if (signal.aborted) return reject(signal.reason);
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  }), async () => {
    await assert.rejects(fetchAuthProvider("https://provider.example.test/keys", {}, 20), { name: "TimeoutError" });
  });
  assert.equal(signal.aborted, true);
});

test("Access key-provider failures return a generic temporary-unavailable response", async () => {
  await withFetch(async () => { throw new Error("private upstream diagnostics"); }, async () => {
    const result = await editorContext({
      request: new Request("https://learnaboutjainism.com/api/admin/state", {
        headers: { "cf-access-jwt-assertion": accessToken() },
      }),
      env: {
        ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com",
        ACCESS_API_AUD: "editor-audience",
        LIBRARY_DB: {},
      },
    });

    assert.equal(result.response.status, 503);
    assert.deepEqual(await result.response.json(), {
      error: "Librarian sign-in is temporarily unavailable. Please try again shortly.",
    });
  });
});

test("Access HTTP and malformed-key responses use the same generic unavailable result", async () => {
  for (const upstreamResponse of [
    () => new Response("provider diagnostics", { status: 502 }),
    () => Response.json({ unexpected: [] }),
  ]) {
    await withFetch(async () => upstreamResponse(), async () => {
      const result = await editorContext({
        request: new Request("https://learnaboutjainism.com/api/admin/state", {
          headers: { "cf-access-jwt-assertion": accessToken() },
        }),
        env: {
          ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com",
          ACCESS_API_AUD: "editor-audience",
          LIBRARY_DB: {},
        },
      });

      assert.equal(result.response.status, 503);
      assert.deepEqual(await result.response.json(), {
        error: "Librarian sign-in is temporarily unavailable. Please try again shortly.",
      });
    });
  }
});

test("an invalid Access token remains an authentication failure without a key fetch", async () => {
  let fetchCalled = false;
  await withFetch(async () => { fetchCalled = true; throw new Error("unexpected request"); }, async () => {
    const result = await editorContext({
      request: new Request("https://learnaboutjainism.com/api/admin/state", {
        headers: { "cf-access-jwt-assertion": "not-a-jwt" },
      }),
      env: {
        ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com",
        ACCESS_API_AUD: "editor-audience",
        LIBRARY_DB: {},
      },
    });

    assert.equal(result.response.status, 401);
    assert.equal(fetchCalled, false);
  });
});

test("Google provider failures redirect with a generic sign-in error", async () => {
  await withFetch(async (url, options) => {
    assert.equal(url, "https://oauth2.googleapis.com/token");
    assert.ok(options.signal instanceof AbortSignal);
    throw new Error("private upstream diagnostics");
  }, async () => {
    const response = await googleCallback({
      request: googleCallbackRequest(),
      env: {
        GOOGLE_CLIENT_ID: "client-id",
        GOOGLE_CLIENT_SECRET: "client-secret",
        GOOGLE_REDIRECT_URI: "https://learnaboutjainism.com/api/auth/google/callback",
      },
    });

    assert.equal(response.status, 303);
    const destination = new URL(response.headers.get("location"));
    assert.equal(destination.searchParams.get("error"), "google");
    assert.equal(destination.searchParams.get("return_to"), "/en/account");
    assert.doesNotMatch(destination.toString(), /private upstream diagnostics/);
    assert.match(response.headers.get("set-cookie"), /__Host-laj_oauth=;/);
  });
});

test("Google signing-key failures also use the generic sign-in error", async () => {
  const requested = [];
  await withFetch(async (url, options) => {
    requested.push(url);
    assert.ok(options.signal instanceof AbortSignal);
    if (url === "https://oauth2.googleapis.com/token") {
      return Response.json({ id_token: googleIdToken() });
    }
    throw new Error("private signing-key diagnostics");
  }, async () => {
    const response = await googleCallback({
      request: googleCallbackRequest(),
      env: {
        GOOGLE_CLIENT_ID: "client-id",
        GOOGLE_CLIENT_SECRET: "client-secret",
        GOOGLE_REDIRECT_URI: "https://learnaboutjainism.com/api/auth/google/callback",
      },
    });

    assert.equal(response.status, 303);
    assert.equal(new URL(response.headers.get("location")).searchParams.get("error"), "google");
    assert.deepEqual(requested, [
      "https://oauth2.googleapis.com/token",
      "https://www.googleapis.com/oauth2/v3/certs",
    ]);
  });
});
