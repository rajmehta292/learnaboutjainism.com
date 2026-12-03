# Get the current iOS build to external TestFlight testers

This guide is for the Apple Account Holder using the existing Apple account. External testers do **not** need App Store Connect access. They accept Apple's TestFlight invitation and use the free TestFlight app on an iPhone or iPad.

## What is ready (checked December 3, 2026 at 19:37 UTC)

- iOS app version: 1.0.0, build 9 is the current source-matched candidate. Apple marked its upload `COMPLETE` and its TestFlight build `VALID`; the latest read-only check confirms it is assigned to the internal Family group.
- Build 9 was built from Git commit `7230b8e86f8f8f34e0f963b3a46d25218e0125dc`. Its signed IPA stays outside Git in the protected local Builds folder; its SHA-256 is recorded in `RELEASE_TRACKER.csv`.
- External tester group `Family and Friends` already exists and has two tester records.
- Apple's Developer-role API key can upload builds and read status, but Apple requires the Account Holder, Admin, or App Manager role to attach tester groups to builds and invite external testers. No key has been broadened.
- Build 9 includes the updated Library interactions, optional local reminders, private on-device journal, and the explicit Reflect-to-Journal handoff. It still needs a real iPhone/iPad device check before it is offered externally.
- The build supports iPhone and iPad and requires iOS/iPadOS 16.4 or later. Check **Settings → General → About → iPadOS Version** on the 2018 iPad; no 13-inch iPad is needed. Because that iPad uses a different Apple Account, it will receive the build through the external invite after Apple approves the beta; it is not part of the current internal Family group.
- The latest read-only beta preflight reports no same-version build currently in `WAITING_FOR_REVIEW` or `IN_REVIEW`; the earlier queue blocker has cleared. Build 9 still needs the owner's iPhone checks before it is assigned and submitted for external beta review.

## Install build 9 on Raj's iPhone now

1. Install **TestFlight** from the App Store if it is not already on the iPhone.
2. Open TestFlight using the Apple Account already added as the app's internal tester. This is the account used for the existing internal Family group; no other person needs App Store Connect access.
3. Open **Learn About Jainism**. Build 9 should appear as an update or as an installable build. Tap **Update** or **Install**.
4. If build 9 does not appear, refresh the TestFlight list, then verify that the iPhone's TestFlight account is the same internal tester who accepted the earlier invitation. The latest status check already shows build 9 assigned to internal Family.
5. Check the app's TestFlight build details to confirm **1.0.0 (9)** before testing.

The internal and external groups have different access rules. Internal Family currently gives the Account Holder access. The two relatives do not need that account role: they will use the separate external Family and Friends group after Apple approves an external build.

## Steps in App Store Connect

1. Open [App Store Connect](https://appstoreconnect.apple.com/) and sign in with the Apple account that owns Learn About Jainism.
2. Choose **Apps** → **Learn About Jainism** → **TestFlight**.
3. Under **External Testing**, open **Family and Friends**.
4. Refresh the live status with `npm run mobile:status -- --apple --eas` and `npm run mobile:beta:check`. At the latest check, build 9 was `VALID` and assigned only to internal Family; no same-version review was reported in progress.
5. Apple permits only one same-version build in beta review at a time. Recheck the status immediately before submission; if another version 1.0.0 review has entered **Waiting for Review** or **In Review**, wait for it to finish.
6. Before offering build 9 externally, install the exact build on Raj's iPhone and complete the checks possible there. If a defect is found, fix it and build a newer candidate. The 2018 iPad is eligible when it runs iPadOS 16.4 or later, but its separate Apple Account cannot access the internal Family build; check it as soon as Apple approves the external beta and the invitation reaches that device.
7. Once device checks pass, open **External Testing** → **Family and Friends** and choose **Add Builds**. Select build 9 only if it is still `VALID` and the checked build has passed those device checks.
8. In **What to Test**, paste the current text below. Keep **Automatically notify testers** selected if you want Apple to notify the two existing external tester records after approval.
9. Choose **Submit Review**. This sends the beta build and test information to TestFlight App Review; it does not submit the public App Store version.
10. After Apple approves it, the two external testers can use the invitation Apple sends, or the owner can choose **Notify Testers** if automatic notifications were off. Their emails are external TestFlight invites; neither person needs a paid Apple Developer membership or App Store Connect access.

## What to Test text

> Please try expanding and closing a subject in Library, opening an article, and returning to the same place. Check that long topic titles stay beside their arrows. In Reflect, choose “Write about this reflection”; confirm that the Journal shows the same reflection and adds it only after you tap the add button. Try writing and saving a private journal note, then close and reopen the app to confirm it remains on this device. Reminders start off: if you choose to test them, set a theme, days, and time, save, allow notifications, and then turn reminders off. Also try saving a topic and reopening an article already loaded while offline. Do not write private journal details in tester comments. If something feels off, use TestFlight’s “Send Beta Feedback” with your device model and iOS/iPadOS version.

## Device checks for the owner and external testers

- Confirm the installed version is 1.0.0 (9) in TestFlight's build details.
- On the owner's iPhone before external review, open and close a Library subject, read a topic, go back, and verify the prior place and scroll position. Repeat the layout and scroll check on the iPad after the external invitation is approved.
- On Reflect: follow a reflection into Journal; verify the displayed prompt matches and is not copied into the draft until the add button is tapped.
- Save a short journal note, force-close and reopen the app, then verify the note remains. Confirm the hide/clear controls and privacy explanation are understandable. Do not enter sensitive personal details for this check.
- If testing local reminders, keep the notification text general, verify permission is requested only after the person opts in and saves, then disable the schedule and confirm it is removed. Notifications can be delayed by iOS/iPadOS settings.
- Test an already-cached article in Airplane Mode; restore connectivity afterward.
- Check larger text, VoiceOver, and Reduce Motion where available. Record device and OS version in feedback, but omit private journal text and account credentials.

## What each tester does

1. The person receives Apple's invitation or TestFlight availability email.
2. On the iPhone or iPad they will use, they install **TestFlight** from the App Store.
3. They open the invitation on that device and choose **Accept**, then **Install** or **Update**.
4. They open Learn About Jainism and try the steps above. If they use TestFlight's **Send Beta Feedback**, the report returns to App Store Connect for the app owner to review.

The invitation is tied to each tester's Apple Account on their device, which may be different from the email address used for the invitation. The tester should open the invitation on the device and follow Apple's prompt. They do not share an Apple password or verification code with the app owner.

## Important boundary

This workflow changes only TestFlight beta distribution. Do not choose **Add for Review** on the App Store version here; the public listing still has separate screenshot and declaration work. See the [Apple release audit](APPLE_RELEASE_AUDIT.md) before any public App Store submission.

Apple's current guidance: [invite external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) and [add tester groups to a build](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-testers-to-builds/). Both pages specify the required role for these actions.
