# Learn About Jainism

A learning library for exploring Jain ideas, texts, communities, and practices. English remains the article language; Gujarati and Hindi reading views cover the main learning pages and clearly identify untranslated articles.

New to the project? Start with [the beginner-friendly project map](docs/START_HERE.md), then use [the mobile app guide](apps/mobile/README.md) for iOS and Android.

## Editorial status

The catalogue is broader than its reviewed content. At the current baseline, it contains 50 subject areas and 1,401 indexed topics. Existing topic summaries and other JSON datasets are drafts; the site marks them as such. No topic currently meets the project's complete review-record standard. See [the editorial playbook](docs/CONTENT_EDITORIAL_PLAYBOOK.md) for the workflow and [the current audit](docs/CURRENT_DESIGN_AND_VOICE_AUDIT.md) for known gaps.

## Run locally

Use Node.js 22 (minimum supported by Next.js: 20.9) and npm:

```sh
npm ci
npm run dev
```

Open <http://localhost:3000/en>, <http://localhost:3000/hi>, or <http://localhost:3000/gu>. The home page, reading paths, catalogue controls, editorial method, and practice overview have draft Gujarati and Hindi translations. The 1,401 indexed topic articles remain in English; the language selector explains this and offers the English article. Gujarati and Hindi pages are marked `noindex` until fluent readers review the translations. The production root `/` redirects to `/en` through Cloudflare Pages configuration.

## Project commands

```sh
npm run dev                 # local development server
npm run lint                # ESLint
npm run content:audit       # ontology coverage, citation fields, and review queue
npm run content:audit -- --csv docs/content-review-queue.csv
npm run content:audit -- --csv docs/content-review-queue.csv --datasets-csv docs/dataset-review-queue.csv
npm run content:voice-audit # phrase-pattern queue for human editing
npm run build               # production build
npm start                    # serve a production build
npm run mobile:start         # start the Expo development server for a phone app preview
npm run mobile:assets        # regenerate the app icon and splash PNGs from the SVG sources
npm run assets:store --workspace=mobile # generate Google Play store artwork
npm run mobile:build:ios     # guarded: use the manual Codemagic iOS workflow
npm run mobile:build:android # guarded: use the manual Codemagic Android workflow
npm run services:audit       # show the last checked account quota and credential snapshot
```

Uploading a finished iOS build to Apple is a separate step. See the [iOS upload guide](docs/MOBILE_STORE_RELEASE.md) before running the guarded uploader; the default command refers to an older build and must not be reused for a new upload.

See [build quota safety](docs/BUILD_QUOTA_SAFETY.md) for the monthly Codemagic, Expo, and GitHub limits and the safe release workflow.
See [service management](docs/operations/SERVICE_MANAGEMENT.md) for the account map, current usage snapshot, credential locations, and monthly review steps. Run `npm run services:audit` for a local summary that uses no provider credits and reads no secrets.

The automated audits check structure and flag potential review priorities. Voice-pattern matches point editors to generic contrasts, superlatives, and other phrases that may sound formulaic. They do not establish AI authorship, check facts, or replace qualified human review. Do not mark a page reviewed just to clear a check.

## Project map

- `src/app/[locale]` — localized routes, landing pages, topic catalogue, and practice section.
- `src/components` — navigation, catalogue search, editorial status notices, and reading components.
- `src/data/ontology.json` — the topic index.
- `src/data/topics` — topic draft records keyed by stable catalogue ID.
- `src/data/*.json` — supplemental catalogs and study datasets; review them using the process in the playbook.
- `src/app/api/topics/[topic_id]/route.ts` — public static article endpoint used by the mobile app.
- `apps/mobile` — the Expo application that builds for both iOS and Android from one codebase. Use a phone for a faithful preview; its browser preview is not a release target.
- `functions` — Cloudflare Pages Functions for web reader accounts, feedback, and editorial workflows.
- `functions/migrations` — SQL migrations for Cloudflare D1.
- `scripts` — current build, content-audit, and site-audit helpers; see [the scripts guide](scripts/README.md).
- `config/service-operations.json` — dated quota and credential-location snapshot; never put secret values here.
- `research` — source and rights reference material for editorial research; see [the research guide](research/README.md).
- `archive` — historical planning notes, prototype databases, and one-off tools that are not used by the live app; see [the archive guide](archive/README.md).
- `docs/content-voice-review-queue.csv` — current phrase-pattern candidates for human editing.
- `docs/CONTENT_EDITORIAL_PLAYBOOK.md` — standards, review schema, and sequencing plan.
- `docs/LAUNCH_CHECKLIST.md` — hosting and domain steps before public launch.
- `docs/HOSTING_AND_STUDY_GUIDE_PLAN.md` — Cloudflare Pages feasibility and study-note-derived learning paths.
- `docs/MOBILE_STORE_RELEASE.md` — signing, privacy, testing, and store-submission steps for both platforms.

The website stays at the repository root because the live Cloudflare Pages project builds from there. The phone app is a separate workspace under `apps/mobile`; both apps share the public topic API and content catalog where appropriate.

## Launch

The site is live on Cloudflare Pages at [learnaboutjainism.com](https://learnaboutjainism.com/). Each change merged to `main` deploys through the connected GitHub integration. See [the hosting and study guide plan](docs/HOSTING_AND_STUDY_GUIDE_PLAN.md) and [the launch checklist](docs/LAUNCH_CHECKLIST.md) for limits and release checks.
