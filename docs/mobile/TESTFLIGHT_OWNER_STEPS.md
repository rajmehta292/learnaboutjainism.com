# Install the current iPhone build and share it for beta testing

This guide is for the app owner. TestFlight is Apple's private testing service. A TestFlight build is not the public App Store release.

## Current status

Checked December 4, 2026 at 10:57 UTC (02:57 Pacific):

- The latest source candidate is **Learn About Jainism 1.0.0 (12)**. EAS signed it from source commit `643622c080034667aa027ffa0a890320af53bee6` (build ID `c5f4f676-69be-4848-9ca7-d3a7e2aa0712`). The signed app was uploaded directly from this Windows computer with the Apple API key stored locally, outside the repository and Expo.
- Apple reports upload **COMPLETE**, TestFlight **VALID**, and assignment to the existing internal **Family** group. You can install build 12 from TestFlight now.
- Build 12 contains all 15 Program 3 source cycles as well as the six build 10 feedback fixes. It is **not** assigned to the external **Family and Friends** group and has **not** been submitted for TestFlight beta review. The new “What to Test” note is prepared below but was not saved in App Store Connect during the direct upload.
- The latest status check reports no version 1.0.0 beta review currently in progress. The public App Store version remains a separate release step.
- The app supports iPad, with a minimum OS target of iOS/iPadOS 16.4. The 2018 iPad should be checked in **Settings → General → About → iPadOS Version**. No 13-inch iPad purchase is required to continue.

## What to do now: install build 12 on your iPhone

1. On the iPhone, install **TestFlight** from the App Store if it is not already installed. Sign into TestFlight with the Apple Account that is already an internal tester.
2. Open **Learn About Jainism**, update to **1.0.0 (12)**, and confirm the build number before testing.
3. Follow [the device checklist](UI16_DEVICE_CHECKLIST.md). You can skip any accessibility setting you are not comfortable changing. Restore any settings you changed.
4. If you find a problem, use **TestFlight → Send Beta Feedback**. Include the device model, iOS version, screen, action, and what you expected to happen. Do not include passwords, verification codes, private journal writing, or account details.

If the app does not appear, check that TestFlight is using the Apple Account already added as an internal tester. The internal group currently has the owner; the relatives do not need and should not be added to the App Store Connect team for this test.

## After the owner checks build 12

The owner should first confirm that the basic screens open, navigation works, and no blocking or data-loss issue appears. Then use this flow to offer the exact checked build to external testers:

1. Open [App Store Connect](https://appstoreconnect.apple.com/) and select **Apps → Learn About Jainism → TestFlight**.
2. Under **External Testing**, open the existing **Family and Friends** group.
3. Choose **Add Builds** and select **1.0.0 (12)**. Confirm it is **VALID** and that it is the exact build checked on the iPhone.
4. Enter the **What to Test** notes below. Review the existing tester list before notifying anyone.
5. Choose **Submit for Review**. This asks Apple to review the beta for TestFlight; it does not submit the public App Store listing.
6. After Apple's beta approval, use **Notify Testers** if automatic notification was not selected. The existing external tester records can then accept Apple's TestFlight invitation on their own devices. They do not need paid developer memberships or App Store Connect access.

Apple requires an Account Holder, Admin, or App Manager to assign external groups and invite testers. The existing Developer-role API key is intentionally kept narrow: it can upload and read build status, but cannot perform these external-distribution actions. Do not create a broader API key just for this step; use the owner's signed-in App Store Connect page.

## Suggested “What to Test” notes

> Please check topic arrows and long titles, automatic Library section closing, Reflect prompt choices and theme layout, and the practice reminder explanation. Also try opening a topic that has been saved on this device while offline; confirm the copy stays readable and the app says it may be out of date. If you already have more than 50 journal entries, try loading older entries and check that the list has no duplicates or gaps. Please do not create private journal data just for this test. Send feedback with your device model, iOS/iPadOS version, and the steps that caused the issue; do not include private journal text.

## Testing on the 2018 iPad

The iPad can use the same iPad-native app; no larger iPad is required. Because it uses a different Apple Account from the internal tester, it cannot install from the internal Family group without adding that account to the developer team. The external **Family and Friends** invitation is the appropriate route: after the owner checks build 12 on iPhone, the Account Holder can submit it for external TestFlight review. After Apple approves it, open the invitation on the iPad, accept it, install TestFlight, and install **1.0.0 (12)**. Check large text, portrait/landscape layout, navigation, offline topics, and VoiceOver if comfortable.

## Android status

There is no Android device or emulator available in the current Windows environment, and Android build 6 is older than the current source. Android needs a new signed build plus an Android phone or tester before equivalent device evidence can be recorded.

## Release boundary

This workflow covers TestFlight beta distribution only. Do not choose **Add for Review** on the App Store version here. Public store screenshots, declarations, privacy details, and the final app review are separate release requirements; see the [Apple release audit](APPLE_RELEASE_AUDIT.md).

Apple's instructions: [invite external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) and [add tester groups to a build](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-testers-to-builds/).
