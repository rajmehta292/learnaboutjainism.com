# Mobile performance notes

This page records repeatable measurements for the mobile app. Local microbenchmarks help compare two implementations under the same workload; they are not a substitute for measuring on an iPhone or Android device.

## Library topic search

The Library contains 1,401 topics. Search folds accents and letter case, searches both the topic title and subject name, reports the total number of matches, and displays at most 80 rows at a time.

The Library now builds a normalized in-memory search index only after the reader enters a non-empty search. Later keystrokes reuse that index. This avoids normalizing all catalog text on each query while keeping the same matches and ordering. The generated catalog remains the source of truth; the index is temporary derived data and is not persisted or sent over the network.

### Local comparison

Measured on Windows x64 with Node.js v24.22.2, using the generated 1,401-topic catalog. Each timed run performed 1,800 searches (six fixed queries, each repeated 300 times); the reported time is the median of four runs. The runtime was warmed before timing. Both implementations returned the same 81,000 total matches per run.

| Search method | Median for 1,800 searches |
| --- | ---: |
| Normalize catalog text during each query | 793.65 ms |
| Reuse a precomputed normalized index | 100.67 ms |

That is an 87.3% reduction in this search-loop measurement. Index construction itself took 2.26 ms in the earlier one-off measurement. The index is created lazily on the first non-empty search so opening the Library without searching does not pay that cost.

### Reproduce

From `apps/mobile`, run:

```powershell
node scripts/benchmark-topic-search.mjs
```

The script prints the Node version, operating system, catalog size, workload, medians, and match count as JSON. Timings vary with hardware and background load. No timing threshold is used as a CI test because that would be noisy; correctness is checked separately by comparing indexed results with the direct implementation.

### What this measurement does not establish

- It does not measure typing latency, React rendering, memory pressure, app startup, or energy use.
- It does not prove the same improvement on a specific iPhone or Android device.
- The current screen still scans the pre-normalized index for each query; the speedup comes from removing repeated Unicode normalization, not from a more complex search engine.
- Device measurements and visual checks remain part of the owner checklist for a signed TestFlight build.

## Expo export size

The export-size check measures JavaScript produced by Expo after `npm run mobile:export`. It is repeatable and runs in the quality workflow. Reproduce locally with:

```powershell
npm run mobile:export
npm run mobile:export:measure
npm run mobile:export:size:check
```

The December 4, 2026 baseline was captured from source after the prompt/practice reminder separation, using Expo SDK 58.1.1, Node v24.22.2, Windows x64, and the generated 1,401-topic catalog.

| Measurement | Baseline bytes | CI review ceiling (+10%) | What it counts |
| --- | ---: | ---: | --- |
| iOS Hermes entry | 3,008,622 | 3,309,485 | One uncompressed `.hbc` JavaScript entry emitted for iOS. |
| Android Hermes entry | 3,118,966 | 3,430,863 | One uncompressed `.hbc` JavaScript entry emitted for Android. |
| Web JavaScript files combined | 1,758,429 | 1,934,272 | Every `.js` file under Expo's web JavaScript export directory. |
| Web entry JavaScript (informational) | 1,131,190 | — | The web entry file only; route chunks and common/runtime files are separate. |
| Combined Expo export | 11,032,957 | 12,136,253 | All 89 files in the export folder, including both native bundles, web output, HTML, and assets. |

CI fails when any of the three JavaScript measurements or the combined export grows by more than 10% from the checked-in baseline. The aggregate catches large generated assets too, but does not say which platform install changed. That ceiling is a review trigger, not an optimization target. If a dependency, feature, content update, or asset intentionally crosses it, inspect the output change and update the baseline in a reviewed change; CI never rewrites the baseline. The report also lists the largest files to make an unexpectedly large asset visible.

These byte counts are **not** the App Store IPA/AAB size, compressed download size, installed size, or the size of either platform's full signed app. The combined-export total contains two native platform bundles and may contain shared asset outputs; it must not be presented as one user's download. Web JavaScript is measured uncompressed and the aggregate does not infer which chunks a particular route will fetch. No timing threshold is used because shared CI timing is noisy.

## Topic fetching and offline copies

Opening a topic checks two independent sources: the static topic record is required, and a published-content override is optional. Both requests start together. The static request keeps its 10-second timeout; the optional override keeps its 4-second timeout. If the static request fails, the in-flight optional request is aborted. If the optional source fails or returns unusable data, the validated static article remains the result. Both response bodies keep the shared 512,000-character limit, and the final validated article is saved to the existing per-topic device cache.

The previous implementation waited for the static response before starting the optional request. On a cold visit, that made the two timeout windows sequential (up to 14 seconds in the worst case); concurrent requests cap the combined wait at the slower request's limit (up to 10 seconds). This is a source-level bound, not a measured phone latency improvement. The page still needs a signed-build device measurement.

Cached topic articles have no age-based expiry and no LRU/count limit. Opening a topic revalidates it online while leaving the saved copy available if refresh fails. We deliberately do not delete an offline article just because it is old, and current cache records do not carry a source/review timestamp that could be shown accurately. The cache is bounded per response but not in total entries; measure actual device storage before choosing a retention limit. A local cache save failure does not prevent reading the article already received.

### App startup remains unmeasured

An Expo export cannot show how quickly a specific iPhone or Android phone opens the app. This checkout has no connected phone or Mac/Xcode Instruments session, and there is no signed build containing the later source cycles. Do not call bundle bytes a startup measurement. Record native startup only after a device run with the exact build, phone model, OS version, power state, and repeated cold launches; until then startup latency and memory pressure remain unknown.
