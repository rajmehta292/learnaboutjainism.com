This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with Codemagic and EAS

Use the manual Codemagic workflows in the root `codemagic.yaml` for iOS and Android release-candidate builds. They run EAS in local mode on Codemagic's free macOS M2 runner, each has a 45-minute cap, and they produce an IPA or AAB without uploading it to either store. The Mac minutes are shared by both workflows and every other app in the personal Codemagic account. Do not add push, pull-request, tag, or scheduled triggers.

The Expo-hosted EAS build scripts are guarded. Do not call `eas build` directly or bypass the guard. A hosted build is allowed only when the user deliberately opts in with `--allow-expo-hosted` after checking the account quota. Read [the build quota guide](../../docs/BUILD_QUOTA_SAFETY.md) before changing a release workflow or its secrets, and use [service management](../../docs/operations/SERVICE_MANAGEMENT.md) for the wider account and credential inventory.

Store `EXPO_TOKEN` only as an encrypted, app-level Codemagic secret. Use a dedicated Expo robot user with Developer access to `@djmehta-team` only; that access is account-level and may cover other projects in the Expo account. EAS downloads Expo-managed signing credentials to the temporary Mac worker while signing. Never provide Codemagic with the Apple App Store Connect `.p8` or Google Play service-account upload key; store uploads happen separately. See the [store release guide](../../docs/MOBILE_STORE_RELEASE.md).

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
