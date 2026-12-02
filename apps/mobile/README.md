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

Expo generates the native `ios/` and `android/` folders when needed. Do not make those folders by hand or commit them unless the app later adopts a native customization that requires it.

## Useful commands

```sh
npm run mobile:start          # open the Expo development menu
npm run mobile:ios            # open the project for a connected iOS device/simulator
npm run mobile:android        # open the project for a connected Android device/emulator
npm run mobile:lint           # check mobile source with ESLint
npm run mobile:typecheck      # check TypeScript types
npm run mobile:assets         # regenerate the icon and splash images from SVG sources
npm run assets:store --workspace=mobile # generate Google Play icon and feature graphic
npm run mobile:build:ios      # build an iOS store binary in Expo's cloud
npm run mobile:build:android  # build an Android store binary in Expo's cloud
```

Cloud builds and uploads require an Expo account login and store signing credentials. Read [the store release checklist](../../docs/MOBILE_STORE_RELEASE.md) before using a build or submit command.

The Google Play feature graphic is an editable SVG at `assets/store/google-play-feature-graphic.svg`. From the mobile folder, run `npm run assets:store` to make the PNG feature graphic and 512 × 512 Play icon. Store screenshots must show the app running on an iPhone or iOS Simulator and an Android phone or emulator. Do not make up screenshots or use the website preview as if it were the native app. Apple and Google require screenshots to represent the real app experience.

## Keys, accounts, and device permissions

The app uses no private API key. Its public content server address is not a secret and can be changed with `EXPO_PUBLIC_API_ROOT` when needed.

Expo Build stores iOS distribution credentials and Android upload credentials for the project. Do not save copies of these secrets in the repository. Google Play submission may use a restricted service-account JSON file stored through Expo's secure credential service. The app itself does not need that file.

The app only needs internet connectivity to fetch articles. It does not request location, camera, microphone, contacts, or notification permissions. Avoid adding a permission unless a shipped feature requires it.
