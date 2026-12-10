# Website reading-path choices

## What a reader can do

A signed-in reader can choose up to three learning paths to highlight on the website account page. The six choices match the paths on the public “Start here” page. The reader can change the choices or clear them at any time.

The app stores only stable path IDs, such as `soul-and-karma`. The site shows the translated path name in the language the reader is viewing. It does not store a second copy of the translated title or description.

These choices mean “I want to learn about this.” They do not prove a person's Jain identity, beliefs, community, vows, or daily practice. The site does not guess the choices from reading history, notes, or saved articles. Choices are private to the signed-in account and are not used for public profiles, scores, reminders, or marketing.

## Where the information lives

### The mobile app and website account are separate

| Information | Where it is stored | What it follows |
| --- | --- | --- |
| Mobile saved topics and reading progress | In this app on this device, using its private SQLite-backed store | The website account does not sync it. Device backup behavior is controlled separately by Apple or Google. |
| Mobile journal entries, reflection choices, Study-card choice, and reminders | In this app on this device | The app has no mobile sign-in or website sync. Journal export is a separate file-sharing action, not a full app backup. |
| Website notes, reading history, and reading-path preferences | In the separate signed-in website account, when that feature is deployed and available | These website records do not read or update the mobile app's saved list, journal, or reminders. |

Your Apple or Google device account and the website login are separate. Using the same email address for both does not connect their storage. This app does not have a Learn About Jainism mobile sign-in flow. Do not promise that app choices will appear on a second phone unless a future sync or device-backup feature is separately designed, released, and tested.

- The website account page displays and edits the choices.
- The Pages Function at `functions/api/account/preferences.js` requires a signed-in reader for every operation.
- The D1 database stores one JSON list of allowed path IDs for each account. The table has a foreign key to the reader account, and deleting the account deletes the preference row.
- The mobile app does not read or sync these website path choices. Mobile reminder settings, the optional Study-screen reflection display choice, and journal entries remain on that device.
- The privacy page explains these account choices. It must be deployed with the account feature.

The server checks that write requests come from the same website origin, accepts JSON only, limits the request size, validates every ID against a fixed allowlist, and allows no more than three choices. It uses bound SQL parameters rather than combining user text into SQL. If the preferences service is unavailable, the rest of the account page remains available and preference editing is disabled so a failed read cannot accidentally erase saved choices.

## Database change and release order

`functions/migrations/0003_reader_preferences.sql` adds one table without changing existing account, note, or reading records. A local SQLite check previously confirmed the schema, JSON constraint, insert/read, and account-delete cascade. On December 3, 2026, the same additive table was applied to the isolated `jainism-editorial-preview` database and its resulting schema was read back. Production was checked separately and still has no `reader_preferences` table; it was not modified. The preview Pages environment currently has no Google OAuth variables, so a real sign-in test on the public preview site is not possible. Fourteen route-level tests use synthetic readers and a database stub; they cover account separation, validation, cross-site rejection, service failures, and clearing without touching real account data. The source is not deployed to production. Do not describe the feature as available.

Neither live D1 database has a `d1_migrations` history table. The preview change was applied directly through the existing Cloudflare connection using the exact `CREATE TABLE IF NOT EXISTS` statement from migration 0003. It is an idempotent schema change, but it is not recorded in a migration ledger. The repository has no Wrangler configuration or configured migration runner. Do not run a generic migration command until the existing manually-created schemas and a safe migration baseline have been reconciled; that command could also attempt the unrelated editorial migration.

Automated route checks can be rerun with `npm run website:test:account`. They do not replace an authenticated preview/device test.

Before production release:

1. Recheck which D1 database is bound to production `LIBRARY_DB`; use the named production database, not preview.
2. Inspect the complete current production schema and available migration history. There is no history table today. Reconcile the manually-created 0001/0002 schema before choosing how to track future migrations.
3. Apply only the reviewed additive `0003_reader_preferences.sql` change to production. Do not reset, import, recreate, or alter existing reader tables. Read back the table definition before deployment.
4. Deploy the reviewed website source, including localized account and privacy copy, after the table exists. Account deletion already removes the preferences row, so this ordering prevents a missing-table failure.
5. Sign in on the deployed site and check load, save, reload, change, clear, account deletion, and continued access to reading history and notes. Also verify a second account cannot read or modify the first account's choice.
6. Record database change and Pages deployment separately in the release tracker. Keep raw account rows, email addresses, credentials, and screenshots out of Git.

The safe production order is table first, then matching website code. This feature is still unavailable until the production schema, website deployment, and signed-in verification are all complete. The change adds one table; it does not move or rewrite existing reader data.

## Later: mobile sign-in and sync

This website feature is not a mobile account system. Do not add mobile sign-in just to reuse it. A later mobile sync proposal needs its own decision about native sign-in, which preferences sync, offline conflict handling, account deletion, data retention, accessibility, and store privacy declarations. Journal entries and personal notes stay local unless a reader separately opts in after a clear explanation.

## Plain-language terms

- **Path ID:** a short internal name the website uses to identify one learning path. Readers see the translated title.
- **D1:** Cloudflare's managed SQLite database used by the website account system.
- **Migration:** a small, numbered database change. This one adds a table; it does not replace the database.
- **Same-origin check:** the server accepts a save or clear request only when it comes from this website, helping block forged cross-site changes.
