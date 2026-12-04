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
