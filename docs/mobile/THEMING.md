# App colors and appearance

This guide explains how Learn About Jainism chooses colors. You do not need to know React Native to understand it.

## What a color token is

A color token is a named choice such as **primary text** or **card surface**. Screens ask for the purpose of a color instead of choosing a hex value on their own. This makes one design change consistent and helps us check that text remains readable.

The mobile app now has matching light and dark token sets in `apps/mobile/src/lib/color-palette.mjs`:

| Name | What it is for |
| --- | --- |
| `canvas` | The main page background |
| `surface` | Cards, text fields, and raised reading areas |
| `surfaceMuted` | Soft secondary areas and pressed states |
| `divider` | Subtle separators between items |
| `outline` | Visible edges around controls and cards |
| `textPrimary` | Headings and main reading text |
| `textSecondary` | Supporting text and explanations |
| `accent` | Links, selected choices, and important actions |
| `accentText` | Text placed on an accent-colored button |
| `accentWarm` | Warm emphasis and navigation markers |
| `destructive` | Delete or other irreversible actions |
| `statusDraft` | A visible label for unreviewed draft material |

The palette is tested automatically. The test calculates the relative brightness of two colors and checks their contrast ratio. Normal reading and status text must reach at least **4.5:1** on each surface. Accent button labels must also reach 4.5:1. Control outlines must reach at least **3:1**. Subtle dividers are for separation; use `outline` when an edge needs to communicate an interactive boundary.

These checks use the contrast thresholds in [WCAG 2.2, Contrast Minimum](https://www.w3.org/TR/WCAG22/#contrast-minimum) and [Non-text Contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast). Passing a color calculation does not prove the finished screen is accessible: text size, surrounding colors, symbols, focus, and real-device rendering still need review.

## What is enabled today

The source currently uses the existing light appearance. The semantic palette and its contrast tests are ready, but the screens still use their previous light-color names. We have deliberately left automatic dark appearance off until the next cycle applies the dark roles to every screen and the navigation bar; otherwise a dark background could appear behind light-only text.

The SDK-matched `expo-system-ui` package is installed at version `~58.0.7`. Expo documents that Android requires this package for system appearance to work; the app still needs the final automatic setting and a new signed native build before a tester can check the result. The current App Store and Google Play builds do not include this work.

## How system appearance will work

In the follow-up integration cycle, the app will read the phone's light/dark setting with React Native's `useColorScheme` hook. That hook listens for system changes so the app can refresh colors without restarting. A missing or unavailable setting falls back to the light palette. The status-bar text will use Expo's automatic style so it remains visible against the active page background.

Relevant official guidance:

- [Expo: Color themes](https://docs.expo.dev/develop/user-interface/color-themes/)
- [Expo SDK 58: SystemUI](https://docs.expo.dev/versions/latest/sdk/system-ui/)
- [React Native: `useColorScheme`](https://reactnative.dev/docs/usecolorscheme)
- [Expo SDK 58: StatusBar](https://docs.expo.dev/versions/latest/sdk/status-bar/)

## Run the checks

From the repository root, run:

```powershell
npm run mobile:test:unit
npm run mobile:lint
npm run mobile:typecheck
```

The palette tests verify both themes and all defined color roles against their intended surfaces. Native screen captures in light/dark modes and review with VoiceOver, TalkBack, increased text size, and high contrast remain part of device validation.
