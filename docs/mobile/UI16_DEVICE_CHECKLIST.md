# UI16: install and check the current iPhone build

This is the first device-evidence cycle after the source refinements. It explains the short checks the app owner can do without programming or a Mac.

## Current status

- EAS signed iOS build **1.0.0 (10)** from source commit `e0fa40bb3f35`.
- The IPA was downloaded to the protected local Builds folder and uploaded directly from this Windows computer to Apple with the local Developer-role API key. The `.p8` key stayed outside Git and was not sent to Expo.
- Apple completed processing and marked build 10 **VALID** at the latest check on December 3, 2026 (Pacific time). It is assigned to the existing internal **Family** group and can be installed by its current internal tester. It is not assigned to external testers and has not been submitted for beta review.
- iPhone and iPad Simulator are unavailable on this Windows computer. No Android device is connected. Build 10 must be installed on the actual device for visual and accessibility checks.

## First check: the owner's iPhone

Build 10 is already assigned to the existing internal **Family** group. This lets the current internal tester install it; it does not invite the two relatives or give them App Store Connect access. To install it:

1. Open the **TestFlight** app on the iPhone. Install it from the App Store if needed.
2. Make sure TestFlight is signed in with the owner's Apple Account that is already an internal tester for this app.
3. Open **Learn About Jainism** and install/update to **1.0.0 (10)**. Check the build number in TestFlight before testing.
4. Open Library, expand a subject, open a topic, and return. Check whether the topic text and arrow remain easy to distinguish and use.
5. In iPhone **Settings → Accessibility → Motion**, turn on **Reduce Motion**. Return to Library and expand/collapse a subject. The list should change without an expansion animation. Turn the setting back to its original value afterward.
6. In **Settings → Accessibility → Display & Text Size → Larger Text**, raise the text size. Check Library rows and the Reflect time/day/theme controls for clipped text, overlap, or controls moving off-screen. Restore your preferred text size afterward.
7. In **Settings → Display & Brightness**, switch between Light and Dark. Reopen the app and check the screen, tab bar, and navigation bars. The launch splash is still a fixed light image; this cycle does not claim it changes with the theme.
8. If you are comfortable using VoiceOver, enable it in **Settings → Accessibility → VoiceOver** and check that Library subject buttons announce whether they are expanded, and that Reflect controls announce their names and selected states. If you do not use VoiceOver, mark this check “not tested”; do not change settings you are uncomfortable with.
9. Do not change reminder choices if you rely on your existing schedule. If you choose to test a reminder, record the current choices first, change only what you intend, and restore them after. Do not enter private journal text for testing.
10. Report a problem with **TestFlight → Send Beta Feedback**, ideally with a screenshot and a short note: what screen you were on, what you tapped, what happened, and what you expected. Include the iPhone model, iOS version, and build 10. Never include passwords, verification codes, journal content, or tester emails.

It is fine to stop after any check. A short note like “Library arrows overlap at the largest text size” is enough; no technical terminology is needed.

## iPad and Android coverage

- The 2018 iPad uses a different Apple Account from the owner's internal App Store Connect account. It cannot install the internal Family build without granting that account team access. The no-extra-access route is to use the existing external **Family and Friends** TestFlight group after the owner has checked the iPhone candidate and Apple approves the beta review. Then the iPad can accept the external invitation with its own Apple Account. Do not add that account as an internal team member just for this test.
- No Android device or emulator is available on this Windows machine (`adb` is not installed). Android build 6 is also older than the current source. UI16 Android evidence needs a physical Android phone or a separate agreed test device, followed by a new Android build.
- A web preview or Expo bundle export is not a substitute for these checks; neither proves native rendering or screen-reader behavior.

## Results record

Record observations in the TestFlight feedback report or add a privacy-safe summary to [the feedback log](FEEDBACK_LOG.md). Do not commit emails, personal journal content, or account credentials.

| Device / OS | Build | Check | Result and short note |
| --- | --- | --- | --- |
| iPhone / iOS | 1.0.0 (10) | Library, Reduce Motion, larger text, appearance, VoiceOver if comfortable | Pending owner testing |
| 2018 iPad / iPadOS | 1.0.0 (10) | Responsive layout, navigation, larger text, accessibility | Pending external TestFlight access |
| Android phone / Android | New build needed | Layout, notification permission, dark appearance, TalkBack | Pending device and build |
