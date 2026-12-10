export const AUTH_PROVIDER_TIMEOUT_MS = 5_000;

export function fetchAuthProvider(input, init = {}, timeoutMs = AUTH_PROVIDER_TIMEOUT_MS) {
  return fetch(input, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}
