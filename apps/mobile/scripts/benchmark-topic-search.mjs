import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { createTopicSearchIndex, searchTopicCatalog, searchTopicIndex } from "../src/components/topic-search.mjs";

const catalog = JSON.parse(readFileSync(new URL("../src/data/generated/catalog.json", import.meta.url), "utf8"));
const topics = catalog.domains.flatMap((domain) => domain.topics.map((topic) => ({
  id: topic.topic_id,
  title: topic.title,
  domainTitle: domain.domain,
})));
const queries = ["ahimsa", "karma", "sutra", "jain", "vow", "story"];
const loopsPerQuery = 300;
const timedRuns = 4;
const index = createTopicSearchIndex(topics);

function measureSearch(search) {
  const durations = [];
  let matchSum = 0;
  for (let run = 0; run < timedRuns; run += 1) {
    const started = performance.now();
    for (let loop = 0; loop < loopsPerQuery; loop += 1) {
      for (const query of queries) matchSum += search(query).matchCount;
    }
    durations.push(performance.now() - started);
  }
  durations.sort((first, second) => first - second);
  return {
    medianMs: Number(((durations[1] + durations[2]) / 2).toFixed(2)),
    matchSum,
  };
}

// Warm up the JavaScript runtime before collecting the same workload for each strategy.
for (const query of queries) {
  searchTopicCatalog(topics, query);
  searchTopicIndex(index, query);
}

const direct = measureSearch((query) => searchTopicCatalog(topics, query));
const indexed = measureSearch((query) => searchTopicIndex(index, query));
if (direct.matchSum !== indexed.matchSum) {
  throw new Error("The direct and indexed search strategies returned different match counts.");
}

const improvementPercent = direct.medianMs > 0
  ? 100 * (1 - indexed.medianMs / direct.medianMs)
  : 0;
console.log(JSON.stringify({
  runtime: process.version,
  platform: `${process.platform}-${process.arch}`,
  topicCount: topics.length,
  queries,
  searchesPerRun: queries.length * loopsPerQuery,
  runs: timedRuns,
  directMedianMs: direct.medianMs,
  indexedMedianMs: indexed.medianMs,
  improvementPercent: Number(improvementPercent.toFixed(1)),
  matchSumPerRun: direct.matchSum / timedRuns,
}));
