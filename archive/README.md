# Project archive

This folder preserves historical material that is not part of the website or mobile app that is built today. Keeping it here makes the repository easier to navigate without deleting project history.

## Folders

- `early-planning/` — an early project transcript and design record. It is historical context, not current product or technical documentation.
- `legacy-content-tools/` — one-off content generators, scraping experiments, download helpers, and their debug output. They are not called by the app or current build. Review their code and current source rights before reusing anything.
- `legacy-prisma-prototype/` — an early Prisma and SQLite experiment. The current site uses static content and Cloudflare D1 functions; the mobile app stores reading progress locally with Expo SQLite. The archived Prisma code and database files are not connected to either app.
- `unindexed-topic-drafts/` — 88 old topic drafts whose IDs are not in the current 50-domain ontology. Current site and mobile routes are generated from that ontology, so these drafts were not part of the published catalogue. They are kept here for reference and are not active editorial records.

For current architecture and setup, read the repository [README](../README.md) and [beginner project map](../docs/START_HERE.md). For current source material, see [the research guide](../research/README.md).
