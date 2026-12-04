# UI16: install and check the current iPhone build

This is the first device-evidence cycle after the source refinements. It explains the short checks the app owner can do without programming or a Mac.

## Current status

- EAS signed iOS build **1.0.0 (11)** from source commit `82c4780ec54068e7b3e1236d5c73f18ef28358b8` (build ID `18c1b137-a764-4db4-a90e-b632ca1f4056`).
- The IPA was downloaded to the protected local Builds folder and uploaded directly from this Windows computer to Apple with the local Developer-role API key. The `.p8` key stayed outside Git and was not sent to Expo.
- Apple completed processing and marked the upload **COMPLETE** and build 11 **VALID** at 07:58 UTC on December 4, 2026. It is assigned to the existing internal **Family** group and can be installed by its current internal tester. It is not assigned to external testers and has not been submitted for beta review.
- iPhone and iPad Simulator are unavailable on this Windows computer. No Android device is connected. Build 11 must be installed on the actual device for visual and accessibility checks.

## First check: the owner's iPhone

Build 11 is already assigned to the existing internal **Family** group. This lets the current internal tester install it; it does not invite the two relatives or give them App Store Connect access. To install it:

1. Open the **TestFlight** app on the iPhone. Install it from the App Store if needed.
2. Make sure TestFlight is signed in with the owner's Apple Account that is already an internal tester for this app.
3. Open **Learn About Jainism** and install/update to **1.0.0 (11)**. Check the build number in TestFlight before testing.
4. In Library, expand a subject and check that each arrow stays beside its topic title. Try a long title and larger text; confirm the title can wrap without pushing the arrow onto another line.
5. Scroll to the next subject and check that the open subject closes when the next one reaches the top, without an unexpected jump in the content.
6. In Reflect, change a theme and confirm the controls stay in place. Choose another prompt and check the selected-theme text in both Light and Dark appearance.
7. Read the “A practice I choose” explanation. Confirm it offers a reminder for a practice you name and does not claim to prescribe a ritual or duration.
8. In iPhone **Settings → Accessibility → Motion**, turn on **Reduce Motion**. Return to Library and expand/collapse a subject. The list should change without an expansion animation. Turn the setting back to its original value afterward.
9. In **Settings → Accessibility → Display & Text Size → Larger Text**, raise the text size. Check Library rows and the Reflect time/day/theme controls for clipped text, overlap, or controls moving off-screen. Restore your preferred text size afterward.
10. In **Settings → Display & Brightness**, switch between Light and Dark. Reopen the app and check the screen, tab bar, and navigation bars. The launch splash is still a fixed light image; this cycle does not claim it changes with the theme.
11. If you are comfortable using VoiceOver, enable it in **Settings → Accessibility → VoiceOver** and check that Library subject buttons announce whether they are expanded, and that Reflect controls announce their names and selected states. If you do not use VoiceOver, mark this check “not tested”; do not change settings you are uncomfortable with.
12. Do not change reminder choices if you rely on your existing schedule. If you choose to test a reminder, record the current choices first, change only what you intend, and restore them after. Do not enter private journal text for testing.
13. Report a problem with **TestFlight → Send Beta Feedback**, ideally with a screenshot and a short note: what screen you were on, what you tapped, what happened, and what you expected. Include the iPhone model, iOS version, and build 11. Never include passwords, verification codes, journal content, or tester emails.

It is fine to stop after any check. A short note like “Library arrows overlap at the largest text size” is enough; no technical terminology is needed.

## iPad and Android coverage

- The 2018 iPad uses a different Apple Account from the owner's internal App Store Connect account. It cannot install the internal Family build without granting that account team access. The no-extra-access route is to use the existing external **Family and Friends** TestFlight group after the owner has checked the iPhone candidate and Apple approves the beta review. Then the iPad can accept the external invitation with its own Apple Account. Do not add that account as an internal team member just for this test.
- No Android device or emulator is available on this Windows machine (`adb` is not installed). Android build 6 is also older than the current source. UI16 Android evidence needs a physical Android phone or a separate agreed test device, followed by a new Android build.
- A web preview or Expo bundle export is not a substitute for these checks; neither proves native rendering or screen-reader behavior.

## Results record

Record observations in the TestFlight feedback report or add a privacy-safe summary to [the feedback log](FEEDBACK_LOG.md). Do not commit emails, personal journal content, or account credentials.

| Device / OS | Build | Check | Result and short note |
| --- | --- | --- | --- |
| iPhone / iOS | 1.0.0 (11) | Feedback corrections, Library, Reflect, Reduce Motion, larger text, appearance, VoiceOver if comfortable | Pending owner testing |
| 2018 iPad / iPadOS | 1.0.0 (11) | Responsive layout, navigation, larger text, accessibility | Pending external TestFlight access |
| Android phone / Android | New build needed | Layout, notification permission, dark appearance, TalkBack | Pending device and build |
