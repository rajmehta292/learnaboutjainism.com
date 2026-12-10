# Learn About Jainism mobile app

This is one app for iPhone, iPad, and Android phones. It is built with Expo and React Native, so most screens and features are shared across platforms.

If you are new to the project, read these guides in order:

1. [Project map](../../docs/START_HERE.md)
2. [Mobile project center](../../docs/mobile/README.md) — current Apple status, beta feedback, roadmap, and release notes
3. [Store release guide](../../docs/MOBILE_STORE_RELEASE.md) — step-by-step publishing and testing
4. [Reader state guide](../../docs/mobile/READER_STATES.md) — what loading, empty, offline, and recovery messages mean
5. [Accessibility checks](../../docs/mobile/ACCESSIBILITY_AUDIT.md) — what the code checks and how to review VoiceOver, TalkBack, and larger text on a device
6. [Journal product and privacy design](../../docs/mobile/JOURNAL_PRIVACY.md) — how the journal works, what is and is not synced, the data migration, and the device review list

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
- **Reflect:** read an optional daily prompt, choose reflection themes and local reminders, add a reminder for the practice you follow, or open a new journal entry with the question shown separately from the writing.
- **Journal:** a direct navigation destination. Browse entries by year and month, search text, filter labels, open a read-first entry, then edit, export, or delete. New entries use a separate editor; saved questions are attached as separate context.
- **About:** read about the library and open its privacy and feedback pages.

Topic pages keep a valid article readable when the local offline-cache write fails, and they distinguish an in-progress refresh from a refresh that could not reach the library. Reviewed-source fields are labeled instead of compressed into unlabeled metadata. The current source gives audited custom controls at least 48 logical units of touch space; larger accessibility text, screen-reader order, and native rendering still need device review.

Saved topics, reading progress, opened article copies, reminder choices, and journal entries are stored on the device by this app. iOS build 14 (1.0.0) is Apple-validated and assigned to internal Family as of December 9, 2026. Build 13 introduced the redesigned Journal. Build 12 is an earlier internal binary with the older journal screen, optional local reflection and user-labeled practice reminders, all six build 10 feedback fixes, and the completed 15-cycle Program 3 source improvements. Owner migration and native-device checks for build 14 are still pending. The signed IPA and checksum remain outside Git and are listed in the release tracker. Android build 6 is older than current source and has not been uploaded to Google Play. The app has no mobile sign-in, ads, analytics SDK, or remote push; website reader accounts do not sign people into the app.

Journal text remains in the app's local SQLite database; the app does not upload or provide live account sync for entries. In the redesigned source, Reflect passes a fixed prompt ID into a new-entry screen. The selected prompt title and text are stored in separate columns beside the writing; a prompt is never copied into the body. The archive reads only a short excerpt for each list card, and loads full writing only after a person opens an entry. Schema version 2 adds separate prompt fields, a captured local creation date, and indexes in a transaction; existing entries are preserved. Build 12 still contains the earlier screen where a person could append a prompt to the writing. Device backups may include app data, and there is no journal passcode or database encryption. The redesigned export keeps the prompt separate in the exported text too; it streams rows into a temporary file, opens the operating-system share sheet, and attempts to remove its temporary copy when sharing returns. A destination may retain a separate copy. Read [Journal storage and privacy](../../docs/mobile/JOURNAL_PRIVACY.md) before using the feature or reviewing a new binary.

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
- `src/lib/journal-store.ts` — local SQLite journal, additive schema migration, month summaries, entry search, and export
- `src/lib/journal-archive-model.mjs` — year/month grouping, safe archive queries, and pagination cursor
- `src/app/(tabs)/journal/` — Journal tab archive, new-entry editor, entry detail/edit screen, and nested stack navigation
- `src/components/journal/` — reusable journal privacy screen
- `src/lib/use-journal-foreground.ts` — hides journal text when the native app backgrounds
- `src/lib/reflection-reminders.ts`, `src/lib/reflection-reminder-operations.mjs`, `src/lib/reflection-choice-model.mjs`, `src/lib/reflection-form-model.mjs`, and `src/app/(tabs)/reflect.tsx` — reflection and practice reminders, with separate prompt, time, selection, and schedule rules
- `src/lib/theme.ts` — app colors and spacing
- [App colors and appearance](../../docs/mobile/THEMING.md) — how the source follows the phone's light/dark setting, contrast checks, and remaining device review
- [Reader state guide](../../docs/mobile/READER_STATES.md) — plain-language loading, empty, offline, and recovery states
- [Mobile performance notes](../../docs/mobile/PERFORMANCE.md) — reproducible Library search comparison and its limits
- `assets` — app icon, splash screen, and store artwork
- `app.json` — app name, bundle IDs, icons, and platform settings
- `eas.json` — Expo build profiles
- `../../codemagic.yaml` — manual iOS and Android build recipes with a 45-minute run limit each
- `scripts/run-hosted-eas-build.mjs` — requires an explicit opt-in before an Expo-hosted build can start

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
npm run mobile:build:ios      # stop before an Expo-hosted build; use the Codemagic workflow
npm run mobile:build:android # stop before an Expo-hosted build; use the Codemagic workflow
npm run mobile:build:ios -- --allow-expo-hosted # deliberate opt-in to spend an EAS iOS build
npm run mobile:build:android -- --allow-expo-hosted # deliberate opt-in to spend an EAS Android build
```

Checks can find some problems, but they do not prove the app works on a real phone. A new build uses Expo's protected signing credentials and receives a new build number. Check the [release guide](../../docs/MOBILE_STORE_RELEASE.md) before uploading or submitting one.

## Accounts, keys, and safety

The app's article server is public, so the app does not contain a private API key. The App Store Connect upload key is separate from the signing certificate: the signing credential signs the app file, while the API key lets an authorized uploader send it to Apple. Both are private account credentials. The `.p8` upload key stays outside this repository on the owner's computer. Expo stores the build-signing credentials; the Codemagic iOS and Android workflows retrieve them through an Expo token for the duration of each build. The Android upload service-account key stays outside Codemagic too.

Never commit passwords, one-time codes, `.p8` files, signing certificates, provisioning profiles, Expo tokens, Android keystores, or service-account files. Do not put secret values in `EXPO_PUBLIC_*` variables; those are copied into public app code. Read the [build quota and credential guide](../../docs/BUILD_QUOTA_SAFETY.md) before starting or changing a release build. The current account/build status and safe next steps are maintained in the [mobile project center](../../docs/mobile/README.md).

### Dependency security note (December 3, 2026)

The npm audit identified a moderate `minimatch` advisory in Expo's build-time `@expo/fingerprint` tool. Expo 58 declares `minimatch` 10.x, which has no patched release; npm's automatic fix would downgrade Expo to SDK 52. The root `package.json` now applies a narrow override to `@expo/fingerprint` only, pinning patched `minimatch` 11.0.8. The app's JavaScript does not bundle this fingerprint tool. Local iOS fingerprint generation, `npm audit`, mobile lint/typecheck, and Expo's SDK dependency check all pass with the override. Because version 11 is outside Expo's declared range, verify it again during the next EAS build and remove the override once Expo adopts a patched version in its supported range. Do not run `npm audit fix --force`.

## Planned features

Build 11 includes optional local reminders and an on-device journal. A sourced practice guide or timer and account-based personalization remain future work; those features need source research, privacy review, and feedback from Jain readers before release. Their release order, Jain-informed design principles, and privacy guardrails are in the [product plan](../../docs/mobile/PRODUCT_PLAN.md).
