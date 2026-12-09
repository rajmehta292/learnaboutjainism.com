# TestFlight feedback log

## Latest TestFlight feedback pull — December 9, 2026

The read-only feedback command returned 13 screenshot reports across builds 4, 5, 9, 10, and 13, and no crash reports. The newest report is on build 13 and concerns the Study home screen. The screenshot and privacy-safe summary are recorded below; the report itself and image stay in App Store Connect/local user data and are not copied into Git.

The December 9, 2026 09:56 UTC App Store Connect refresh reports build 14 upload COMPLETE and TestFlight VALID, assigned to internal Family. EAS build `165f5c3d-313e-4273-8182-7de50eb533d8` is FINISHED from source commit `e9f824c63309`. Family and Friends has no build 14; no external beta review has been submitted. The Study redesign is now available to the internal tester, but device verification remains pending.

## December 9, 2026 — build 13 Study home

**Feedback summary:** The reader says the Study page feels visually weak and confusing. The first section suggests individual topics can be opened directly, but the screenshot shows no topic links; the repeated reading-path title and several similarly weighted labels make the page feel uninviting.

**Screenshot observations:** “Jainism: the basics” appears as both the section title and path-card title; the route description and open action repeat the same idea; “Or open one topic” appears above an empty visible area; other reading paths continue as large, similarly styled cards. The screen uses dark appearance. No tester contact details, report identifiers, journal text, or image files are included in this repository.

**Source comparison:** The generated first path currently references five topic IDs, all five resolve in the bundled catalog, and the source only renders the preview heading when resolved topics exist. This does not explain the empty area in the build 13 screenshot. Treat it as a source/native-build rendering discrepancy until the revised candidate is checked on the same device class.

**Response in source:** Cycle 17 simplifies the Study hierarchy, shows up to three topic links within one guided-start group, removes the duplicate title/empty-heading pattern, and makes the full-library choice explicit. If the local catalog cannot resolve preview topics, the screen shows a clear Library route instead of an empty heading. Secondary paths are compact, scannable choices. The content descriptions and route order remain unchanged.

**Verification boundary:** Mobile lint, TypeScript, and catalog-consistency checks pass; Expo export succeeds for iOS, Android, and web. Build 14 includes the redesign and is VALID in internal Family. Native rendering, dark-mode contrast, Dynamic Type wrapping, iPad layout, and link activation remain unverified until the owner installs and checks this exact build.

## Latest App Store status refresh — December 9, 2026

The December 9 09:56 UTC read-only check reports build 14 upload COMPLETE, TestFlight VALID, and assigned to internal Family. Family and Friends has no build 14; no beta review or public App Store submission has been made.

## Previous App Store status refresh — December 7, 2026

A read-only App Store Connect check at 18:51 Pacific reports iOS 1.0.0 build 13 upload COMPLETE and TestFlight VALID, assigned to internal Family. External Family and Friends has no build 13; build 13 has not been submitted for external beta review. No same-version review was reported in progress on that date. This status read preceded the December 9 build 13 screenshot report above.

## Read-only status refresh — December 4, 2026

The latest TestFlight feedback read returned the same 12 screenshot reports across builds 4, 5, 9, and 10, no crash reports, and no build 11 reports. The six build 10 themes are fixed in build 11 and carried forward in build 12. A new build 12 was signed from the completed Program 3 source and uploaded directly to Apple with the local API key. Apple's 10:57 UTC status showed upload `COMPLETE`, TestFlight `VALID`, and assignment to internal Family. The owner can now install build 12. No UI fix is device-verified until the owner completes the iPhone check; there are no feedback reports yet on builds 11 or 12.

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

**Response in current source:** Topic rows have a dedicated trailing icon area; reading-path steps use open numbered rows with light separators. The app's generated catalog excludes the ontology `purpose` field entirely because it is editorial planning language, not reader copy. Each collapsed subject shows its topic count and first navigable topic, with the same information included in its accessibility label. This is navigation context, not a doctrinal summary. These refinements were included in build 10. Two further arrow reports on build 10 proved that the old flexible row still failed in native rendering, so build 11 moves the arrow into a fixed trailing slot and reserves title space; build 12 carries that forward. The suggestion for short subject descriptions remains open and is tracked as `CONTENT-003` in `PRODUCT_BACKLOG.csv`; each description needs verified source content and Jain-reader review before it is shown.

**Still verify:** Check build 12 at standard and accessibility text sizes on iPhone and iPad, with VoiceOver and Reduce Motion. Build 12 is available to the existing internal iPhone tester through Family. iPad testing requires the external TestFlight route because it uses a different Apple Account.

## December 4, 2026 — six new reports on build 10

A fresh, read-only App Store Connect pull found six additional screenshot-feedback reports for build 10 and no crash reports. I reviewed the submitted screenshots privately. Two reports concern the same repeated arrow layout; the other four identify separate behavior or copy issues. The screenshots also show that selected-theme supporting text is difficult to read. No names, emails, Apple report identifiers, device identifiers, or raw images are stored here.

### 7. Keep the topic arrow beside every topic title

**Request and evidence:** Two build 10 reports show a topic's trailing arrow on a new line in the expanded Library and the “Read in this order” path. This remained broken despite the prior shared-row flex styling.

**Response in source:** The topic action is now an absolutely anchored 44-point trailing slot. The title column has reserved space to wrap independently. Search results, saved items, Study links, expanded Library subjects, and path rows all use this shared component. A pure layout contract now verifies the reserved width and fixed trailing placement.

**Verification boundary:** Mobile unit, lint/type, Expo export, and website build checks pass. Native rendering has not yet been checked on a new TestFlight build; the source fix is not yet claimed as device-verified.

### 8. Close a Library subject after moving to the next subject

**Request:** Scrolling through and past an expanded subject should close it automatically; the visible “Close this subject” control is unwanted.

**Response in source:** The visible close row has been removed. When the next subject reaches the top of the viewport, the expanded list closes and the scroll position is adjusted by the removed content height. Tapping the open subject header and Android Back remain available. A small model tests the scroll threshold and offset compensation.

**Verification boundary:** Automatic closure and position preservation still need an iPhone check at standard and larger text; Android Back and TalkBack also need Android-device verification.

### 9. Let a reader choose among prompts

**Request:** The Reflect screen should offer a choice of several prompts.

**Response in source:** A “Choose another prompt” control cycles through existing source-linked contemporary reflections within the selected themes. Clearing every theme includes the full five-prompt pool. The selected question opens the new-entry route by its fixed prompt ID and is stored separately from the person's writing. No new doctrinal claims or unsourced ritual directions were added.

**Verification boundary:** The selection is currently a screen-level choice, not an account-synced or permanently saved preference. Jain-reader review of all prompt wording/translations remains open.

### 10. Keep theme selection from shifting the page

**Request and evidence:** Selecting a theme moved the page unexpectedly. In source, unsaved theme choices changed the prompt card rendered above the theme controls; the optional practice summary also appeared above them.

**Response in source:** Theme controls now precede their theme-filtered prompt preview, so a selection changes content below the controls rather than replacing content above them. The separate practice summary was removed; the choice and optional name stay within the reminder controls. Study and Reflect now use the same “no theme selected means all five themes” behavior.

**Verification boundary:** The structure and state behavior pass code checks; on-device scroll anchoring still needs verification at standard and large text.

### 11. Make the selected theme readable

**Request and evidence:** The submitted selected-theme card has supporting text with low contrast against the selected accent background.

**Response in source:** Both title and description now use the semantic selected foreground. A regression check verifies normal-text contrast is at least 4.5:1 for the current light and dark palettes. Measured ratios are 6.25:1 light and 8.84:1 dark.

**Verification boundary:** Unit contrast is not a substitute for checking actual system appearance, high-contrast settings, or the signed build.

### 12. Explain the practical role of the practice area

**Request:** The theme/practice area felt unclear and too vague; readers want help organizing a practice they actually follow.

**Response in source:** The page now distinguishes the reflection theme choices from a single user-chosen local practice reminder. The reminder asks for an optional name and uses the person's selected days/time; it says plainly that the app does not prescribe a ritual or duration. The practice name stays on device and is not used in notification text.

**Scope limit:** This pass remains a reminder, not a ritual guide, timer, practice tracker, or multi-routine planner. Additional planning needs Jain-reader research and an explicit data/scheduling design before implementation.

**Later source clarification:** The daily prompt reminder is an explicit choice, separate from prompt themes and the single optional personal-practice reminder. Both types share one schedule, and notifications remain generic. This source change is not in build 11; it is included in build 12, now available in internal Family. It does not expand into multi-routine planning without Jain-reader review.

**Later setup clarification:** The current source now presents the screen in three steps: choose prompt themes, optionally show a card on Study, and separately enable phone reminders. It says that changing the Study switch saves that display choice immediately, while the reminder permission check happens only after reminders are enabled and the reader saves. This is beyond build 11 and is included in build 12, now available in internal Family.

**Current status:** All six build 10 report themes have source-level responses, first included in valid internal build 11 and carried into build 12. Build 12 is EAS `FINISHED`, Apple upload `COMPLETE`, and TestFlight `VALID` in internal Family. No report is marked device-verified until the owner installs and checks this exact build.

## How new feedback is handled

1. Read the report and attached screenshot in App Store Connect or the relevant feedback channel.
2. Record date, build, device/OS, behavior, expected result, and a privacy-safe summary here or in the backlog.
3. Remove names, email addresses, device identifiers, and journal/personal content from Git documentation.
4. Reproduce first, make the smallest complete fix, and add a regression check where practical.
5. Confirm with the reporter or on the same device class; mark unverified until evidence exists.
6. Include the fix in a versioned build and list the relevant test steps in TestFlight's “What to Test.”

The website feedback endpoint is separate from TestFlight screenshot feedback. Review both sources at each release; see [the release feedback inbox process](INFORMATION_REFRESH.md).

## Current iOS source candidate: 1.0.0 (12)

EAS build `c5f4f676-69be-4848-9ca7-d3a7e2aa0712` finished from source commit `643622c080034667aa027ffa0a890320af53bee6`. The signed IPA is 17,499,849 bytes with SHA-256 `0e161dead110b93bf3a5a7f35b80b45624866b699ea3667c699cf3a11fffe102`; it remains outside Git. Apple's 10:57 UTC read reported upload `COMPLETE`, TestFlight `VALID`, and assignment to internal Family; the external group still has no build 12. Build 12 contains the six build 10 responses plus Program 3 cycles 1–15. No beta review has been submitted. The prepared build-specific test instructions are in [`TESTFLIGHT_OWNER_STEPS.md`](TESTFLIGHT_OWNER_STEPS.md).

Build 12 is `VALID` and assigned to internal Family. Install that exact build and complete the device check before claiming the later source changes passed TestFlight device testing. The upload key can upload and read status but does not assign testing groups.

Use the build-specific **What to Test** note in [`TESTFLIGHT_OWNER_STEPS.md`](TESTFLIGHT_OWNER_STEPS.md). These instructions are documented for the owner to enter in App Store Connect; the direct local upload did not save them.

The text describes only features that are in the current app. Add any new test instruction only after the corresponding feature exists in that build.

## December 7, 2026 — owner-observed journal usability issues

The owner reported that Journal was difficult to find and that the writing/reflection flow was confusing. The reported issues were: the editor appeared before the archive, saved entries were hard to revisit, the purpose of a reflection action was unclear, and tapping it inserted the question into the bottom of the writing without clear confirmation or reliable duplicate prevention. The December 4 read-only App Store Connect pull had no new build 11 or 12 screenshot reports; this is product feedback from the owner, not a newly retrieved App Store Connect report.

**Response in working source:** Journal is now a direct bottom-navigation destination. Archive navigation is year → month → entry; search and label filters work across local entry summaries. New entry, saved detail, and edit screens are separate. Reflection questions are stored in nullable prompt fields beside the writing and appear above it; one optional question can be attached to an entry, removed, or replaced. Saving opens the detail view with an explicit result. List queries load short excerpts, not whole writing bodies. Existing rows are preserved by an additive SQLite schema migration.

**Verification boundary:** mobile TypeScript and lint checks pass. EAS build bfc65915-3cdd-453b-83c7-699e1e7a082f is Apple VALID and assigned to internal Family per the December 7 18:51 Pacific read-only check. The owner has not yet installed it or verified behavior on a device or against populated schema-v1 data. Android has no build with the redesign yet. Do not report device verification until those checks are complete.
