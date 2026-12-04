# App colors and appearance

This guide explains how Learn About Jainism chooses colors and follows the phone's appearance setting. You do not need to know React Native to use it.

## What a color token is

A color token is a named choice such as **primary text** or **card surface**. Screens ask for the purpose of a color instead of choosing a hex value on their own. This keeps a visual change consistent and lets automated checks measure contrast.

The mobile source has matching light and dark token sets in `apps/mobile/src/lib/color-palette.mjs`:

| Name | What it is for |
| --- | --- |
| `canvas` | Main page background |
| `surface` | Cards, text fields, and raised reading areas |
| `surfaceMuted` | Soft secondary areas and pressed states |
| `surfaceDanger` | A soft background for an error or destructive warning |
| `divider` | Subtle separators between items |
| `outline` | Visible edges around controls and cards |
| `textPrimary` | Headings and main reading text |
| `textSecondary` | Supporting text and explanations |
| `accent` / `accentText` | Links, selected choices, and text on an accent button |
| `accentWarm` | Warm emphasis and navigation markers |
| `destructive` | Delete or other irreversible actions |
| `statusDraft` | A visible label for unreviewed draft material |

Screens get these values with `useAppPalette()` or `useThemedStyles()`. If the phone reports dark appearance, the app uses the dark set; otherwise it uses the light set. A missing preference also falls back to light. The app does not save or send the phone's appearance choice.

## What is enabled in source

The app configuration now says `userInterfaceStyle: "automatic"`. On iPhone and iPad, the app follows the system appearance. On Android, the SDK-matched `expo-system-ui` support applies the system setting to the app, and `expo-navigation-bar` lets the bottom system bar follow it too. The status bar uses its automatic style. The root screen and navigation surfaces use the same canvas color as the active palette.

All mobile screens and shared components now use semantic palette values; the earlier fixed light-only aliases have been removed. This includes text, buttons, cards, inputs, disabled states, errors, tabs, article pages, and modal/stack surfaces. Expo configuration introspection confirmed the generated iOS appearance value is `Automatic` and includes Android light/dark resource support.

**This is source/configuration evidence, not a device test.** iOS build 12 includes this change and is available to the internal Family group; Android build 6 predates it. Check light and dark appearance on build 12 before claiming device behavior. The native launch splash remains a static warm-light image; the system theme applies after the app starts. Do not describe Android build 6 as having dark mode.

## Contrast and accessibility limits

The palette tests calculate relative luminance and require normal text/status labels to reach at least **4.5:1** on each intended surface, accent-button labels to reach 4.5:1, and control outlines to reach **3:1**. These targets follow [WCAG 2.2, Contrast Minimum](https://www.w3.org/TR/WCAG22/#contrast-minimum) and [Non-text Contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast).

A passing color calculation does not prove the finished screen is accessible. Text size, nearby colors, symbols, focus order, motion, high-contrast settings, and actual device rendering still need review. Check light and dark appearance on an iPhone, iPad, and Android device, including VoiceOver/TalkBack and larger text, before release.

## Run the checks

From the repository root, run the project checks, then change into the app folder for Expo's SDK-specific checks:

```powershell
npm run mobile:test:unit
npm run mobile:lint
npm run mobile:typecheck
```

```powershell
Push-Location apps/mobile
npx expo install --check
npx expo-doctor
Pop-Location
```

The unit suite checks palette contrast and guards the screen/configuration integration. iOS and Android exports prove the JavaScript bundle resolves; they do not create signed apps or replace real-device appearance checks.

## Official guidance

- [Expo: Color themes](https://docs.expo.dev/develop/user-interface/color-themes/)
- [Expo: System bars](https://docs.expo.dev/develop/user-interface/system-bars/)
- [Expo SDK 58: SystemUI](https://docs.expo.dev/versions/v58.0.0/sdk/system-ui/)
- [Expo SDK 58: NavigationBar](https://docs.expo.dev/versions/v58.0.0/sdk/navigation-bar/)
- [React Native: `useColorScheme`](https://reactnative.dev/docs/usecolorscheme)
