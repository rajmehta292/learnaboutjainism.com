# Start here: project map

This guide is for someone who is new to programming or joining the project for the first time.

## What is being built?

Learn About Jainism is one project with two kinds of app:

- The **website** is a Next.js static site hosted on Cloudflare Pages.
- The **mobile app** is one Expo / React Native project that produces separate iOS and Android builds.

The iOS and Android apps share their screens, article catalog, and local reading-list code. They are not separate codebases. Expo generates the native iOS and Android build projects when it needs them; normally those generated folders are not kept in Git. If we move iOS builds to Xcode Cloud, the generated `ios/` project will need to be kept in Git so Apple's cloud service has a stable Xcode project.

## Read in this order

1. [The root README](../README.md) explains how to run the website and lists the main folders.
2. [The mobile app guide](../apps/mobile/README.md) explains the phone app and its local data.
3. [The mobile project center](mobile/README.md) is the up-to-date hub for Apple readiness, beta feedback, the product roadmap, and release status.
4. [The mobile release checklist](MOBILE_STORE_RELEASE.md) explains signing and store submission in plain language.
5. [Build quota safety](BUILD_QUOTA_SAFETY.md) shows which service builds the app and how to protect monthly allowances.
6. [Service management](operations/SERVICE_MANAGEMENT.md) explains every connected provider, shared quota, credential boundary, and monthly review.
7. [The mobile store listing draft](MOBILE_STORE_LISTING.md) contains the app descriptions to review before submission.
8. [The editorial playbook](CONTENT_EDITORIAL_PLAYBOOK.md) explains how to research and review Jainism content. The [research folder guide](../research/README.md) explains the source library and its rights notes.
9. [The hosting plan](HOSTING_AND_STUDY_GUIDE_PLAN.md) and [website launch checklist](LAUNCH_CHECKLIST.md) explain how the live site is hosted.

## Folder map

| Folder or file | What it contains | When you would work there |
| --- | --- | --- |
| `src/app` | Website pages and static public API routes | Changing the website or the JSON article endpoint used by the phone app |
| `src/components` | Reusable website building blocks | Updating website menus, article tools, and search controls |
| `src/data` | Topic catalog, article drafts, and study datasets | Editing library content or the topic index |
| `apps/mobile/src/app` | Phone app screens and navigation | Changing iPhone, Android, or app preview screens |
| `apps/mobile/src/components` | Reusable mobile screen pieces | Updating repeated mobile rows, labels, and page layout |
| `apps/mobile/src/lib` | Mobile theme, local reading state, and website API access | Changing colors, saved topics, offline article cache, or data loading |
| `apps/mobile/assets` | App icon sources and generated image files | Updating the app icon or splash screen |
| `functions` | Cloudflare Pages Functions | Changing website sign-in, account data, feedback, or editorial workflow APIs |
| `functions/migrations` | SQL migrations for Cloudflare D1 | Changing the website's database tables |
| `public` | Files copied directly into the live website | Adding website icons, redirects, headers, or static files |
| `messages` | Website English, Hindi, and Gujarati text | Updating website labels and translated pages |
| `docs` | Project guides, editorial standards, and release checklists | Learning how the project works or documenting a decision |
| `config/service-operations.json` | Last checked usage limits and credential locations for connected services | Refreshing account information without saving passwords or keys |
| `scripts` | Current build, content-audit, and site-audit helpers | See [the scripts guide](../scripts/README.md) before running a helper |
| `research` | Source links, research notes, rights notes, and reference texts | Finding and checking sources before an editor reviews content |
| `archive` | Old planning, prototype database files, and one-off tools | Looking up project history; these files do not power the live site or mobile app |
| `package.json` and `package-lock.json` | Workspace list, common commands, and exact JavaScript dependency versions | Adding a dependency or looking up a command; use `npm install` so the lockfile stays in sync |
| `AGENTS.md`, `CLAUDE.md`, `BRAND_GUIDELINES.md` | Project-specific coding and brand instructions | Checking project rules before changing code or public-facing design |
| `README.md` | Main project overview and common commands | Starting local development or finding the next guide |
| `.github/workflows` | Automated GitHub checks and site availability checks | Updating the actions that run after a pull request or deployment |
| `codemagic.yaml` | Manual-only iOS and Android build recipes with per-run time limits | Adjusting the quota-controlled mobile builds |

The web app stays at the repository root because Cloudflare Pages already builds it from there. Keeping that location avoids breaking the live website while the mobile app is added beside it.

The folders named `research` and `archive` hold reference material and project history. The website and mobile app do not load code or data from `archive`; current source code and content live under `src`, `apps/mobile`, and `functions`.

## How the mobile app gets articles

The topic index and reading paths come from `src/data/ontology.json` and `src/data/learningPaths.json`. The website exposes each indexed article at:

```text
https://learnaboutjainism.com/api/topics/D01.T001
```

The phone app reads article text from that public endpoint and stores opened articles on the device so previously opened pages remain available without a connection. It can also ask the existing Cloudflare function for a newer, reviewed edition of a topic.

The website's Google sign-in uses secure website cookies. The mobile app does not reuse that login or connect to reader accounts. Saved topics, completed reading, cached articles, and optional reflection-reminder settings are stored locally on the phone. The current iOS candidate is build 14; physical-device checks remain.

## Secrets and permissions

The article API is public, so the mobile app does not need a private API key. The only app endpoint is an ordinary public website address. Platform signing credentials belong in Expo's protected credential storage; never put Apple `.p8` keys, Android keystores, Google service-account files, or passwords in Git.

The app requests internet access to load articles. It does not ask for location, camera, microphone, or contacts. iOS build 8 includes optional local reflection reminders and asks for notification permission only after a person turns reminders on and saves a schedule. Update the store privacy answers before distributing it beyond internal testing.

## Current publishing setup

The current Apple and Google status changes frequently, so the detailed source of truth lives in the [mobile project center](mobile/README.md), especially the [Apple release audit](mobile/APPLE_RELEASE_AUDIT.md) and [release tracker](mobile/RELEASE_TRACKER.csv). The current iOS candidate is build 14, which was reported VALID and assigned to the internal Family group on December 9, 2026. Owner device checks and App Store listing work remain. The public App Store version is still a draft.

The Apple and Google store-upload keys stay on the owner's computer. Expo holds the iOS certificate/profile and Android signing keystore; if Codemagic is connected, EAS retrieves the signing credentials onto its temporary Mac runner for that build. Never copy any of these secrets into Git, chat, or email. The app does not need a private API key to read public articles. The [build quota guide](BUILD_QUOTA_SAFETY.md) explains which protected credentials each service needs and which must stay on the owner's computer.
Do not assume a store review has passed just because a build uploads. Apple and Google each review their own listing and app binary.
