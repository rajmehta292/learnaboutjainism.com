# UI16: install and check the current iPhone build

This is the first device-evidence cycle after the source refinements. It explains the short checks the app owner can do without programming or a Mac.

## Current status

- EAS signed iOS build **1.0.0 (12)** from source commit `643622c080034667aa027ffa0a890320af53bee6` (build ID `c5f4f676-69be-4848-9ca7-d3a7e2aa0712`).
- The IPA was downloaded to the protected local Builds folder and uploaded directly from this Windows computer to Apple with the local Developer-role API key. The `.p8` key stayed outside Git and was not sent to Expo.
- At 10:57 UTC on December 4, 2026, Apple reported upload **COMPLETE**, TestFlight **VALID**, and assignment to internal Family.
- iPhone and iPad Simulator are unavailable on this Windows computer. No Android device is connected. Build 12 is ready to install on the owner's iPhone for visual/accessibility checks.

## First check: the owner's iPhone

Build 12 is already **VALID** and assigned to the existing internal **Family** group. The upload key is Developer-role and cannot manage group assignments; an authorized owner performed this assignment. No App Store Connect users were added. To install the build:

1. Open the **TestFlight** app on the iPhone. Install it from the App Store if needed.
2. Make sure TestFlight is signed in with the owner's Apple Account that is already an internal tester for this app.
3. Open **Learn About Jainism** and install/update to **1.0.0 (12)**. Check the build number in TestFlight before testing. Build 11 is an earlier internal version and does not include Program 3 Cycles 13–15.
4. In Library, expand a subject and check that each arrow stays beside its topic title. Try a long title and larger text; confirm the title can wrap without pushing the arrow onto another line.
5. Scroll to the next subject and check that the open subject closes when the next one reaches the top, without an unexpected jump in the content.
6. In Reflect, change a theme and confirm the controls stay in place. Choose another prompt and check the selected-theme text in both Light and Dark appearance.
7. Read the “A practice I choose” explanation. Confirm it offers a reminder for a practice you name and does not claim to prescribe a ritual or duration.
8. In iPhone **Settings → Accessibility → Motion**, turn on **Reduce Motion**. Return to Library and expand/collapse a subject. The list should change without an expansion animation. Turn the setting back to its original value afterward.
9. In **Settings → Accessibility → Display & Text Size → Larger Text**, raise the text size. Check Library rows and the Reflect time/day/theme controls for clipped text, overlap, or controls moving off-screen. Restore your preferred text size afterward.
10. In **Settings → Display & Brightness**, switch between Light and Dark. Reopen the app and check the screen, tab bar, and navigation bars. The launch splash is still a fixed light image; this cycle does not claim it changes with the theme.
11. If you are comfortable using VoiceOver, enable it in **Settings → Accessibility → VoiceOver** and check that Library subject buttons announce whether they are expanded, and that Reflect controls announce their names and selected states. If you do not use VoiceOver, mark this check “not tested”; do not change settings you are uncomfortable with.
12. Do not change reminder choices if you rely on your existing schedule. If you choose to test a reminder, record the current choices first, change only what you intend, and restore them after. Do not enter private journal text for testing.
13. If you already have more than 50 journal entries, use **Load older entries** and check that entries do not repeat or disappear. Do not create private journal entries just for this check.
14. Open a topic once while online, then turn on Airplane Mode and open it again. Confirm the saved article remains readable and, if refresh fails, the screen says that copy may be out of date. Turn Airplane Mode off afterward.
15. Report a problem with **TestFlight → Send Beta Feedback**, ideally with a screenshot and a short note: what screen you were on, what you tapped, what happened, and what you expected. Include the iPhone model, iOS version, and build 12. Never include passwords, verification codes, journal content, or tester emails.

It is fine to stop after any check. A short note like “Library arrows overlap at the largest text size” is enough; no technical terminology is needed.

## iPad and Android coverage

- The 2018 iPad uses a different Apple Account from the owner's internal App Store Connect account. It cannot install the internal Family build without granting that account team access. The no-extra-access route is to use the existing external **Family and Friends** TestFlight group after the owner has checked the iPhone candidate and Apple approves the beta review. Then the iPad can accept the external invitation with its own Apple Account. Do not add that account as an internal team member just for this test.
- No Android device or emulator is available on this Windows machine (`adb` is not installed). Android build 6 is also older than the current source. UI16 Android evidence needs a physical Android phone or a separate agreed test device, followed by a new Android build.
- A web preview or Expo bundle export is not a substitute for these checks; neither proves native rendering or screen-reader behavior.

## Results record

Record observations in the TestFlight feedback report or add a privacy-safe summary to [the feedback log](FEEDBACK_LOG.md). Do not commit emails, personal journal content, or account credentials.

| Device / OS | Build | Check | Result and short note |
| --- | --- | --- | --- |
| iPhone / iOS | 1.0.0 (12) | Feedback corrections, Library, Reflect, offline topic copy, Journal if already paginated, Reduce Motion, larger text, appearance, VoiceOver if comfortable | Apple VALID and assigned to internal Family; owner device testing pending |
| 2018 iPad / iPadOS | 1.0.0 (12) | Responsive layout, navigation, offline reading, larger text, accessibility | Pending external TestFlight review/access |
| Android phone / Android | New build needed | Layout, notification permission, dark appearance, TalkBack | Pending device and build |
