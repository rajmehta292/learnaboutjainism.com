# TestFlight feedback log

## December 2, 2026 — build 4

App Store Connect showed two screenshot-feedback reports from the app owner on an iPhone running iOS 27.2.1. Personal contact information and device identifiers are intentionally omitted here.

### 1. Subject areas should open in place

**Request:** Tapping a subject such as Jainism Basics should expand the topic list smoothly on the same screen, and going back should preserve the user's place.

**Change made:** Build 8 expands/collapses subject areas inline with a short layout animation. It exposes expanded state to accessibility tools, respects the system's Reduce Motion setting, and enables Android's layout animation support where needed. Android hardware Back collapses the open subject. Article Back returns to the previous screen where possible, with a library fallback. Build 9 adds a visible, accessible **Close this subject** control at the end of an expanded list. No drag/swipe-to-close gesture is implemented or verified. React Native documents the Android flag and the current New Architecture behavior in its [LayoutAnimation guide](https://reactnative.dev/docs/layoutanimation).

**Still verify:** On build 9, open a subject, scroll, use the visible close control, open an article, return, and confirm the subject and scroll position persist. Also verify Reduce Motion behavior and VoiceOver/TalkBack labels. Decide from device testing whether a drag gesture would materially help; do not claim one exists. Current implementation evidence is code review plus type/lint checks; a physical-device check is still required.

### 2. Tab icons and bottom safe area

**Request:** Tab icons looked poor and the iOS home-indicator area overlapped/cut off the tab bar.

**Change made:** The tab bar uses platform-native symbol sets (SF Symbols on iOS, Material symbols on Android/web) and adds the device's bottom safe-area inset to its height and padding.

**Still verify:** Check iPhone with and without a home indicator, iPad, Android gesture navigation, and Android three-button navigation. Check focused/selected contrast, labels, tap target, and rotation.

## December 2, 2026 — build 5

A fresh App Store Connect feedback pull on December 3 found three additional screenshot reports for build 5 on an iPhone running iOS 27.2.1. These were not in the earlier hand-written log. Apple returned five screenshot reports total across builds 4 and 5, and no crash-feedback reports. A further read-only pull at 12:31 UTC confirmed the same five screenshot reports; a new read-only pull after build 9 uploaded again returned those same five reports and no crash reports. The report text and attached screenshots were reviewed privately; no raw files, device identifiers, or tester contact fields are stored in Git.

### 3. Remove the large frame around the home introduction

**Request:** The “Learn About Jainism” home introduction felt boxed in.

**Change made:** The home introduction is now open on the page with typographic hierarchy and a text-style library link. The main reading paths also use open rows with separators rather than separate outlined cards.

**Still verify:** Compare the home screen on iPhone and iPad, check the library link's contrast and touch target, and confirm the open layout remains clear with large text.

### 4. Remove the outer box around topic lists

**Request:** Expanded and browsed topics should not sit inside a heavy outlined panel.

**Change made:** Library categories and topic collections now flow on the page with subtle separators. Expanded topics no longer repeat the category name under every title.

**Still verify:** Check long and short topic titles, expanded lists, search results, and screen-reader grouping on both platforms.

### 5. Keep each topic arrow beside its title

**Request:** In build 5, the arrow appeared on a separate line, making the list feel dated and hard to scan.

**Change made:** Topic rows now use a trailing platform-native chevron, explicit full-width row layout, and flexible title text so the title and action stay in one row.

**Still verify:** On device, confirm long titles wrap within the text column while the chevron remains aligned at the far edge; check tap targets and VoiceOver/TalkBack announcement.

The three build 5 reports are implemented in signed iOS build 8 and carried forward in build 9. Apple marked build 9 `VALID` on December 3, 2026; install and verify the exact build before an owner selects it for external TestFlight review. The **Close this subject** control was added after build 8 and is included in build 9.

## December 4, 2026 — build 9

A new read-only App Store Connect pull found one additional screenshot-feedback report for build 9 on an iPhone running iOS 27.2.1. It includes two screenshots. The pull found six screenshot reports total across builds 4, 5, and 9, and no crash-feedback reports. The two new screenshots were reviewed from the local app-data folder; raw images and personal/device details are not committed.

### 6. Rework the expanded library and reading-path list

**Request:** The expanded Library still feels cramped. Topic arrows appear below titles instead of aligned at the trailing edge. Subject areas such as Jainism basics would benefit from a short description. The ordered topic list inside a reading path still looks like one old-fashioned outlined box.

**Screenshot evidence:** In the expanded Jainism basics list, the topic chevrons sit below the topic titles, consuming extra vertical space and making the rows hard to scan. The reading-path screenshot shows a single border enclosing the sequence, with step numbers positioned separately from topic rows.

**Response in current source:** Topic rows have a dedicated trailing icon area; reading-path steps use open numbered rows with light separators. The app's generated catalog excludes the ontology `purpose` field entirely because it is editorial planning language, not reader copy. Each collapsed subject now shows its topic count and first navigable topic, with the same information included in its accessibility label. This is navigation context, not a doctrinal summary. These are source changes only; no updated signed build has been tested on a device.

**Still verify:** The screenshots come from an iPhone, but corrected source must be checked at standard and accessibility text sizes on iPhone and iPad, with VoiceOver and Reduce Motion. New source is not in build 9; a later signed build will be needed to test these changes on hardware.

## How new feedback is handled

1. Read the report and attached screenshot in App Store Connect or the relevant feedback channel.
2. Record date, build, device/OS, behavior, expected result, and a privacy-safe summary here or in the backlog.
3. Remove names, email addresses, device identifiers, and journal/personal content from Git documentation.
4. Reproduce first, make the smallest complete fix, and add a regression check where practical.
5. Confirm with the reporter or on the same device class; mark unverified until evidence exists.
6. Include the fix in a versioned build and list the relevant test steps in TestFlight's “What to Test.”

The website feedback endpoint is separate from TestFlight screenshot feedback. Review both sources at each release; see [the release feedback inbox process](INFORMATION_REFRESH.md).

## Suggested TestFlight instructions for build 9

Build 9 is Apple `VALID`, assigned to the internal Family group, and has not been device-checked or submitted for external beta review. The latest read-only preflight reports no same-version beta review currently in progress. After the owner completes the checks in `TESTFLIGHT_OWNER_STEPS.md`, the Account Holder can paste this note and submit build 9 for external beta review.

> Please try expanding and closing a subject in Library, opening an article, and returning to the same place. Check that long topic titles stay beside their arrows and that the home and topic lists are easy to scan. In Reflect, choose “Write about this reflection”; confirm that Journal shows the same reflection and adds it only after you tap the add button. Try saving a private journal note, then close and reopen the app to confirm it stays on this device. Reminders start off: if you choose to test them, set a theme, days, and time, save, allow notifications, and then turn reminders off. Also try saving a topic and reopening an article already loaded while offline. Do not put personal journal details in feedback. If something feels off, use TestFlight’s “Send Beta Feedback” with your device model and iOS/iPadOS version.

The text describes only features that are in the current app. Add any new test instruction only after the corresponding feature exists in that build.
