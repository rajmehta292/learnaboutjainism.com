# Install the current iPhone build and share it for beta testing

This guide is for the app owner. TestFlight is Apple's private testing service. A TestFlight build is not the public App Store release.

## Current status

Checked December 3, 2026 (Pacific time):

- The current iOS candidate is **Learn About Jainism 1.0.0 (10)**. EAS signed it from source commit `e0fa40bb3f35`; the signed app was uploaded from this Windows computer with the Apple API key stored locally, outside the repository and Expo.
- Apple finished processing it and marked the build **VALID**. It is assigned to the existing internal **Family** group, so its current internal tester can install it now.
- It is **not** assigned to the external **Family and Friends** group and has **not** been submitted for TestFlight beta review. Build 9 is an older build and should not be used to check the current source.
- The latest status check reports no version 1.0.0 beta review currently in progress. The public App Store version remains a separate release step.
- The app supports iPad, with a minimum OS target of iOS/iPadOS 16.4. The 2018 iPad should be checked in **Settings → General → About → iPadOS Version**. No 13-inch iPad purchase is required to continue.

## What to do now: install build 10 on the iPhone

1. On the iPhone, install **TestFlight** from the App Store if it is not already installed.
2. Open TestFlight with the Apple Account that already has internal tester access to this app.
3. Open **Learn About Jainism** and tap **Install** or **Update**.
4. Open the build details and confirm the version is **1.0.0 (10)**. This number matters: feedback on build 9 would not verify the current source.
5. Follow the short checks in [the UI16 device checklist](UI16_DEVICE_CHECKLIST.md). You can skip any accessibility setting you are not comfortable changing. Restore any settings you changed.
6. If you find a problem, use **TestFlight → Send Beta Feedback**. Include the device model, iOS version, screen, action, and what you expected to happen. Do not include passwords, verification codes, private journal writing, or account details.

If the app does not appear, check that TestFlight is using the Apple Account already added as an internal tester. The internal group currently has the owner; the relatives do not need and should not be added to the App Store Connect team for this test.

## After the owner checks build 10

The owner should first confirm that the basic screens open, navigation works, and no blocking or data-loss issue appears. Then use this flow to offer the exact checked build to external testers:

1. Open [App Store Connect](https://appstoreconnect.apple.com/) and select **Apps → Learn About Jainism → TestFlight**.
2. Under **External Testing**, open the existing **Family and Friends** group.
3. Choose **Add Builds** and select **1.0.0 (10)**. Confirm it is still **VALID** and that it is the build checked on the iPhone.
4. Enter the **What to Test** notes below. Review the existing tester list before notifying anyone.
5. Choose **Submit for Review**. This asks Apple to review the beta for TestFlight; it does not submit the public App Store listing.
6. After Apple's beta approval, use **Notify Testers** if automatic notification was not selected. The existing external tester records can then accept Apple's TestFlight invitation on their own devices. They do not need paid developer memberships or App Store Connect access.

Apple requires an Account Holder, Admin, or App Manager to assign external groups and invite testers. The existing Developer-role API key is intentionally kept narrow: it can upload and read build status, but cannot perform these external-distribution actions. Do not create a broader API key just for this step; use the owner's signed-in App Store Connect page.

## Suggested “What to Test” notes

> Please try opening Library, expanding a subject, opening an article, and returning to the same place. Check how the app responds to larger text and dark appearance. In Reflect, choose “Write about this reflection”; confirm that the Journal shows the same reflection and adds it only after you tap the add button. If you choose to test reminders, they are optional and start off; you can turn them off after. Try opening an article that you previously loaded while offline. Please do not include private journal details in feedback. If something feels off, use TestFlight's “Send Beta Feedback” and include your device model and iOS/iPadOS version.

## Testing on the 2018 iPad

The iPad can use the same iPad-native app; no larger iPad is required. Because it uses a different Apple Account from the internal tester, it cannot install from the internal Family group without adding that account to the developer team. The external **Family and Friends** invitation is the appropriate route: after Apple approves build 10 for external TestFlight, open the invitation on the iPad, accept it, install TestFlight, and install **1.0.0 (10)**. Check large text, portrait/landscape layout, navigation, and VoiceOver if comfortable.

## Android status

There is no Android device or emulator available in the current Windows environment, and Android build 6 is older than the current source. Android needs a new signed build plus an Android phone or tester before equivalent device evidence can be recorded.

## Release boundary

This workflow covers TestFlight beta distribution only. Do not choose **Add for Review** on the App Store version here. Public store screenshots, declarations, privacy details, and the final app review are separate release requirements; see the [Apple release audit](APPLE_RELEASE_AUDIT.md).

Apple's instructions: [invite external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) and [add tester groups to a build](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-testers-to-builds/).
