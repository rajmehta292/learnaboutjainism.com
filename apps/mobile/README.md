# Learn About Jainism mobile app

This is the shared iOS and Android app. It uses Expo and React Native: one set of screens is compiled into an iPhone app and an Android app.

If you are new to the repository, start with the [project map](../../docs/START_HERE.md), then read the [store release checklist](../../docs/MOBILE_STORE_RELEASE.md) before making a production build.

## Start the app

From the repository root:

```sh
npm ci
npm run mobile:start
```

The Expo screen shows a QR code. Install **Expo Go** on a phone, connect it to the same network, and scan the code. This app is intended for iOS and Android. Its browser preview is not a supported release target because the local reading database depends on native SQLite; use a phone build for a faithful preview. Use a development build later if the app adds a native feature that Expo Go does not include.

The repository uses Node 22, as recorded in `.nvmrc`. If the app does not start, check `node --version` before troubleshooting other steps.

## What is in the app?

- **Study** shows beginner reading paths.
- **Library** searches topic titles and browses subject areas.
- **My study** shows saved topics and completed reading.
- **About** explains the library and links to the website's privacy and editorial pages.
- An article can be saved or marked complete. Reading progress and article copies are stored on the device with Expo SQLite's key-value store.

The About screen links to the website feedback form. Reports submitted there are added to the site's public GitHub issue tracker and review list. The form warns readers not to include names, contact details, or other private information.

The app reads the public topic index and article endpoint from the website. Article requests use HTTPS. Previously opened articles are cached on the device. The app currently has no mobile sign-in, push alerts, ads, or analytics SDK. Website reader accounts remain website-only.

When an article is loaded, Cloudflare (the website's hosting and network provider) can see the request's IP address and article path. The Cloudflare owner dashboard shows sampled request details such as country, time, and response status for at least 31 days. This is separate from reading progress: saved and completed topics stay on the phone. Read [the store release guide](../../docs/MOBILE_STORE_RELEASE.md#privacy-and-permissions) for the privacy form notes and sources.

To remove saved topics, completed reading, and cached articles, delete the app from an iPhone or clear its storage in Android Settings. The website does not keep a reader account or server-side reading history for this app. Read the public [privacy policy and mobile-data deletion steps](https://learnaboutjainism.com/en/privacy#delete-mobile-data) before using or publishing the store privacy forms.

The website's article inventory is still under human review. The app marks drafts clearly and only displays source lists when a complete editorial review record exists.

## Where to make changes

- `src/app` — app screens and navigation. The folder name `src/app` is set in `app.json` for Expo Router.
- `src/components` — reusable mobile screen pieces.
- `src/data/catalog.ts` — imports the website's topic index and reading paths.
- `src/lib/content.ts` — loads and caches article content from the website.
- `src/lib/reading-state.tsx` — stores saved and completed topic IDs on the phone.
- `src/lib/theme.ts` — colors and spacing from the project brand guide.
- `assets` — editable SVG icon sources and store-ready PNG files.
- `app.json` — app name, icon, URL scheme, bundle IDs, and platform settings.
- `eas.json` — cloud build and store upload profiles.

## App identity

- Expo owner: `djmehta-team`
- Expo project: [`learn-about-jainism`](https://expo.dev/accounts/djmehta-team/projects/learn-about-jainism)
- iOS bundle ID: `com.learnaboutjainism.app`
- Android package ID: `com.learnaboutjainism.app`

Store package IDs become the permanent identity of the app. Keep them stable after creating the App Store Connect and Google Play records.

Expo can generate the native `ios/` and `android/` folders from the app configuration. Normally these generated folders are not kept in Git. If Apple confirms we should use Xcode Cloud for iOS, we will generate and commit a stable `ios/` project because Apple's cloud workflow expects a consistent Xcode project. If a future iOS release needs Xcode Cloud, see the [iOS release guide](../../docs/MOBILE_STORE_RELEASE.md#ios-build-4-local-upload-to-testflight) before changing that setup.

## Testing on an iPad

You do not need to buy a 13-inch iPad. If your 2018 entry-level model is **iPad (6th generation)**, update it to iPadOS 16.4 or later; this app's Expo SDK needs 16.4+, and TestFlight currently needs iPadOS 16.0+. Check the model name in **Settings > General > About** and update from **Settings > General > Software Update**. The older iPad can test the iPad layout, but not the iPhone-sized layout.

For the eventual App Store listing, Apple requires a 13-inch iPad screenshot because the app supports iPad. A Mac running Xcode's 13-inch iPad Simulator can capture it; you do not need to own that iPad. This screenshot is needed for App Store review, not to upload a build to TestFlight. See the [store release guide](../../docs/MOBILE_STORE_RELEASE.md#iphone-and-ipad-testing-without-buying-a-large-ipad) for the plain-language release steps.

## Useful commands

```sh
npm run mobile:start          # open the Expo development menu
npm run mobile:ios            # open the project for a connected iOS device/simulator
npm run mobile:android        # open the project for a connected Android device/emulator
npm run mobile:lint           # check mobile source with ESLint
npm run mobile:typecheck      # check TypeScript types
npm run mobile:assets         # regenerate the icon and splash images from SVG sources
npm run assets:store --workspace=mobile # generate Google Play icon and feature graphic
npm run mobile:build:ios      # create a new signed EAS build; build 4 is already available
npm run mobile:build:android  # build an Android store binary in Expo's cloud
```

Cloud builds require an Expo login and signing credentials. iOS build 4 has been uploaded; Apple reports upload **COMPLETE** and build **VALID**. It is assigned to the internal **Family** group and Raj's tester status is **INSTALLED**. It is also in Apple beta review for external TestFlight; two testers have been added to **Family and Friends**, but App Store Connect currently says **No Builds Available** until review finishes. Automatic tester notifications are enabled. Do not run the uploader again for this build. The `.p8` key stays on this computer and was not sent to Expo. See the [build 4 upload guide](../../docs/MOBILE_STORE_RELEASE.md#ios-build-4-local-upload-to-testflight).

The Google Play feature graphic is an editable SVG at `assets/store/google-play-feature-graphic.svg`. From the mobile folder, run `npm run assets:store` to make the PNG feature graphic and 512 × 512 Play icon. Store screenshots must show the app running on an iPhone or iOS Simulator and an Android phone or emulator. Do not make up screenshots or use the website preview as if it were the native app. Apple and Google require screenshots to represent the real app experience.

## Keys, accounts, and device permissions

The app uses no private API key. Its public content server address is not a secret and can be changed with `EXPO_PUBLIC_API_ROOT` when needed.

There are two Apple credentials with different jobs:

- **Signing certificate and provisioning profile:** Expo stores these and EAS uses them to sign the iPhone app file. Apple has not clarified whether this arrangement is allowed for this account.
- **App Store Connect API key (`.p8`):** this is separate. It lets a tool make approved requests to Apple after an app is signed. The Team key `Jainism Local Uploader` has the Developer role, can reach all apps on this Apple team, and is stored outside this repository at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8`. It is not stored in Expo. It was used locally to upload build 4 directly to Apple; Apple's API reports upload **COMPLETE** and build **VALID**.

**Current iOS status:** Build 4 (iOS 1.0.0, build 4) was uploaded directly from this computer to App Store Connect using the local API key after you explicitly told me to proceed. Apple's API reports upload **COMPLETE** and build **VALID**. Raj is already in the internal **Family** TestFlight group, and Apple's tester state is **INSTALLED**. External TestFlight review is **Waiting for Review**. Two testers have been added to the **Family and Friends** group; App Store Connect currently shows **No Builds Available** while Apple reviews the build. Automatic tester notifications are enabled. Open TestFlight on the iPhone signed into `raj.dmehta292@gmail.com` to launch the internal build. For the external testers' install steps, see the [TestFlight release guide](../../docs/MOBILE_STORE_RELEASE.md#how-the-external-testers-install-the-app). Do not upload build 4 again or remove Expo's current signing credentials. You explained that you are directing the AI tool as you would a local script; Apple has not provided a written interpretation of the agreement's Service Provider clauses or their application to this workflow and EAS signing setup. See the [build 4 upload guide](../../docs/MOBILE_STORE_RELEASE.md#ios-build-4-local-upload-to-testflight).

Do not save copies of signing keys or upload credentials in the repository, and never put them in `EXPO_PUBLIC_*`. Google Play submission may use a restricted service-account JSON file stored through Expo's secure credential service. The app itself does not need that file.

The app only needs internet connectivity to fetch articles. It does not request location, camera, microphone, contacts, or notification permissions. Avoid adding a permission unless a shipped feature requires it.
