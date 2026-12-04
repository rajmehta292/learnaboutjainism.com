# Learn About Jainism mobile app

This is one app for iPhone, iPad, and Android phones. It is built with Expo and React Native, so most screens and features are shared across platforms.

If you are new to the project, read these guides in order:

1. [Project map](../../docs/START_HERE.md)
2. [Mobile project center](../../docs/mobile/README.md) — current Apple status, beta feedback, roadmap, and release notes
3. [Store release guide](../../docs/MOBILE_STORE_RELEASE.md) — step-by-step publishing and testing
4. [Reader state guide](../../docs/mobile/READER_STATES.md) — what loading, empty, offline, and recovery messages mean
5. [Accessibility checks](../../docs/mobile/ACCESSIBILITY_AUDIT.md) — what the code checks and how to review VoiceOver, TalkBack, and larger text on a device

## Try the app

From the repository root, run:

```sh
npm ci
npm run mobile:start
```

Expo starts a preview and shows a QR code. Install Expo Go on a phone and scan the code while both devices are on the same network. A phone build is needed to fully check native behavior, such as safe areas and offline storage. This app's browser preview is not a substitute for a phone build because the app uses native SQLite.

The combined Expo export currently completes for iOS, Android, and the optional browser preview. Some native notification behavior is not available in a browser, and this app is intended for iPhone/iPad and Android; browser readers should use the website.

The repository's Node version is recorded in `.nvmrc`. If commands fail, check `node --version` first.

## What the app does today

- **Study:** begin with guided reading paths.
- **Library:** search and browse subject areas; topics can open directly from a subject.
- **My study:** revisit saved topics and completed reading.
- **Reflect:** read an optional daily prompt, choose reflection themes and local reminders, add a reminder for the practice you follow, or open the journal with the same prompt.
- **Journal:** write, edit, export, or delete entries stored on this device. Build 11 streams exports through a temporary file before opening the operating system share sheet.
- **About:** read about the library and open its privacy and feedback pages.

Topic pages keep a valid article readable when the local offline-cache write fails, and they distinguish an in-progress refresh from a refresh that could not reach the library. Reviewed-source fields are labeled instead of compressed into unlabeled metadata. The current source gives audited custom controls at least 48 logical units of touch space; larger accessibility text, screen-reader order, and native rendering still need device review.

In the current app, saved topics, reading progress, opened article copies, reminder choices, and journal entries stay on the device. iOS build 12 (1.0.0) includes the journal, optional local reflection and user-labeled practice reminders, the explicit reflection-to-journal handoff, all six build 10 feedback fixes, and the completed 15-cycle Program 3 source improvements. EAS build `c5f4f676-69be-4848-9ca7-d3a7e2aa0712` was built from source commit `643622c080034667aa027ffa0a890320af53bee6`. Apple's 10:57 UTC December 4 read showed upload `COMPLETE`, TestFlight `VALID`, and assignment to internal Family. The owner can now install and test it on the iPhone. Build 11 remains a previous valid internal build. Android build 6 is older than the current app source and has not been uploaded to Google Play. The app has no mobile sign-in, advertising, analytics SDK, or remote push service. Website reader accounts do not sign the person into this app.

Journal text is kept in the app's local SQLite database. The app does not upload or sync entries. When Reflect opens Journal, it passes only a fixed prompt ID, not the prompt text or any personal writing; a person must tap **Add this reflection to your entry** to copy the prompt. Device backup settings may include app data, and there is no separate journal passcode; see the [journal privacy guide](../../docs/mobile/JOURNAL_PRIVACY.md) before using this feature. Build 11's explicit **Export** action streams entries in bounded batches to a temporary plain-text file, opens the operating system's share sheet, and attempts to remove the temporary file when sharing returns. Build 12 adds cursor-based paging for the journal list; native behavior still needs device verification. The destination may retain a separate copy.

The app fetches public articles from `learnaboutjainism.com` over HTTPS. The hosting provider receives ordinary connection information when serving a request; the privacy policy explains what may be retained. The app does not ask for location, camera, microphone, or contacts. Android builds with the reminder module include the platform's notification and reboot-rescheduling permissions; the notification prompt is requested only when a person turns on and saves a reminder. No exact-alarm permission, APNs key, Firebase key, Expo push token, or server notification is used.

If saved topics or reading progress cannot be read safely, the app does not treat the data as an empty list or write over it. It pauses changes, offers a reload action and a link to About for help, and resumes editing only after a successful read. If a save result is uncertain, reload first so the screen reflects what the device actually stored.

The current app applies a fail-closed rule to saved reminder choices: an unreadable or incomplete record does not become an empty schedule, does not trigger cleanup of scheduled reminders, and cannot be edited until it reloads successfully. Reflect offers both reload and About help. These changes are in iOS build 11 and carried in build 12; Android build 6 predates them. Build 12 also includes tests for replacement, failed cleanup retry, and legacy-notification recovery through injected adapters. Verify native storage failure, reminder delivery, Reduce Motion, and screen-reader behavior on supported devices before wider release.

## Where things live

- `src/app` — app screens and navigation
- `src/components` — reusable screen pieces
- `src/data/catalog.ts` — in-app topic and reading-path index over the generated catalog
- `src/data/generated/catalog.json` — generated app-only catalog projection; refresh with `npm run mobile:catalog:generate` after canonical website topic/path data changes
- `scripts/generate-catalog.mjs` — checks IDs and references, builds that projection, and rejects stale data during CI/EAS builds
- `src/lib/content.ts` — article download and offline cache
- `src/lib/reading-state.tsx` — saved and completed reading stored on the device
- `src/lib/journal-store.ts` and `src/app/journal.tsx` — local journal database and screen
- `src/lib/reflection-reminders.ts`, `src/lib/reflection-reminder-operations.mjs`, `src/lib/reflection-choice-model.mjs`, `src/lib/reflection-form-model.mjs`, and `src/app/(tabs)/reflect.tsx` — reflection and practice reminders, with separate prompt, time, selection, and schedule rules
- `src/lib/theme.ts` — app colors and spacing
- [App colors and appearance](../../docs/mobile/THEMING.md) — how the source follows the phone's light/dark setting, contrast checks, and remaining device review
- [Reader state guide](../../docs/mobile/READER_STATES.md) — plain-language loading, empty, offline, and recovery states
- [Mobile performance notes](../../docs/mobile/PERFORMANCE.md) — reproducible Library search comparison and its limits
- `assets` — app icon, splash screen, and store artwork
- `app.json` — app name, bundle IDs, icons, and platform settings
- `eas.json` — Expo cloud build profiles

The website and mobile app share one repository but have separate screens, release steps, and store reviews. See the [project map](../../docs/START_HERE.md) to understand the other folders.

## Testing on an iPad

You do not need to buy a 13-inch iPad. Your 2018 iPad can be used to check the iPad layout if its iPadOS version supports the installed app. Check **Settings → General → About** for the model and **Settings → General → Software Update** for available updates.

Apple's screenshot requirements apply to the App Store listing, not to basic device testing. A simulator or borrowed device can capture store images; no 13-inch iPad purchase is needed to test the app. Check the [Apple release audit](../../docs/mobile/APPLE_RELEASE_AUDIT.md) for the current display sizes and future screenshot rules before preparing the listing.

## Common commands

Run these from the repository root:

```sh
npm run mobile:start          # preview the app
npm run mobile:lint           # check mobile code style
npm run mobile:typecheck      # check TypeScript types
  npm run mobile:test:unit      # check local reading, reminder, and journal rules
npm run mobile:catalog:check  # ensure topic/path data matches the website source
npm run mobile:assets         # regenerate the app icon and splash images
npm run mobile:build:ios      # request a signed iOS cloud build
npm run mobile:build:android  # request a signed Android cloud build
```

Checks can find some problems, but they do not prove the app works on a real phone. A new build uses Expo's protected signing credentials and receives a new build number. Check the [release guide](../../docs/MOBILE_STORE_RELEASE.md) before uploading or submitting one.

## Accounts, keys, and safety

The app's article server is public, so the app does not contain a private API key. The App Store Connect upload key is separate from the signing certificate: the signing credential signs the app file, while the API key lets an authorized uploader send it to Apple. Both are private account credentials. The upload key is kept outside this repository on the owner's computer; Expo stores the build-signing credentials in its protected credential storage.

Never commit passwords, one-time codes, `.p8` files, signing certificates, provisioning profiles, Android keystores, or service-account files. Do not put secret values in `EXPO_PUBLIC_*` variables; those are copied into public app code. The current account/build status and safe next steps are maintained in the [mobile project center](../../docs/mobile/README.md).

### Dependency security note (December 3, 2026)

The npm audit identified a moderate `minimatch` advisory in Expo's build-time `@expo/fingerprint` tool. Expo 58 declares `minimatch` 10.x, which has no patched release; npm's automatic fix would downgrade Expo to SDK 52. The root `package.json` now applies a narrow override to `@expo/fingerprint` only, pinning patched `minimatch` 11.0.8. The app's JavaScript does not bundle this fingerprint tool. Local iOS fingerprint generation, `npm audit`, mobile lint/typecheck, and Expo's SDK dependency check all pass with the override. Because version 11 is outside Expo's declared range, verify it again during the next EAS build and remove the override once Expo adopts a patched version in its supported range. Do not run `npm audit fix --force`.

## Planned features

Build 11 includes optional local reminders and an on-device journal. A sourced practice guide or timer and account-based personalization remain future work; those features need source research, privacy review, and feedback from Jain readers before release. Their release order, Jain-informed design principles, and privacy guardrails are in the [product plan](../../docs/mobile/PRODUCT_PLAN.md).
