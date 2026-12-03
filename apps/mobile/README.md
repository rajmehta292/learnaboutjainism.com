# Learn About Jainism mobile app

This is one app for iPhone, iPad, and Android phones. It is built with Expo and React Native, so most screens and features are shared across platforms.

If you are new to the project, read these guides in order:

1. [Project map](../../docs/START_HERE.md)
2. [Mobile project center](../../docs/mobile/README.md) — current Apple status, beta feedback, roadmap, and release notes
3. [Store release guide](../../docs/MOBILE_STORE_RELEASE.md) — step-by-step publishing and testing

## Try the app

From the repository root, run:

```sh
npm ci
npm run mobile:start
```

Expo starts a preview and shows a QR code. Install Expo Go on a phone and scan the code while both devices are on the same network. A phone build is needed to fully check native behavior, such as safe areas and offline storage. This app's browser preview is not a substitute for a phone build because the app uses native SQLite.

A combined Expo export that also tries the browser target currently stops because Expo SQLite cannot resolve its browser-only WebAssembly file. Separate iOS and Android exports pass. The app's supported targets are iPhone/iPad and Android; browser readers should use the website.

The repository's Node version is recorded in `.nvmrc`. If commands fail, check `node --version` first.

## What the app does today

- **Study:** begin with guided reading paths.
- **Library:** search and browse subject areas; topics can open directly from a subject.
- **My study:** revisit saved topics and completed reading.
- **Reflect:** read an optional daily prompt, choose reflection themes and local reminders, add a reminder for the practice you follow, or open the journal with the same prompt.
- **Journal:** write, edit, export, or delete entries stored on this device.
- **About:** read about the library and open its privacy and feedback pages.

In the current source, saved topics, reading progress, opened article copies, reminder choices, and journal entries stay in the app on this device. Signed iOS build 8 includes optional on-device reflection reminders; it asks for notification permission only after a person chooses a schedule and saves it. Apple marked that IPA `VALID` on December 3, 2026, but it has not been checked on a physical device. **Build 8 does not include the Journal screen or the new Sāmāyika reminder choice in this working source.** Those changes need a new iOS and Android build, device checks, and an updated privacy review before testers receive them. The app has no mobile sign-in, advertising, analytics SDK, or remote push service. Website reader accounts do not sign the person into this app.

Journal text is kept in the app's local SQLite database. The app does not upload or sync entries. When Reflect opens Journal, it passes only a fixed prompt ID, not the prompt text or any personal writing; a person must tap **Add this reflection to your entry** to copy the prompt. Device backup settings may include app data, and there is no separate journal passcode; see the [journal privacy guide](../../docs/mobile/JOURNAL_PRIVACY.md) before using this feature. When a person explicitly taps **Export**, the operating system opens its share sheet with a plain-text copy for the destination they choose.

The app fetches public articles from `learnaboutjainism.com` over HTTPS. The hosting provider receives ordinary connection information when serving a request; the privacy policy explains what may be retained. The app does not ask for location, camera, microphone, or contacts. Android builds with the reminder module include the platform's notification and reboot-rescheduling permissions; the notification prompt is requested only when a person turns on and saves a reminder. No exact-alarm permission, APNs key, Firebase key, Expo push token, or server notification is used.

## Where things live

- `src/app` — app screens and navigation
- `src/components` — reusable screen pieces
- `src/data/catalog.ts` — website topic index and reading paths
- `src/lib/content.ts` — article download and offline cache
- `src/lib/reading-state.tsx` — saved and completed reading stored on the device
- `src/lib/journal-store.ts` and `src/app/journal.tsx` — local journal database and screen
- `src/lib/reflection-reminders.ts` and `src/app/(tabs)/reflect.tsx` — optional reflection and practice reminders
- `src/lib/theme.ts` — app colors and spacing
- `assets` — app icon, splash screen, and store artwork
- `app.json` — app name, bundle IDs, icons, and platform settings
- `eas.json` — Expo cloud build profiles

The website and mobile app share one repository but have separate screens, release steps, and store reviews. See the [project map](../../docs/START_HERE.md) to understand the other folders.

## Testing on an iPad

You do not need to buy a 13-inch iPad. Your 2018 iPad can be used to check the iPad layout if its iPadOS version supports the installed app. Check **Settings → General → About** for the model and **Settings → General → Software Update** for available updates.

Apple currently requires one screenshot for an iPhone with Dynamic Island and one for a 13-inch iPad for this universal app's App Store listing. That is a listing-image requirement, not a special device requirement for testing. A simulator or borrowed device can capture these images; no 13-inch iPad purchase is needed. From April 2027, Apple also plans to require iPhone Duo screenshots for apps built with the iOS 27.1 SDK or later, which includes build 8 if this release is still waiting then. Details and current blockers are in the [Apple release audit](../../docs/mobile/APPLE_RELEASE_AUDIT.md).

## Common commands

Run these from the repository root:

```sh
npm run mobile:start          # preview the app
npm run mobile:lint           # check mobile code style
npm run mobile:typecheck      # check TypeScript types
npm run mobile:test:unit      # check pure reminder scheduling and recovery rules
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

The first local reminder implementation is in iOS build 8, pending physical-device and content review. This working source adds a user-labeled Sāmāyika reminder and a local journal; neither is in build 8. A sourced practice guide or timer and account-based personalization remain future work. Their release order, Jain-informed design principles, and privacy guardrails are in the [product plan](../../docs/mobile/PRODUCT_PLAN.md).
