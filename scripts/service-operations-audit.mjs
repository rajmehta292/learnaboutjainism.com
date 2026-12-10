import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const registryPath = new URL("../config/service-operations.json", import.meta.url);
const registry = JSON.parse(readFileSync(fileURLToPath(registryPath), "utf8"));

function localDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
}

function ageInDays(dateString) {
  const observedAt = new Date(`${dateString}T00:00:00Z`);
  if (Number.isNaN(observedAt.getTime())) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.floor((Date.now() - observedAt.getTime()) / 86_400_000));
}

function formatNumber(value, unit) {
  const digits = unit === "USD" ? 2 : 0;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
}

function metricStatus(service) {
  const metrics = (service.measurements ?? []).filter((metric) =>
    Number.isFinite(metric.limit) && Number.isFinite(metric.remaining) && metric.limit > 0,
  );

  if (service.state === "exhausted") return "EXHAUSTED";
  if (service.state === "setup_pending") return "SETUP PENDING";
  if (service.state === "reauth_required") return "REAUTH REQUIRED";
  if (service.state === "credential_boundary") return "CREDENTIAL CONTROLS";
  if (metrics.length === 0) return "NOT METERED HERE";

  const lowestRemainingPercent = Math.min(...metrics.map((metric) => (metric.remaining / metric.limit) * 100));
  if (lowestRemainingPercent <= registry.thresholds.criticalPercentRemaining) return "CRITICAL";
  if (lowestRemainingPercent <= registry.thresholds.watchPercentRemaining) return "WATCH";
  return "OK";
}

function formatMetric(metric) {
  if (!Number.isFinite(metric.limit) || !Number.isFinite(metric.remaining)) {
    return `${metric.name}: not checked`;
  }

  const ratio = ((metric.remaining / metric.limit) * 100).toFixed(1);
  return `${metric.name}: ${formatNumber(metric.remaining, metric.unit)} of ${formatNumber(metric.limit, metric.unit)} ${metric.unit} remain (${ratio}%)`;
}

if (!Array.isArray(registry.services) || !Array.isArray(registry.credentialInventory)) {
  throw new Error("The service operations registry is missing required sections.");
}

const today = localDate();
console.log(`Service operations snapshot — ${registry.snapshotDate}`);
console.log(`Today — ${today} (America/Los_Angeles)`);
console.log(`Snapshots older than ${registry.staleAfterDays} days need a fresh provider check.`);
console.log("This command reads the checked-in snapshot only. It makes no network calls and never reads or prints secrets.\n");

for (const service of registry.services) {
  const status = metricStatus(service);
  const age = ageInDays(service.checkedAt);
  const stale = age > registry.staleAfterDays;
  const freshness = stale ? `; STALE (${age} days old)` : `; checked ${service.checkedAt}`;
  console.log(`${status} — ${service.name}${freshness}`);

  for (const metric of service.measurements ?? []) {
    console.log(`  ${formatMetric(metric)}`);
  }

  console.log(`  Next: ${service.nextAction}`);
}

console.log("\nCredential inventory:");
for (const credential of registry.credentialInventory) {
  console.log(`- ${credential.name}: ${credential.state}; ${credential.storedIn}`);
}

console.log("\nFor provider live status, use the billing links in docs/operations/SERVICE_MANAGEMENT.md.");
