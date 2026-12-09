# TestFlight owner steps

This page explains how to install and check the current iPhone build without a Mac or programming experience.

## Current status

- iOS version 1.0.0, build 14, was uploaded from EAS build `165f5c3d-313e-4273-8182-7de50eb533d8`. Apple reported upload `COMPLETE` and TestFlight `VALID` at 09:56 UTC on December 9, 2026; it is assigned to internal Family and ready for the internal tester.
- Build 14 contains the Study-home redesign, the Journal archive, and the migration that adds archive fields while preserving existing entries. It was built from source commit `e9f824c63309`.
- Build 14 is assigned to internal Family. External Family and Friends has no build 14, no external beta review is submitted, and nothing has been submitted for public App Store review.
- Build 13 is the previous valid internal build. You can install build 14 now from the internal Family invitation and start the checks below.

## First: update your iPhone safely

1. On the iPhone, open TestFlight. Install TestFlight from the App Store if it is not already there.
2. Make sure TestFlight is signed in with the Apple Account that is already an internal tester for Learn About Jainism.
3. Open Learn About Jainism in TestFlight and install/update to version 1.0.0, build 14. If build 14 is not visible, pull down to refresh the TestFlight list, close and reopen TestFlight, and check again later.
4. Do not delete Learn About Jainism first. Journal entries are stored on the phone. Updating in place lets us check that the new database structure keeps your existing entries. Deleting and reinstalling may erase them and would skip the migration check.
5. Confirm the app page says build 14 before beginning. Stop and send feedback if it shows a different build.

## Check the revised Study screen first

Confirm the TestFlight app page says 1.0.0 (14). In Learn About Jainism:

1. On Study, check that the featured path title appears once and the first topic links are visible inside the same guided-start area.
2. Open each visible topic and return; confirm the same Study position is easy to find again.
3. Open the full guided path and compare its topic count with the visible preview.
4. Use **Browse all topics** and confirm it opens the Library.
5. Try dark appearance and larger text. Check that titles wrap, controls remain visible, and the page still reads in a clear order.

If the topic links still appear missing, take a screenshot with personal information out of view and send it through TestFlight feedback.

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

It is fine to stop after any step. To report a problem, use TestFlight → Send Beta Feedback. Include the device model, iOS version, build 14, screen, what you tapped, what happened, and what you expected. Do not include passwords, verification codes, account details, or private journal text.

## Getting the build onto the 2018 iPad

The iPad uses a different Apple Account from the internal Family tester. It cannot use the internal invite unless that account is added to the developer team, which is not necessary for this plan.

After the iPhone check:

1. An App Store Connect Account Holder, Admin, or App Manager opens the existing external Family and Friends group and assigns build 14.
2. That authorized role submits the build for TestFlight Beta App Review and supplies the prepared tester instructions.
3. Wait for Apple's approval. An uploaded or VALID build is not yet available to external testers until this step is approved.
4. Open the invitation on the iPad using its own Apple Account, accept it, install TestFlight, and install Learn About Jainism build 14.
5. Check the year/month layout, large text, portrait and landscape, navigation, VoiceOver if comfortable, and that existing local entries are preserved if there are any.

The iPad can run the same iPad-native app; a 13-inch iPad is not required. The app's current minimum is iOS/iPadOS 16.4. The iPad must be on a supported operating-system version and receive the approved external invitation.

## What to test note for external reviewers

> Please check that Journal is easy to reach and that you can browse entries by year and month, search, and reopen an entry after saving. If you start from a reflection question, check that it stays separate from your writing and is not added more than once. Try larger text and landscape on iPad if you can. Send feedback with your device model, operating-system version, build number, and the steps that caused the issue. Please do not include private journal writing.

The external group remains unassigned until an authorized owner completes the distribution steps above. Keep tester email addresses and private writing out of the repository.