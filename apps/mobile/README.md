# Learn About Jainism mobile app

This is the shared iOS and Android app. It uses Expo and React Native: one set of screens is compiled into an iPhone app and an Android app.

## Start the app

From the repository root:

```sh
npm ci
npm run mobile:start
```

The Expo screen shows a QR code. Install **Expo Go** on a phone, connect it to the same network, and scan the code. Press `w` in the terminal to open the web preview. Use a development build later if the app adds a native feature that Expo Go does not include.

The repository uses Node 22, as recorded in `.nvmrc`. If the app does not start, check `node --version` before troubleshooting other steps.

## What is in the app?

- **Study** shows beginner reading paths.
- **Library** searches topic titles and browses subject areas.
- **My study** shows saved topics and completed reading.
- **About** explains the library and links to the website's privacy and editorial pages.
- An article can be saved or marked complete. Reading progress and article copies are stored on the device with Expo SQLite's key-value store.

The app reads the public topic index and article endpoint from the website. Article requests use HTTPS. Previously opened articles are cached on the device. The app currently has no mobile sign-in, push alerts, ads, or analytics. Website reader accounts remain website-only.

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
npm run mobile:build:ios      # build an iOS store binary in Expo's cloud
npm run mobile:build:android  # build an Android store binary in Expo's cloud
```

Cloud builds and uploads require an Expo account login and store signing credentials. Read [the store release checklist](../../docs/MOBILE_STORE_RELEASE.md) before using a build or submit command.

## Keys, accounts, and device permissions

The app uses no private API key. Its public content server address is not a secret and can be changed with `EXPO_PUBLIC_API_ROOT` when needed.

Expo Build stores iOS distribution credentials and Android upload credentials for the project. Do not save copies of these secrets in the repository. Google Play submission may use a restricted service-account JSON file stored through Expo's secure credential service. The app itself does not need that file.

The app only needs internet connectivity to fetch articles. It does not request location, camera, microphone, contacts, or notification permissions. Avoid adding a permission unless a shipped feature requires it.
