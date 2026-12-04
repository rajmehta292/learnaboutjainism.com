# Journal storage and privacy

This guide covers the current source and the most recently recorded iOS TestFlight build 9. Build 9 is Apple `VALID` and assigned to the internal Family group; it includes the Journal screen and optional Sāmāyika / Samayik reminder choice. Build 9 predates the streamed file-export update in this guide and still uses the earlier text-share flow. The updated export needs a new EAS native build before it can be tested or offered to anyone. The exact binary still needs real-device and privacy checks before these features are offered to external testers.

The localized website privacy text has been updated in source to describe the file-based export. It is not yet a production website change. Publish that wording only with a mobile release that contains this export flow, after Hindi and Gujarati readers review the translation.

## What the journal does

- Saves an optional title, entry text, a label, and creation/update times in `learn-about-jainism-journal.db` using Expo SQLite.
- Lets a person create, open, edit, delete, delete all entries, and load older entries in groups of 50.
- Exports the full journal by reading SQLite one row at a time and writing a temporary text file in batches of at most 25 entries. It does not load the whole journal into a JavaScript array or one large share-sheet string. If writing or sharing fails, the saved SQLite entries remain untouched.
- Opens the journal from Reflect with the same daily prompt the person was viewing. Navigation carries only that prompt's fixed in-app ID; the prompt text is added to the entry only after the person taps **Add this reflection to your entry**. Opening the journal directly still offers the current prompt.
- Hides the journal screen while the app is inactive or in the background to reduce what appears in the app switcher. Check the behavior on physical devices; operating systems control their app-switcher snapshots.
- Has no reader account, server sync, advertising, analytics, or remote journal service.
- Does not put journal text in a notification, notification payload, network request, analytics event, or app-generated log.

## Storage and protection limits

The journal is a standard SQLite database inside the app's private storage area. It uses bound SQL parameters for entry text. The app does **not** turn on SQLCipher, encrypt each entry itself, or require a separate app password or Face ID/biometric lock. The operating system isolates each app's files and protects device storage, but anyone with access to the unlocked device can open the app and read its journal.

**Device backups may contain app data.** Apple says iCloud Backup includes app data that is not already synced. Android Auto Backup can include app files by default. These backups are managed by the device platform and the person's backup settings; they are not a journal sync service operated by Learn About Jainism. Check the backup options on the person's device and account. See [Apple's iCloud Backup contents](https://support.apple.com/en-us/108770) and [Android Auto Backup](https://developer.android.com/identity/data/autobackup).

Deleting an entry removes it from the app database on that device. An older device-backup copy may follow the backup provider's own retention and deletion rules. To remove all saved entries in the app, use **Delete all entries** in Journal. Before changing devices or removing the app, export any entries the person wants to keep; app and device restore behavior varies.

## Export

Export is a deliberate action. When a person taps **Export**, the app writes a temporary plain-text file in its private cache and opens the operating system's share sheet. After the share sheet returns, the app attempts to remove its temporary file. If export is interrupted or the file cannot be removed, the app displays a warning; the operating system may also clear cache files later. The person chooses whether to send or save the export, and the selected destination may retain its own copy under its privacy rules. The app does not upload the export on its own. Do not send a journal export to public feedback or store-review forms.

The file is produced with Expo SQLite's `getEachAsync()` row iterator and Expo FileSystem's native `FileHandle`; each file write is awaited before the next one. This keeps application memory bounded by one SQLite row plus a 25-entry text batch, rather than by the full lifetime journal. The progress message counts entries written; it does not estimate a completion time because the app does not read the full journal count first.

## Reminder relationship

The optional local reminder may include a reflection theme or a personal practice label. Both stay in local app storage. The notification title and body are generic; the selected theme and personal label are not included in the notification payload or lock-screen text. A reminder tap opens Reflect. The current working source allows a user-labeled Sāmāyika / Samayik reminder but does not define a universal practice, duration, reading, ritual, or timer.

## Store and encryption review

- The journal uses no new runtime permission, API key, web service, or account. `expo-file-system` and `expo-sharing` are native modules; their SDK 58-compatible versions are installed in this repository. Expo FileSystem's Android config plugin adds legacy external-storage permissions, so this app explicitly blocks read/write external storage: the export uses only the app's private cache and a system share sheet. Expo config introspection confirms that the generated manifest applies `tools:node="remove"` to both permissions. This checks the prebuild configuration; inspect the merged manifest in a new Android build before release.
- Article requests continue to use the public website over HTTPS; the journal does not change that data flow.
- The current app configuration's `usesNonExemptEncryption: false` remains unchanged because this feature adds no app-specific cryptography. Confirm the exact dependency tree and declaration again for the binary being submitted.
- Do not enable SQLCipher or add a custom cryptography library as a routine storage change. Expo documents SQLCipher as an optional build-time choice. A later encryption change needs a fresh Apple export-compliance review and a security design for key backup, restore, and loss. Apple's declaration applies to encryption in third-party libraries too; see [Apple's encryption export-compliance guide](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations).
- Review Apple App Privacy, Google Play Data safety, the public privacy page, and deletion instructions against the exact new build before external testing or store submission. The journal is local in this code, but future account sync, analytics, or remote support would change the review.

## Physical-device review before beta

1. From Reflect, open the journal from a selected daily prompt; confirm the same prompt appears. Add it only after tapping the button, create a title and entry with non-English characters, and confirm the saved text remains after closing and reopening the app.
2. Open and edit entries, cancel an unsaved edit, delete one entry, and delete all entries. Confirm that each result matches the confirmation message.
3. Background the app from the journal, open the app switcher, lock the device, and return. Confirm the journal text is not visible in system previews and returns when the app is active.
4. On the new build, export more than 25 entries on iPhone, iPad, and Android. Confirm every entry appears once, in oldest-first order, with Gujarati/Hindi/Jain-script text intact; the share sheet opens only after the tap; dismissing it leaves the journal unchanged; and any destination copy is separate from the temporary app file.
5. Check how app data behaves with iCloud Backup and Android Auto Backup enabled and disabled. Do not promise cross-device journal recovery until it has been verified.
6. Use VoiceOver and TalkBack, larger text, landscape, keyboard open, and smaller phone widths. Confirm all controls and delete confirmations remain reachable.
7. Inspect notification content and payload. Neither journal content nor the user-entered practice label may appear there.
8. Reconcile the public privacy page and store forms, then record the exact build and results in the release tracker.

## Official references

- [Expo SQLite SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)
- [Expo FileSystem SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/)
- [Expo Sharing SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/)
- [Expo permissions configuration](https://docs.expo.dev/guides/permissions/)
- [Expo Router SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/router/)
- [Expo Router URL parameters](https://docs.expo.dev/router/reference/url-parameters/)
- [React Native 0.88 AppState](https://reactnative.dev/docs/0.88/appstate)
- [React Native share sheet](https://reactnative.dev/docs/share)
- [Apple: iCloud Backup contents](https://support.apple.com/en-us/108770)
- [Android: Auto Backup](https://developer.android.com/identity/data/autobackup)
- [Apple: encryption export compliance](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations)
