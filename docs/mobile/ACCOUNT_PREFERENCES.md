# Website reading-path choices

## What a reader can do

A signed-in reader can choose up to three learning paths to highlight on the website account page. The six choices match the paths on the public “Start here” page. The reader can change the choices or clear them at any time.

The app stores only stable path IDs, such as `soul-and-karma`. The site shows the translated path name in the language the reader is viewing. It does not store a second copy of the translated title or description.

These choices mean “I want to learn about this.” They do not prove a person's Jain identity, beliefs, community, vows, or daily practice. The site does not guess the choices from reading history, notes, or saved articles. Choices are private to the signed-in account and are not used for public profiles, scores, reminders, or marketing.

## Where the information lives

- The website account page displays and edits the choices.
- The Pages Function at `functions/api/account/preferences.js` requires a signed-in reader for every operation.
- The D1 database stores one JSON list of allowed path IDs for each account. The table has a foreign key to the reader account, and deleting the account deletes the preference row.
- The mobile app does not read or sync these choices. Mobile reminders and journal entries remain on that device.
- The privacy page explains these account choices. It must be deployed with the account feature.

The server checks that write requests come from the same website origin, accepts JSON only, limits the request size, validates every ID against a fixed allowlist, and allows no more than three choices. It uses bound SQL parameters rather than combining user text into SQL. If the preferences service is unavailable, the rest of the account page remains available and preference editing is disabled so a failed read cannot accidentally erase saved choices.

## Database change and release order

`functions/migrations/0003_reader_preferences.sql` adds one table without changing existing account, note, or reading records. The migration passed a local SQLite check for schema creation, JSON validity, insert/read, and account-delete cascade. A read-only check of the production D1 schema on December 3, 2026 found no `reader_preferences` table. The production database was not modified, and this source change has not been deployed. Do not describe the feature as available until both steps are complete.

Before release:

1. Check the live D1 database and migration history using the exact `LIBRARY_DB` attached to the `learnaboutjainism` Pages project.
2. If migration `0003_reader_preferences.sql` is not recorded, apply that additive migration to the production database using the project's normal D1 migration process. Do not recreate, import, or reset the database.
3. Deploy the reviewed website source, including the localized account and privacy copy.
4. Sign in with the owner account and check that choices load, save, survive a reload, change, and clear. Confirm website reading history and notes still load.
5. Check that account deletion removes the preference row, and confirm the account page gives a clear message if preferences cannot be loaded.
6. Record the deployment and migration evidence in the release tracker. Keep raw account rows, email addresses, credentials, and screenshots out of Git.

The safe order is migration first, then code. This keeps the currently deployed account-deletion endpoint from encountering a missing table once the new endpoint ships. The migration only adds a table; it does not move or rewrite existing reader data.

## Later: mobile sign-in and sync

This website feature is not a mobile account system. Do not add mobile sign-in just to reuse it. A later mobile sync proposal needs its own decision about native sign-in, which preferences sync, offline conflict handling, account deletion, data retention, accessibility, and store privacy declarations. Journal entries and personal notes stay local unless a reader separately opts in after a clear explanation.

## Plain-language terms

- **Path ID:** a short internal name the website uses to identify one learning path. Readers see the translated title.
- **D1:** Cloudflare's managed SQLite database used by the website account system.
- **Migration:** a small, numbered database change. This one adds a table; it does not replace the database.
- **Same-origin check:** the server accepts a save or clear request only when it comes from this website, helping block forged cross-site changes.
