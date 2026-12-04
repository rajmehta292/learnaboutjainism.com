# Learn About Jainism — Executive Engineering & Competitive Strategy Report

**Program completed:** Phase 0 audit and 15 sequential development cycles  
**Date:** December 3, 2026 (America/Los_Angeles)  
**Branch:** `codex/mobile-product-phase`  
**Detailed record:** [Architecture, benchmark, and cycle ledger](../.agent-cycles.md)

## Executive summary

The 15 cycles made the website and mobile code safer to change, bounded several unbounded data flows, and made the mobile reader experience more careful about privacy and content trust. The work did **not** ship a new mobile binary, submit an app for store review, deploy the current website source, or migrate a production database. The app-store and device-review steps remain separate release work.

The strongest product opportunity is a dependable Jain learning path with clear source and review status, optional personal reflection, and user-controlled continuity. The strongest product risk is content trust: the current audit finds no topic with a complete formal editorial review record, while legacy source and style queues need human attention. The strongest operational blocker is that production D1 migration history and ownership are not represented in this repository.

At the end of Cycle 15, the engineering checks pass: 37 mobile unit tests, 57 account/Functions tests, root and mobile lint/type checks, all-platform Expo export, the Next production build, static-site audit, content structure audit, dependency audit with zero reported vulnerabilities, and a Wrangler Pages Functions build. Those checks prove source-level and generated-artifact properties; they do not replace a real-device check or provider/store verification.

## Phase 0: system and product findings

### Architecture

- The website is a multilingual Next.js static site for English, Hindi, and Gujarati, with Cloudflare Pages Functions for account and editorial APIs and D1 for mutable data.
- The Expo SDK 58 mobile app shares the repository but has separate native screens, release profiles, and store pipelines. It stores reading state, reminders, and the journal locally. Its reader fetches public topic content over HTTPS and caches validated content in SQLite.
- Website account data and mobile local preferences are separate. Signing into the website does not sign a reader into the mobile app. The journal has no sync service, custom encryption, separate passcode, analytics SDK, or remote notification service in current source.
- Cycle 15 replaces the mobile runtime's direct imports of website catalog files with a generated mobile projection. Website JSON remains canonical; continuous integration and EAS check that the checked-in projection matches it.
- The website's static export currently generates 2,904 pages. The latest static audit checked 10,309 files / 465.66 MiB, 1,468 HTML pages, 1,401 topic pages and payloads, 76,497 internal links, 2,844 social-image references, and 1,430 static API JSON files. The structural audit passes. The sitemap contains only five URLs; that deserves a separate intentional indexing review.

### Main vulnerabilities and release risks

1. **Editorial evidence is incomplete.** The content audit sees 1,401 topic entries and zero complete formal review records. It also sees 4,873 legacy source records that do not meet the current URL + edition + locator citation contract. Lexical checks queue 890 topics for safety-sensitive human review and 1,399 text fields for possible style-pattern editing. These are review queues, not proof that an individual claim is false or unsafe. Do not manufacture reviewers or citations.
2. **Production database state is not safely migratable yet.** The checked live D1 databases lacked a `d1_migrations` ledger. Preview has the manually applied preferences table; Production does not. Migration 0004 is staged in source, but no production migration or deployment was done. Reconcile the live schema baseline before using the generic migration runner.
3. **Account lifecycle work remains.** User creation and session insertion are separate writes, so a session failure can leave an orphan user. Expired sessions have no repository-owned cleanup job or agreed schedule. Account dashboard cursors are deterministic for a stable dataset but are not database snapshots while rows change.
4. **Store status is not release readiness.** The last read-only status check reports iOS build 9 as Apple `VALID`, assigned to the internal Family group only; the external Family and Friends group is not assigned. Android build 6 is `FINISHED` in EAS but has not been uploaded to Google Play. Cycle 14 and Cycle 15 source changes have no matching native binary. The App Store listing still lacks required final screenshots/declarations and device review.
5. **Human and device evidence is still needed.** VoiceOver/TalkBack, large text, tablet layout, journal file export, backups, notifications, and Android merged permissions must be checked on supported devices. Hindi and Gujarati privacy wording needs fluent-reader review. Store forms and website privacy pages must match the exact binary being distributed.

## Competitive and category benchmark

This is a public-feature comparison from publisher product pages and store descriptions, not hands-on testing. A missing store description is marked “not stated,” not proof that a feature is absent.

| Product | Documented strength | Opportunity for Learn About Jainism |
| --- | --- | --- |
| [Jain eBooks](https://jainebooks.org/) | Broad books, audio, video, children’s material, multilingual support, offline access, bookmarks, notes, and device continuity | Focus on structured learning, beginner orientation, transparent source/review status, and a calm daily learning choice instead of competing on archive size |
| [Jain eLibrary](https://jainelibrary.org/) | Large library and discovery/search across books, articles, periodicals, media, and textual resources | Connect a short learning sequence to clearly identified sources and explain what has and has not been reviewed |
| [Jainism World](https://apps.apple.com/us/app/jainism-world/id6463695786) | Multilingual course/e-learning positioning | Pair guided reading with user-controlled reflection and clearer content provenance |
| [Jain Sadhana](https://play.google.com/store/apps/details?id=com.JainSadhana) | Wide devotional, biographical, educational, scripture, and community reference material | Complement reference breadth with short, navigable learning paths and optional personal study tools |
| [Sefaria](https://www.sefaria.org/mobile) | Linked texts/commentaries, search, downloads, bookmarks, reading continuity, and a daily learning calendar | Model source relationships and offline access carefully, while representing Jain textual traditions and differences accurately |
| [YouVersion](https://www.youversion.com/bible-app) | Plans, audio/offline reading, notes, bookmarks, and flexible multilingual paths | Borrow accessible, optional plans; avoid social or streak pressure unless readers ask for it |
| [SuttaCentral](https://suttacentral.net/offline) | Source-language and translation alignment, parallel passages, lookup, and offline reading | A future Jain text layer can connect translation, transliteration, edition, and locator after the source-review pipeline is ready |

The durable differentiator is not sheer page count. It is a trustworthy Jain learning graph: clear starting points, careful representation of different communities, source links with editions and locators, qualified human review, and personal tools that never pressure a reader to follow a particular practice.

## Cycle record: all 15 completed

| Cycle | Pillar / item | Outcome | Code checkpoint |
| ---: | --- | --- | --- |
| 1 | C / C01 | Account deletion now runs as one D1 batch and preserves the session on failure. | `32afa4c` |
| 2 | E / C04 | CI now runs account/mobile regression checks, lint, types, builds, and audits with read-only repository permissions. | `9ba598e` |
| 3 | C / C05 | Local reading-state writes are serialized, bounded, catalog-validated, and recover visibly after failures. | `f132aa3` |
| 4 | D / C06 | Mobile topic requests have timeouts, cancellation, response limits, runtime checks, offline fallback, and retry. | `cca57da` |
| 5 | A / C07 | Reader-facing topic content now separates introductory material from verified review/source context and withholds unverified legacy source notes. | `4500d17` |
| 6 | C / C03 | Account topic routes require exact canonical topic membership; stale catalog rows are filtered without deleting reader data. | `a1bf1e4` |
| 7 | B / C10 | Shared topic/path ID contracts now cover website, mobile, account/editor APIs, and sitemap; a legacy path mismatch is normalized. | `e224b3b` |
| 8 | C / C08 | Admin request bodies are read as bounded streams, reject oversized payloads early, and cancel on overflow. | `6d32771` |
| 9 | A / C09 | Readers can opt into a daily reflection card on Study, independent from reminders and without read tracking. | `684cb58` |
| 10 | C / C02 | Editorial task updates and history events commit atomically while retaining optimistic version checks. | `92407d8` |
| 11 | B / C16 | Locale types moved to a leaf module, removing a source-level dependency loop. | `ee1a9fc` |
| 12 | C / C11 | Google OIDC and Cloudflare Access certificate requests now have bounded timeouts and safe failure mapping. | `b5d24b8` |
| 13 | D / C12 | Account dashboards now return bounded first pages and account-scoped keyset pages with catalog-filtered totals. | `85e8ede` |
| 14 | E / C14 | Journal export streams SQLite rows into an awaited 25-entry batch file, adds load/save recovery, and explains local/export privacy. Android shared-storage permissions are blocked. | `afc666f` |
| 15 | B / C18 | The app consumes a generated local catalog; duplicate/invalid IDs and dangling path references fail generation, while CI/EAS block stale data. | `100b522` |

The ten-pass reviews for Cycles 9, 14, and 15 and their remaining proof are in [the quality review](mobile/QUALITY_REVIEW.md). Cycle 14 also had permission-report and release-snapshot commits `b9eec76` and `95e5c67`; its documentation checkpoint is `d9ed71d`.

## Measurable engineering improvements

- **Regression coverage:** mobile unit tests grew from 11 at baseline to 37; account/Functions tests grew from 14 to 57.
- **Bounded network paths:** required static article fetch is capped at 10 seconds, optional live content at 4 seconds, each response at 512,000 characters, and provider identity/certificate fetches at five seconds.
- **Bounded writes and result sets:** admin JSON is streamed under a 240,000-byte cap; account dashboards return 12 items per first/follow-up section page and 240-character note previews; mobile journal exports write at most 25 formatted entries per awaited file batch.
- **Data integrity:** account deletion, editorial task/history changes, and the read/write validation pathways have rollback or exact-membership regression coverage.
- **Build contracts:** the current generated mobile catalog is 50 domains, 1,401 topics, and six reading paths; both CI and EAS verify its freshness. Expo export bundles 1,277 iOS, 1,292 Android, and 982 web modules in the current source. The iOS/Android bundle-size output remains rounded at about 3.0/3.1 MB, so no startup or install-size improvement is claimed.
- **Audit health:** final `npm audit --audit-level=moderate` reports zero known vulnerabilities. Content, Next static build, static-site, Expo export, Wrangler, lint, and type gates pass. The content review queues and operational caveats remain visible rather than being hidden by green structural checks.

## Prioritized roadmap: Cycles 16–30

The next work should be release readiness first, then human content trust and account/data operations. These are recommendations, not work performed by this 15-cycle program.

| Cycle | Priority | Recommended work | Gate / dependency |
| ---: | --- | --- | --- |
| 16 | P0 | Finish a device-focused accessibility and layout pass across the owner's iPhone and 2018 iPad; check VoiceOver, Dynamic Type, rotation, journal privacy, offline reading, and reminder delivery. | Record model, OS version, exact build, and pass/fail notes; borrow an Android device or tester for Android-specific behavior. |
| 17 | P0 | Create a new EAS iOS and Android candidate from committed Cycles 14–15 source; inspect the Android merged permissions and exercise file export. | Owner reviews install and data behavior; no store claim until binary/source IDs match. |
| 18 | P0 | Complete internal iOS acceptance and, when ready, assign the chosen build to TestFlight Family and Friends and request beta review. | Account Holder/Admin/App Manager performs external-group actions; external review approval and device feedback are still required. |
| 19 | P0 | Upload the matching Android candidate to a Play internal test and then satisfy the account's currently shown closed-test requirements. | Verify current Play Console tester count/duration and Data safety answers; do not infer track status from an EAS build. |
| 20 | P0 | Match Apple/Google privacy, encryption, content-rights, age-rating, trader, screenshots, support links, and website disclosures to the tested binary; deploy the prepared privacy text through the normal website release. | Fluent Hindi/Gujarati review; generated privacy routes and live production pages must be checked after deployment. |
| 21 | P1 | Pilot formal human editorial reviews on a small, high-use topic set and establish reviewer, source edition, locator, tradition/scope, date, and correction records. | Human Jain subject-matter reviewers from more than one community; no automated approval or invented citations. |
| 22 | P1 | Migrate the 4,873 legacy source records into the structured source contract and prioritize the 890 safety-sensitive and 1,399 style-review queues. | Review workflows and reviewer time must be available; lexical flags remain triage only. |
| 23 | P1 | Reconcile Preview and Production D1 schemas and migration baselines; document snapshots/restore and an additive migration plan, then validate account preferences in Preview. | Resolve the missing `d1_migrations` ledgers before using the generic migration runner; do not touch Production until the baseline is understood. |
| 24 | P1 | Make user creation and session insertion atomic or safely idempotent. | Preserve OAuth, same-origin, cookie, and account-ownership invariants; add failure/concurrency tests. |
| 25 | P1 | Define expired-session cleanup ownership, cadence, and observability, then add an expiry-leading index and bounded cleanup if justified. | Requires an approved production D1 binding and scheduled-job policy; this is the blocker recorded for C13. |
| 26 | P1 | Define dashboard pagination under concurrent edits: stable snapshot token, versioned snapshot, or explicit “latest items” semantics. | Preserve per-account SQL bounds and avoid revealing cross-account state. |
| 27 | P1 | Build source-linked topic relationships for reviewed material, including tradition labels, edition/locator, and alternative readings. | Depends on Cycle 21 review metadata; do not form a graph from unverified legacy notes. |
| 28 | P2 | Turn beta feedback into privacy-safe categorized themes and regression cases, with a consent-aware retention/deletion rule. | Read actual feedback records with authorized access; do not put tester identities or journal content in Git. |
| 29 | P2 | Decide whether structured operational diagnostics are needed; if so, specify fields, retention, access, and redaction before adding telemetry. | Never capture journal text, practice labels, reminder preferences, OAuth tokens, or account secrets. |
| 30 | P2 | Measure deployed static transfer, mobile startup, cache use, and sitemap/indexing behavior; optimize only where measurements show a user-facing issue. | Compare current 465.66 MiB generated output and five-URL sitemap with actual Cloudflare transfer and intended editorial/indexing rules. |

## Current release decision

**Source quality gates are green; a public mobile release is not yet verified or ready.** The current source has not been rebuilt as a native binary after Cycle 14/15. iOS build 9 remains an internal TestFlight artifact; Android build 6 remains an EAS artifact without a Play upload. External TestFlight approval, real-device checks, Android track status, required store assets/declarations, human content review, and production privacy synchronization remain separate next steps. See the [mobile project center](mobile/README.md) and [release tracker](mobile/RELEASE_TRACKER.csv) for the latest verified state.
