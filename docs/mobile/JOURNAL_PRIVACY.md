# Journal storage and privacy

**Source and release status, December 7, 2026:** the working source contains a redesigned Journal tab, year/month archive, search, entry detail/edit flow, and separate reflection-question storage. EAS signed iOS 1.0.0 (13) from this source. Apple's read-only check at 18:51 Pacific reports upload COMPLETE, TestFlight VALID, and assignment to internal Family. Build 12 (1.0.0) is the previous valid internal build and contains the old single-screen journal, not this redesign. Build 13 is ready for the owner to install from TestFlight; migration over existing entries and native behavior are not yet verified. It is not assigned to external Family and Friends and has not been submitted for beta or public App Review.

The first Journal open performs an additive SQLite migration from schema version 1 to version 2. It adds nullable reflection-question fields, a captured local creation date, and archive indexes in one transaction. Existing entry IDs, titles, text, labels, and timestamps are preserved. Older entries receive a local date derived from their saved timestamp using the device time zone at migration time; their original time zone was not recorded, so the app cannot reconstruct it. Old prompts that were previously copied into the entry body remain there as ordinary text; the app does not try to guess which text was a prompt or rewrite anyone's writing.

The localized website privacy text has separate pending changes. This mobile source update does not publish website copy or change data sent to the website. Reconcile the public privacy page and Hindi/Gujarati wording against the exact binary before a wider release.

## How the redesigned journal works

- **Reach it directly:** Journal is a bottom-navigation destination. Reflect remains a separate place to browse optional, source-linked questions and device reminders.
- **Browse back through time:** the archive starts with years, opens a month overview for the chosen year, then shows that month's entries. Search covers saved titles and writing. Label filters work in search results and month lists. New entries keep the local calendar date recorded at creation, so traveling later does not refile them. Editing an old entry does not move it to another month.
- **Read, then edit:** selecting an entry opens a read-first detail screen. A separate **Edit entry** action changes its title, writing, label, or attached reflection question. Delete is available from the entry detail and requires confirmation.
- **Write without a prescribed format:** a new entry has an optional title and optional label. No streaks, completion scores, practice instructions, or mandatory daily prompt are added.
- **Keep a question beside the writing:** opening **Write about this question** from Reflect attaches the selected question to the entry as a separate record field. The editor labels it **Question attached** and says it is stored separately. It is never inserted into, prepended to, or appended to the person's writing. Only one question can be attached to one entry; the editor replaces the attachment action with a **Remove** control, so repeated taps cannot create duplicate prompt text. The prompt title and text are stored as a snapshot so the entry still makes sense if the prompt library later changes.
- **Get a clear save result:** Save opens the new entry's detail screen with an explicit saved-on-this-device message. A question-attached entry says the question is stored separately. Back returns to the year/month/archive screen.
- **Know the current draft limit:** New writing is saved when the person taps **Save entry**. A confirmation protects against ordinary in-app navigation away from unsaved writing, but it cannot recover text if the operating system closes the app or the device loses power. Local draft recovery is a prioritized follow-up before a broad public release; this source does not claim automatic saving.
- **Search locally:** the archive asks SQLite for at most 50 summary rows at a time and reads only a short excerpt for list cards. The full text is loaded when a person opens a specific entry. Search text is bound as a SQL value and is never sent to a web service. Latin-letter search is case-insensitive; SQLite's built-in `NOCASE` behavior does not provide full Unicode case folding. Gujarati and Hindi text can be searched as entered, but device review should verify their input and matching behavior.
- **Export intentionally:** Export reads the full journal one database row at a time and writes a temporary plain-text file in batches. The reflection question, if present, appears in a clearly labeled section separate from the entry body. The operating-system share sheet opens only after Export is tapped. The app attempts to remove its temporary file when sharing returns; a destination the person chooses may keep its own copy.
- **Hide visible text when the app backgrounds:** the archive, editor, and entry detail replace their visible content with a generic privacy screen when the native app becomes inactive or backgrounded. Operating systems control exactly when an app-switcher snapshot is taken; physical-device review is still required.

## Product and competitive review

The Photos comparison is useful as a **way to move between levels of detail**, not as a requirement to copy its gestures. This implementation uses clear taps and back controls: year overview → month overview → entry list → one entry. It does not require pinching or swiping, which keeps navigation understandable with VoiceOver/TalkBack and on smaller screens.

| Mature journal pattern | Evidence from established apps | Decision for Learn About Jainism |
| --- | --- | --- |
| Find a time period again | [Apple Journal search](https://support.apple.com/guide/iphone/view-and-search-journal-entries-iph6257be047/ios) supports text search and a calendar date path; the iPad guide uses a sidebar and calendar. | Provide a direct archive with years, months, and entries. Store the local creation date so timezone travel does not refile new entries. |
| Retrieve a thought by words or kind | Apple Journal supports search and filters; [Day One search](https://dayoneapp.com/guides/getting-started-with-day-one/search-in-day-one/) documents text search and context filters such as tags. | Search local title/body text and filter the existing small set of labels. Keep the query on-device and fetch only entry excerpts. Arbitrary tags and advanced filters can wait until readers ask for them. |
| Preserve an important prompt/context | [Day One search](https://dayoneapp.com/guides/getting-started-with-day-one/search-in-day-one/) includes Daily Prompts among its filters; Apple's Journal lets readers revisit and bookmark entries. | Store one selected Jain-learning question as a distinct relation/snapshot beside the user's words. Do not merge it into personal writing or assume it is scripture or a required practice. |
| Move between devices | [Day One on the web](https://dayoneapp.com/guides/day-one-on-the-web/getting-started-on-the-web/) describes account sync and a separate encryption-key step for unlocking synced journals. | Do not claim that sharing an email or restoring a device backup is live sync. Design authentication, encryption/recovery, deletion, and conflict behavior before offering account sync. |

The first release deliberately does not add photos, location history, AI-generated analysis, streaks, mood scores, or a large tag system. Those features add data or behavioral pressure that the current Jain-learning use case does not require. A future bookmark/favorite control may help people keep a few meaningful entries close; for now, search and the calendar archive solve the reported retrieval gap without adding a new metadata system.

## Relationship to the rest of the app

Journal is a personal writing area beside, but separate from, Study, Library, My study, and Reflect. The article library is downloaded from the public website and can be cached offline. Saved topics, reading progress, local reminder preferences, and journal entries are separate on-device data stores. Reflect can pass a fixed bundled prompt ID into the journal route; it does not pass the person's writing. Notifications remain generic and do not include journal text or the attached question.

The website's reader account is not a mobile sign-in. Using the same email address on the website, iPhone, and Android device does not connect these records. This source does not add a journal API, remote database, analytics event, or network request for journal content.

### What the existing account actually does

The website has a Google sign-in flow and a Cloudflare D1 account database. Its server checks a secure, HTTP-only website session cookie before returning account data. The existing account data model includes reading progress, saved topics, and notes attached to a study topic. Learning-path personalization has source and an isolated preview schema, but is not yet a production account feature. The website's account-deletion endpoint explicitly removes account records. The mobile app has no native sign-in, no exchange of website credentials for a mobile token, and no journal endpoint. Its SQLite journal is a separate store. An email match cannot prove that a phone owns a website account, and a web browser cookie is not the mobile app's sign-in credential.

This is why the redesign can fit beside the account features without silently putting personal reflections into them. The website's existing topic notes are short study notes linked to a topic; they are not a general journal and are not a suitable table to reuse for journal entries. The implementation evidence is in `functions/_shared/reader-auth.js`, `functions/migrations/0002_reader_accounts.sql`, `functions/api/account/notes/[topic_id].js`, `functions/api/account/index.js`, and `docs/mobile/ACCOUNT_PREFERENCES.md`.

## Local storage and its limits

The app stores entries in `learn-about-jainism-journal.db`, a standard SQLite database in its private app storage. It uses parameterized SQL values and Expo SQLite's asynchronous APIs. List cards do not load whole entry bodies. A schema upgrade is transactional; if it fails, SQLite rolls it back and the app does not delete the database to recover.

The app does **not** enable SQLCipher, encrypt each entry itself, require a journal password, or require Face ID/biometric unlock. The operating system isolates the app's files and protects device storage, but someone with access to the unlocked device and app may be able to read the journal. Do not describe this as end-to-end encrypted or as protected by a journal lock.

**Device backups may contain app data.** Apple's iCloud Backup includes device app data that is not already syncing. Android Auto Backup includes eligible app files unless the app excludes them. The current Expo app configuration does not define journal-specific backup exclusions. Backup contents, timing, restore behavior, and retention are controlled by the platform, app build configuration, and device/account settings. These backups are not a Learn About Jainism journal-sync feature. See [Apple's iCloud Backup contents](https://support.apple.com/en-us/108770) and [Android Auto Backup](https://developer.android.com/identity/data/autobackup).

Deleting an entry removes it from the app database on that device. A previous device-backup copy follows the backup provider's own behavior. **Delete all journal entries from this device** removes every entry from the app's database. Before uninstalling or changing devices, export anything the person wants to keep; this app does not provide a journal import or a guaranteed restore flow.

## Cross-device access: recommended plan

Keep this release local-only. It avoids silently sending sensitive personal writing to a new server before the app has a mobile identity system, clear consent, retention rules, account deletion, and store privacy disclosures. Platform backup may restore the app on a device, but it is not a dependable live-sync promise.

When cross-device access is designed, offer it as a separate, explicit choice. The current integer SQLite ID is device-local and is not a safe cross-device identifier. A sync-ready schema would need a globally unique entry ID, account ownership enforced by the server, version/revision data, an idempotent change log, deletion tombstones, and conflict handling for offline edits. Reflection IDs and prompt snapshots can remain separate from the user's writing.

For this application, a future sync design should add a **separate journal data model and API**, rather than repurpose `reader_notes`. Each server row would belong to the authenticated `reader_users.id`; requests would derive that owner from a verified mobile session, never from a caller-supplied email or user ID. A mobile sign-in/token flow must be designed for native apps; the current website cookie flow is browser-oriented and its account API checks same-origin requests. On-device credentials should use the platform's protected credential storage. Sync needs stable entry IDs, revisions, idempotent uploads, offline edits, conflict choices, and delete tombstones. The account deletion operation must delete journal rows too, and the service's backup-retention behavior must be included in the deletion promise.

The owner must also choose the storage trust model before upload code is written. If the server can read plain text, say that clearly and protect it with strict account-scoped authorization, transport encryption, limited operational access, retention controls, and an explicit opt-in. If the service must not be able to read entries, end-to-end encryption needs compatible phone **and website** clients, key recovery, device replacement, sharing/export, and a clear lost-key consequence. Merely encrypting the network connection or using operating-system backup does not provide end-to-end encryption. This is an architectural decision, not a field that can be safely added after data is already syncing.

Before building sync, decide and document:

1. Whether the service can read stored entries, or whether end-to-end encryption is required. End-to-end encryption needs a durable recovery design; losing an encryption key can make all synced entries unreadable.
2. How readers sign in on iOS and Android and how a website account is safely linked. An email address alone is not proof of account ownership.
3. What syncs, whether it is off by default, when uploads happen, how conflicts are shown, and what works offline.
4. How a person exports, imports, deletes a single entry, deletes all entries, deletes the account, and verifies deletion from server backups.
5. How authorization, key rotation/recovery, device loss, support access, retention, audit logs, and incident response work.
6. How Apple App Privacy, Google Play Data safety, the public privacy policy, and account-deletion flows change before the feature ships.

For a near-term portability step, a carefully designed import can complement the existing explicit export without adding account sync. It must preview the file, detect duplicates safely, preserve dates and reflection context, and never silently replace current entries.

## Next reliability improvement: recover unfinished writing

Before broad public release, save in-progress new entries as local drafts after a short idle delay, show unfinished drafts clearly in Journal, and let a person resume or discard each one. Saving a finished entry should atomically promote its draft to an entry so there is no duplicate or lost text. The same protection should eventually cover edits to existing entries. This remains local SQLite data: draft text must not be sent to the website, analytics, or notifications. Add a forced-close/relaunch check to the device review after recovery is implemented. Until then, the Save button and in-app leave warning are the only protections for unsaved writing.

## Store, permissions, and encryption review

- This journal redesign adds no package, permission, API key, service, or account. Expo Router's nested stack places New, Detail, and Edit screens inside the Journal tab. Expo SQLite SDK 58 documents transactional schema migration and value binding; this implementation follows those patterns.
- Export remains within the app cache until the person opens the operating-system share sheet. Expo's FileSystem configuration can affect generated Android permissions; the app blocks legacy external-storage access in `app.json`. Inspect the merged manifest in the next Android build before release.
- Article requests still go to the public website over HTTPS. The journal does not change that network path.
- The app's existing `usesNonExemptEncryption: false` declaration is unchanged because this feature adds no app-specific cryptography. Recheck the dependency tree and declaration against the exact binary being submitted. Apple's encryption declaration also considers third-party libraries; see [Apple's encryption export-compliance guide](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations).
- Do not add SQLCipher or custom encryption as a routine storage edit. Enabling encryption for an existing plaintext database requires a migration, an encryption-key lifecycle, recovery/loss behavior, a native rebuild, and a fresh Apple export-compliance review.
- Before external testing or submission, compare the actual build with Apple App Privacy, Google Play Data safety, the public privacy page, and deletion instructions. Any later account sync or analytics changes that review.

## Device review for the redesigned source

Run this checklist only on a build that contains the redesigned Journal tab and schema version 2. Build 12 predates it.

1. Open Journal directly from the bottom navigation. Confirm a new user sees a calm, useful first-entry action and a clear local-storage explanation.
2. Create entries on different dates and labels. Browse year → month → entry; verify that the month follows the date written, not the last-edited date.
3. Search a title and a phrase in the body, clear the search, use every label filter, and load older results if there are more than 50. Test Gujarati, Hindi, diacritics, punctuation, `%`, `_`, and backslash in search text.
4. From Reflect, open a selected question. Confirm the exact question appears above the editor, the writing area is empty, removing and reattaching works, and repeated taps never insert question text into the body.
5. Save with and without a question. Confirm the success message matches what was saved, the entry detail opens, and back returns to its archive. Edit the title/body/label/question; test cancel and device Back with unsaved edits.
6. Install the new binary over a build containing schema version 1 data. Confirm old entries, IDs, text, dates, export, and delete behavior survive the version 2 migration. Do not test migration only with a fresh install.
7. Delete one entry and all entries. Confirm the year/month overview updates and only the requested local rows are removed.
8. Export a journal with more than 25 entries and attached questions. Confirm each record and question appears once, text order is intact, non-English text survives, and dismissing the share sheet leaves the database unchanged.
9. Background the app from the archive, editor, and entry detail; check app switcher snapshots, lock/unlock, and return behavior on iPhone, iPad, and Android.
10. Check VoiceOver, TalkBack, larger text, landscape, software keyboard, short and long entries, dark mode, and six-tab navigation on a small phone and iPad.
11. Check platform backups enabled/disabled. Record what restores on each device; do not promise live journal sync based on a backup restore.
12. Check the six-tab layout on a small phone and iPad; confirm labels remain readable and Journal is easy to reach.
13. Reconcile store/privacy answers with the exact binary and record the build number and results in the release tracker.

## Research and official references

- [Apple Journal: search and revisit entries on iPhone](https://support.apple.com/guide/iphone/view-and-search-journal-entries-iph6257be047/ios) — text search, date-calendar navigation, filters, and bookmarks.
- [Apple Journal: search and revisit entries on iPad](https://support.apple.com/guide/ipad/view-and-search-journal-entries-ipad5b2de4c6/ipados) — sidebar/calendar patterns for the larger display.
- [Day One: search in Day One](https://dayoneapp.com/guides/getting-started-with-day-one/search-in-day-one/) — search across entries and filters by tags and other saved context.
- [Day One on the web](https://dayoneapp.com/guides/day-one-on-the-web/getting-started-on-the-web/) — a mature cross-device service with account sign-in and a separate encryption-key/recovery model; this app does not currently offer that service.
- [Expo SQLite SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) — database persistence, async access, parameter binding, and versioned transactions.
- [Expo Router SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/router/) and [nesting navigators](https://docs.expo.dev/router/advanced/nesting-navigators/) — tabs containing nested stacks.
- [Expo Router SDK 58 migration guide: prevent removing unsaved screens](https://docs.expo.dev/router/migrate/sdk-57-to-58/) — preserving an entry while the user decides whether to discard edits.
- [Expo FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/) and [Expo Sharing SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/).
- [Apple: iCloud Backup contents](https://support.apple.com/en-us/108770).
- [Android: Auto Backup for apps](https://developer.android.com/identity/data/autobackup).
- [Apple: encryption export compliance](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations).
