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
3. [The mobile release checklist](MOBILE_STORE_RELEASE.md) explains signing and store submission in plain language.
4. [The mobile store listing draft](MOBILE_STORE_LISTING.md) contains an accurate first draft of the app descriptions.
5. [The editorial playbook](CONTENT_EDITORIAL_PLAYBOOK.md) explains how to research and review Jainism content. The [research folder guide](../research/README.md) explains the source library and its rights notes.
6. [The hosting plan](HOSTING_AND_STUDY_GUIDE_PLAN.md) and [website launch checklist](LAUNCH_CHECKLIST.md) explain how the live site is hosted.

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
| `scripts` | Current build, content-audit, and site-audit helpers | See [the scripts guide](../scripts/README.md) before running a helper |
| `research` | Source links, research notes, rights notes, and reference texts | Finding and checking sources before an editor reviews content |
| `archive` | Old planning, prototype database files, and one-off tools | Looking up project history; these files do not power the live site or mobile app |
| `package.json` and `package-lock.json` | Workspace list, common commands, and exact JavaScript dependency versions | Adding a dependency or looking up a command; use `npm install` so the lockfile stays in sync |
| `AGENTS.md`, `CLAUDE.md`, `BRAND_GUIDELINES.md` | Project-specific coding and brand instructions | Checking project rules before changing code or public-facing design |
| `README.md` | Main project overview and common commands | Starting local development or finding the next guide |
| `.github/workflows` | Automated GitHub checks and site availability checks | Updating the actions that run after a pull request or deployment |

The web app stays at the repository root because Cloudflare Pages already builds it from there. Keeping that location avoids breaking the live website while the mobile app is added beside it.

The folders named `research` and `archive` hold reference material and project history. The website and mobile app do not load code or data from `archive`; current source code and content live under `src`, `apps/mobile`, and `functions`.

## How the mobile app gets articles

The topic index and reading paths come from `src/data/ontology.json` and `src/data/learningPaths.json`. The website exposes each indexed article at:

```text
https://learnaboutjainism.com/api/topics/D01.T001
```

The phone app reads article text from that public endpoint and stores opened articles on the device so previously opened pages remain available without a connection. It can also ask the existing Cloudflare function for a newer, reviewed edition of a topic.

The website's Google sign-in uses secure website cookies. The mobile app does not reuse that login or connect to reader accounts. Saved topics and completed reading are stored locally on the phone.

## Secrets and permissions

The article API is public, so the mobile app does not need a private API key. The only app endpoint is an ordinary public website address. Platform signing credentials belong in Expo's protected credential storage; never put Apple `.p8` keys, Android keystores, Google service-account files, or passwords in Git.

The app requests internet access to load articles. It does not ask for location, camera, microphone, contacts, or notification access. If a feature needs a new permission later, update the app configuration, privacy policy, store privacy answers, and this guide together.

## Current publishing setup

Account dashboards were checked on **December 2, 2026**. The Expo app project is linked to the `djmehta-team` team as `learn-about-jainism` (project ID `6cac843e-1ddb-410c-a75f-6338894613f1`). Expo stores the Android upload key and the Apple distribution certificate plus App Store provisioning profile in its protected credential vault. The certificate and profile expire on December 1, 2027. Apple's Developer Program agreement has Service Provider restrictions on submitting apps and using TestFlight, and on transferring App Store distribution certificates. You explained that you are directing this AI tool as you would a local script. Build 4 was uploaded directly to Apple from Windows with the local API key; Apple's upload state is **COMPLETE** and the build is **VALID**. External TestFlight review is **Waiting for Review**. Two external tester records have been added, and automatic notifications are enabled; App Store Connect currently says **No Builds Available** until review finishes. Apple has not provided a written interpretation of how the agreement applies to this workflow or the EAS signing arrangement. See the [build 4 upload guide](MOBILE_STORE_RELEASE.md#ios-build-4-local-upload-to-testflight).

Both store records now exist. Apple lists **Learn About Jainism** as App Store Connect app `6841794856`; its first iOS version is in “Prepare for Submission.” Apple’s App Store Connect terms were accepted. Google Play lists the app under package `com.learnaboutjainism.app` with app ID `4975828122651721183`; the account owner confirmed the policy, Play App Signing, and U.S. export declarations. The Google draft has its privacy-policy link and declarations for no sign-in, ads, government, finance, or health features.

The current iOS build is version 1.0.0, build 4 (EAS build `3d8a976e-66fd-4e61-8d80-34e79d1fe1bd`); the Android build is version 1.0.0, build 5 (EAS build `a1f2e186-e60a-40a4-b9de-caf7d8d689ac`). Both include a link to the website feedback form, whose reports are added to the public GitHub issue tracker and review list. The Play icon, feature graphic, listing copy, public support email, and audience/category are saved in the listing draft. Build 5 is saved as the only App Bundle in an unpublished internal-testing draft. Google Play's IARC rating questionnaire is complete and its Data safety form is saved; the default listing still needs screenshots, and the account requires 12 opted-in testers for 14 continuous days before production access. Apple has saved App Privacy answers and policy links, and the privacy page's deletion section is live. The Apple privacy draft lists linked article requests and IP-derived coarse location for App Functionality only, not Analytics or tracking; the draft has not been published. Apple's App Review contact details and copyright/content-rights fields are saved. iOS build 4's upload is **COMPLETE** and the app build is **VALID**; Raj's internal TestFlight state is **INSTALLED**. External TestFlight review is **Waiting for Review**; two tester records are added to **Family and Friends**, with automatic notifications enabled. App Store Connect currently says those testers have **No Builds Available** until review finishes. Store screenshots are still required: an iPhone and 13-inch iPad for Apple, plus at least two Android phone screenshots for Google Play. App Store Connect is signed in on the owner's Edge browser as the Account Holder with All Apps access. Apple approved App Store Connect API access and a Developer-role Team key named `Jainism Local Uploader` was created. Its `.p8` is stored outside the repository at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8`; key ID is `366S8QRPY3`. It is not configured in Expo. Xcode Cloud is not yet configured; Apple says its first workflow requires Xcode on a Mac, which can be borrowed for setup. Apple's Build Upload API was used from Windows for this build.

Cloudflare's Free dashboard was checked on December 1, 2026. The owner can see sampled HTTP request records containing source IP, country, article request path, timestamp, and response status; Cloudflare's current documentation says those sampled request analytics are available on all plans and retained for at least 31 days. The app itself has no advertising or analytics SDK, and saved reading data stays on the device. The disclosure is saved in Play Console and App Store Connect. Apple calls the saved purposes App Functionality only; see [the privacy and release notes](MOBILE_STORE_RELEASE.md#privacy-and-permissions) for why the word “Analytics” in Cloudflare's dashboard is not the same as Apple's Analytics purpose.

Do not assume a store review has passed just because a build uploads. Apple and Google each review their own listing and app binary.
