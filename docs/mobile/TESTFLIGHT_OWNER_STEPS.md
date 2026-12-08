# TestFlight owner steps

This page explains how to install and check the current iPhone build without a Mac or programming experience.

## Current status

- iOS version 1.0.0, build 13, is Apple VALID and assigned to the internal Family group. Apple status was checked read-only on December 7, 2026 at 18:51 Pacific.
- Build 13 contains the Journal redesign and the migration that adds the new archive fields while preserving existing entries.
- The external Family and Friends group does not have build 13. No external beta review is submitted, and nothing has been submitted for public App Store review.
- Build 12 is an earlier valid internal build. Use build 13 for the Journal check.

## First: update your iPhone safely

1. On the iPhone, open TestFlight. Install TestFlight from the App Store if it is not already there.
2. Make sure TestFlight is signed in with the Apple Account that is already an internal tester for Learn About Jainism.
3. Open Learn About Jainism in TestFlight and install/update to version 1.0.0, build 13. If build 13 is not visible, pull down to refresh the TestFlight list, close and reopen TestFlight, and check again later.
4. Do not delete Learn About Jainism first. Journal entries are stored on the phone. Updating in place lets us check that the new database structure keeps your existing entries. Deleting and reinstalling may erase them and would skip the migration check.
5. Confirm the app page says build 13 before beginning. Stop and send feedback if it shows a different build.

## A short Journal check

Use existing entries if you have them. Do not share private journal writing in feedback.

1. Tap the new Journal destination in the bottom navigation. Confirm you can reach it directly without opening Reflect first.
2. Browse from a year into a month and its entries. Confirm familiar entries still appear and open with their writing intact.
3. If you have an entry created before today, check its month and date. Older entries are filed using the phone's current time zone because the earlier version did not save a time zone.
4. Open an entry, read it, then choose Edit entry. Change one harmless detail and save; confirm the saved entry is still easy to find from its year and month.
5. Open Reflect and use Write about this question. Confirm the question appears in its own section above a blank writing area. Remove and reattach it, or tap its action more than once; the question should never be copied into your writing.
6. Save a short, non-private test entry with and without a question. Confirm the app shows a clear saved result and takes you to the entry. Search for the test title, then delete only that test entry.
7. If you already have more than 50 entries, use Load older entries and check that entries do not repeat or disappear.
8. If useful, export a small test journal through the share sheet. Confirm the entry and attached question are in separate labeled sections. Cancel the share sheet if you do not want to send the file anywhere; the app keeps its own journal locally.
9. Background the app while an entry is open, then return. The screen should hide journal text while the app is away.
10. Try larger text, dark appearance, landscape on iPad when available, and VoiceOver if you already use it. Skip any setting you are uncomfortable changing.

It is fine to stop after any step. To report a problem, use TestFlight → Send Beta Feedback. Include the device model, iOS version, build 13, screen, what you tapped, what happened, and what you expected. Do not include passwords, verification codes, account details, or private journal text.

## Getting the build onto the 2018 iPad

The iPad uses a different Apple Account from the internal Family tester. It cannot use the internal invite unless that account is added to the developer team, which is not necessary for this plan.

After the iPhone check:

1. An App Store Connect Account Holder, Admin, or App Manager opens the existing external Family and Friends group and assigns build 13.
2. That authorized role submits the build for TestFlight Beta App Review and supplies the prepared tester instructions.
3. Wait for Apple's approval. An uploaded or VALID build is not yet available to external testers until this step is approved.
4. Open the invitation on the iPad using its own Apple Account, accept it, install TestFlight, and install Learn About Jainism build 13.
5. Check the year/month layout, large text, portrait and landscape, navigation, VoiceOver if comfortable, and that existing local entries are preserved if there are any.

The iPad can run the same iPad-native app; a 13-inch iPad is not required. The app's current minimum is iOS/iPadOS 16.4. The iPad must be on a supported operating-system version and receive the approved external invitation.

## What to test note for external reviewers

> Please check that Journal is easy to reach and that you can browse entries by year and month, search, and reopen an entry after saving. If you start from a reflection question, check that it stays separate from your writing and is not added more than once. Try larger text and landscape on iPad if you can. Send feedback with your device model, operating-system version, build number, and the steps that caused the issue. Please do not include private journal writing.

The external group remains unassigned until an authorized owner completes the distribution steps above. Keep tester email addresses and private writing out of the repository.