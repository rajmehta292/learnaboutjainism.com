# UI16: owner device check for iOS build 14

This is a plain-language checklist for checking the current iPhone build. It does not require a Mac, simulator, or programming experience.

## Current status

- Version 1.0.0, build 14, is Apple VALID and assigned to internal Family as of December 9, 2026 at 09:56 UTC.
- Build 14 contains the redesigned Study screen, redesigned Journal, and SQLite schema version 2 migration.
- The owner has not yet verified the migration or screens on a physical iPhone.
- Build 12 is an earlier valid internal build and does not contain the Journal redesign.
- The external Family and Friends group has no build 14; external beta review has not been submitted.
- See [the owner's TestFlight instructions](TESTFLIGHT_OWNER_STEPS.md) for the iPad route.

## Install without removing existing data

1. Open TestFlight on the iPhone using the Apple Account already included in the internal Family group.
2. Update Learn About Jainism to version 1.0.0, build 14.
3. Do not delete/reinstall the app first. Existing journal entries are stored locally, and in-place update is how we verify the database migration.
4. Confirm TestFlight lists build 14 before testing.

## Journal checks

| Area | What to try | What should happen |
| --- | --- | --- |
| Access | Tap Journal in the bottom navigation | The journal opens directly; Reflect is not a required gateway |
| Archive | Open a year, then a month, then an entry | Entries remain organized and easy to return to |
| Existing data | Open entries saved before build 14 | Titles and writing are preserved; no entries disappear |
| Reflection | From Reflect choose Write about this question | The question appears separately above a blank writing area |
| Duplicate prevention | Remove and reattach a question; tap its action more than once | The question is attached once and never inserted into the person's writing |
| Save and edit | Save a short non-private test entry, reopen it, edit, and save | A clear saved message appears; the entry remains findable in its month |
| Search | Search for a title and a phrase; try punctuation and non-English text if relevant | Matching entries appear; clearing search returns to the archive |
| Pagination | If there are over 50 entries, load older entries | There are no duplicates or missing entries |
| Export | Export a test entry with an attached question | Entry writing and question appear in separate sections; canceling share does not alter the journal |
| App switching | Background the app while Journal is visible and return | Journal text is hidden while the app is inactive |
| Accessibility | Try larger text, dark appearance, landscape, and VoiceOver if comfortable | Text and controls remain understandable and reachable |

Delete only a temporary test entry you created for this check. Do not use Delete all to test.

## Other devices and boundaries

- The 2018 iPad uses a separate Apple Account. It can receive build 14 through the existing external Family and Friends group after an authorized App Store Connect role assigns the build and Apple approves its beta review.
- A 13-inch iPad is not required. Check that the iPad can run iOS/iPadOS 16.4 or later and accept the external TestFlight invitation.
- Android has no current build containing this redesign. Do not use Android build 6 as evidence for these changes.
- A web page or Expo export does not prove native device rendering, database migration, screen reader, backup, or share sheet behavior.

## Results record

After checking, write down the device model, OS version, app build, and short result in TestFlight feedback or the release tracker. Do not commit tester email addresses, account details, credentials, or private journal text.

| Device / OS | Build | Result |
| --- | --- | --- |
| Owner iPhone | 1.0.0 (14) | Ready for owner install; Study and migration check pending |
| 2018 iPad | 1.0.0 (14) | Pending iPhone review, external group assignment, and beta approval |
| Android phone/tablet | New build needed | Pending a current build and device |\n