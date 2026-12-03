# Get the current iOS build to external TestFlight testers

This guide is for the Apple Account Holder using the existing Apple account. External testers do **not** need App Store Connect access. They accept Apple's TestFlight invitation and use the free TestFlight app on an iPhone or iPad.

## What is ready

- iOS app version: 1.0.0, build 8 is the current candidate. Apple marked the upload `VALID` and assigned it to the internal Family group on December 3, 2026.
- External tester group `Family and Friends` already exists and has two tester records.
- Apple's Developer-role API key can upload builds and read status, but Apple requires the Account Holder, Admin, or App Manager role to attach tester groups to builds and invite external testers. No key has been broadened.
- Build 8 includes the latest visual fixes and the optional on-device reflection reminders. It needs physical-device checks before the owner sends it to external testers.

## Steps in App Store Connect

1. Open [App Store Connect](https://appstoreconnect.apple.com/) and sign in with the Apple account that owns Learn About Jainism.
2. Choose **Apps** → **Learn About Jainism** → **TestFlight**.
3. Under **External Testing**, open **Family and Friends**.
4. Refresh the live status with `npm run mobile:status -- --apple` and `npm run mobile:beta:check`. Confirm build 8 is still `VALID` and available.
5. Check the review state for build 4 before attaching/submitting build 8. The latest check found build 4 in **Waiting for Review**. Apple permits only one build of an app version in TestFlight review at a time. Let build 4's review finish first; do not submit build 8 while build 4 is **Waiting for Review** or **In Review**.
6. Before inviting the two testers, install build 8 through the internal Family group and complete the device checks. If a defect is found, fix it and build a newer candidate.
7. When the owner is ready, open **External Testing** → **Family and Friends**, choose **Add Builds**, and select the latest build that is both `VALID` and has passed device checks. Use build 8 only if it still meets those conditions.
8. In **What to Test**, paste the text below. Leave **Automatically notify testers** selected if you want Apple to notify the two existing testers after approval.
9. Choose **Submit Review**. This sends the beta build and its test information to TestFlight App Review; it does not submit the public App Store version.
10. Wait for Apple's email/status. After approval, testers can accept the TestFlight invitation and install the build. If you did not enable automatic notifications, choose **Notify Testers**.

## What to Test text

> Please try expanding and collapsing subject areas in Library. Open a topic, go back, and check that the list keeps your place. Check that topic titles and arrows stay aligned and that the home and topic lists are easy to scan. On Reflect, reminders should start off. Choose a theme, days, and a time, save the schedule, confirm the notification permission prompt, then turn reminders off. Also try saving a topic and reopening an article you have already loaded while offline. Your device may delay or suppress notifications. If something feels off, send TestFlight feedback with your device model and iOS version.

## What each tester does

1. The person receives Apple's invitation or TestFlight availability email.
2. On the iPhone or iPad they will use, they install **TestFlight** from the App Store.
3. They open the invitation on that device and choose **Accept**, then **Install** or **Update**.
4. They open Learn About Jainism and try the steps above. If they use TestFlight's **Send Beta Feedback**, the report returns to App Store Connect for the app owner to review.

The invitation is tied to each tester's Apple Account on their device, which may be different from the email address used for the invitation. The tester should open the invitation on the device and follow Apple's prompt. They do not share an Apple password or verification code with the app owner.

## Important boundary

This workflow changes only TestFlight beta distribution. Do not choose **Add for Review** on the App Store version here; the public listing still has separate screenshot and declaration work. See the [Apple release audit](APPLE_RELEASE_AUDIT.md) before any public App Store submission.

Apple's current guidance: [invite external testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers/) and [add tester groups to a build](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-testers-to-builds/). Both pages specify the required role for these actions.
