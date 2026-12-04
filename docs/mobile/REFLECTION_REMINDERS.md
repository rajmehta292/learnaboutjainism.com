# Daily reflection and reminder feature

This guide describes optional local reminders in two release stages. Signed iOS build 12 (1.0.0) includes theme-based reflections, a user-labeled Sāmāyika / Samayik reminder, and the optional Study prompt. Apple marked build 12 `VALID` and assigned it to internal Family. It still needs physical-device and Jain-reader checks before external beta. Android needs a new build from current source and device checks.

For an implementation-ready explanation of why the app currently supports one user-named practice reminder, and what would need to change before supporting several routines, see [Practice reminders and a future planner](PRACTICE_PLANNER_SCOPE.md).

## What a person can do

### Three separate choices on Reflect

The screen now presents these choices in order so a new reader can see how they differ:

1. **Choose prompt themes.** This filters the contemporary questions available in Reflect. Save the reflection choices at the bottom to keep the selection. It does not choose a Jain practice or enable a phone reminder.
2. **Show a prompt on Study.** This adds or removes an in-app card and saves as soon as the switch changes. The prompt remains available in Reflect. It uses the themes already saved and does not send a notification or record whether it was read.
3. **Phone reminders (optional).** These are device notifications, separate from either in-app prompt choice. Choose what the reminder is for and set its shared days/time. Reminders start off; permission is checked or requested only after the reader turns them on and saves. Opening Reflect does not ask for permission.

- Read one short reflection prompt in the app and open its related learning topic.
- Choose one or more themes: ahimsa, anekantavada, aparigraha, compassion, and careful speech.
- In current source, choose separately whether a local notification should open a contemporary daily reflection prompt. Theme choices filter prompts; they do not enable a notification or define a Jain practice.
- In the current source, optionally show the selected-theme prompt near the top of Study when opening the app. This is a quiet in-page card, not a modal.
- Choose the days and local clock time for an optional reminder.
- Turn reminders off later from the same screen.
- Open the app from a reminder and land on the Reflect screen.
- From a daily prompt, open Journal with the same prompt and choose whether to add it to an entry.
- Add an optional reminder for a practice the person chooses to follow and enter their own label. The label never appears in the notification. This option is present in iOS builds 11 and 12.
- The current iOS candidate can remind about the daily prompt, one user-defined practice, or both. Both reminder types share one chosen time and set of days; the name is not shown in the notification. This choice separation is included in build 12.

The initial prompt library is small and illustrative. Each prompt now has a link to a named reading, but the app makes clear that the daily question is a modern reflection rather than a scripture quotation. The copy does not prescribe vows, ritual, diet, duration, or religious status. It still needs review by Jain readers from more than one community before release. See the source-by-source notes in [Daily reflection source and wording review](REFLECTION_CONTENT_REVIEW.md).

## How permission works

1. Reminders start off. Merely opening the screen does not request permission.
2. A person chooses the daily prompt reminder, the optional Sāmāyika / Samayik practice reminder, or both; chooses days; switches reminders on; and taps **Save reminder choices**. Choosing themes alone does not select the prompt reminder.
3. Only then does the app ask the operating system whether notifications are allowed.
4. If permission is denied, no schedule is activated. The app explains how to open device settings; the person can keep using the rest of the app.
5. On Android, the notification channel is created immediately before this explicit permission flow. Android 13 and newer require runtime approval for notifications.

Apple and Android each control final delivery. Focus modes, battery controls, operating-system policy, and device settings can delay or suppress a reminder. The app must never promise exact delivery.

Android does not receive exact-alarm access from this feature. Expo's SDK 58 documentation says scheduled notifications may arrive at an approximate time without that permission; the app intentionally avoids requesting a stronger alarm capability for a gentle reflection reminder. The displayed clock is the chosen local schedule time, not a delivery guarantee. See [Expo Notifications for SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#getexactalarmpermissionsasync).

## What is stored and transmitted

The implementation uses operating-system **local notifications**, with settings saved using Expo SQLite's key-value store. The schedule, selected themes, optional prompt-reminder choice, optional practice label, notification IDs, and separate Study-home display choice remain on the device. The notification text is deliberately generic: “A quiet moment for a practice you chose is here when you are ready.” The theme, practice label, full prompt, and journal text are not copied to the lock screen or notification payload. If a person enables the Study-home card, the selected-theme prompt is shown only inside the app; the app does not record whether it was read or completed.

This feature does not use a server scheduler, Expo push token, APNs key, Firebase Cloud Messaging key, remote push permission, location, account, analytics event, or network request. The Expo config explicitly disables the remote-notification entitlement. The app's separate article-reading feature still requests public article content over HTTPS. Tapping a reflection's fixed source link hands it to the device browser; the URL contains no reminder settings or journal text. The Reflect-to-Journal link passes only a fixed reflection ID through in-app navigation; it does not place personal writing in the route, and the prompt is copied into an entry only after a separate tap. Revisit the privacy page and App Store answers for the **whole app and its service providers**, not just reminders.

On Android the Expo notification package contributes notification and reboot-rescheduling permissions to the generated native app. The checked-in Expo JSON lists only the app-declared `INTERNET` permission; it is not a complete dump of permissions generated by plugins. There is no exact-alarm permission in the app config. Recheck the merged native manifest after changing Expo SDK or notification-package versions.

## Scheduling behavior

- The chosen time is interpreted in the device's current local time zone.
- The optional daily prompt reminder and one user-defined practice reminder share the selected days/time. A single generic notification is scheduled for each selected day; separate practices, independent schedules, practice instructions, timers, or completion tracking are not available.
- The Study-home card is a separate, off-by-default display choice. It uses the selected reflection themes and updates when the app returns to the foreground on a new day; it does not schedule or request a notification.
- All seven days selected: one repeating daily notification is scheduled.
- Fewer than seven days selected: one repeating weekly notification is scheduled for each chosen weekday.
- A schedule change first creates the replacement schedule, stores its IDs, and then cancels the previous IDs. This avoids a gap if the replacement cannot be created.
- Turning the feature off records old IDs and attempts to cancel all scheduled notifications. If cancellation fails temporarily, a later screen load retries.
- Each new scheduled reminder has a non-personal app-ownership marker. When Reflect loads, the app compares scheduled requests with its saved IDs and removes any orphaned app-owned reminders. It also retries IDs whose cancellation previously failed. Build 8's older reminders are recognized by their fixed title and `screen: reflect` route data.
- If a replacement schedule partially succeeds and its settings write fails, the app tries to cancel the new requests and record any failed cancellations. When the previous settings record can be read on the next start, reconciliation can still identify untracked app-owned requests. If the settings store itself cannot be read, reconciliation waits until a reload succeeds.
- The settings stay under the existing local storage key. Older saved records do not include the new explicit prompt-reminder choice, so loading derives the old behavior from whether any themes were selected; the user's existing schedule and practice reminder stay intact. New records store that choice separately. Tests cover both legacy conversion and invalid-field recovery. The shipped notification payload did change: recovery recognizes the old fixed `screen: reflect` payload as well as the current explicit owner marker. An injected-adapter test protects this upgrade path.
- Replacement and cleanup now run through a small platform-independent operation module. It is tested with fake storage and notification adapters: a replacement is stored before prior IDs are cancelled; partial new schedules are cleaned up without touching the previous schedule; failed cleanup IDs are recorded and retried. Expo's SDK 58 API returns the ID for each scheduled request, cancels by ID, lists pending requests, and treats cancelling an already-absent request as success, which makes the retry safe ([Expo Notifications, SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#cancelschedulednotificationasync), [list scheduled notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#getallschedulednotificationsasync)).
- If saved reminder settings cannot be read or have an unsupported/incomplete format, startup stops before schedule reconciliation or cancellation. The Reflect screen keeps reminder controls disabled and offers a reload; a person can retry after a temporary storage problem. No automatic reset or destructive repair is offered.
- Android channel settings are controlled by Android after creation. Changing importance or sound may require the person to adjust the channel in system settings.
- A notification tap routes to Reflect. The app does not include a prompt, journal text, or selected theme in the tap payload.

## Store privacy and permission review

Before submitting a build with this feature:

- Inspect the final iOS entitlement and Android merged manifest, not only `app.json`.
- Reconcile App Store privacy details and Google Play Data safety with article requests, CDN/security logs, Expo/Apple/Google SDK behavior, and this local-only schedule.
- Make the privacy policy accurately explain on-device reminder preferences and article requests.
- Check the operating-system prompt text and the app's explanation in the exact build.
- Do not claim that the entire app is offline or sends no network traffic; the article library fetches public content.
- Keep reminders off by default; never use this channel for marketing without a separate policy and consent review.
- Keep journal text out of lock-screen notifications, crash reports, analytics, and network logs.

Apple requires privacy answers to include third-party partners and remain accurate when practices change. Consult [Manage app privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/). Expo documents the local and remote notification distinction in its [Notifications SDK guide](https://docs.expo.dev/versions/latest/sdk/notifications/) and its [push notification overview](https://docs.expo.dev/push-notifications/what-you-need-to-know/). Android notification permission behavior is documented in [Android's notification runtime-permission guide](https://developer.android.com/develop/ui/views/notifications/notification-permission).

## Device test checklist

Test iOS build 12 on the owner's physical iPhone before external review. Build 11 is the current installable fallback while Apple processes build 12. Check the iPad and Android versions as soon as a compatible physical device can install their current candidate; in this project the 2018 iPad uses a separate external Apple Account, so it can receive build 12 after external beta approval. Record device model, OS version, app build, result, and any defect in the release tracker; do not put tester email addresses there.

| Check | Expected result |
| --- | --- |
| Fresh install, open Reflect | No permission dialog; no reminder is scheduled. |
| Leave reminders off | Reading and prompt links still work. |
| Choose one day, theme, and time; save | One weekly reminder appears in system scheduled notifications. |
| Choose all seven days | A single daily repeating notification is scheduled, not seven duplicates. |
| Change selected days, themes, or time and save again | New schedule replaces the old one; no duplicate reminders remain. |
| Deny permission | No active schedule; the rest of the app remains usable; settings guidance is clear. |
| Grant permission | Reminder appears at the chosen local time; no sound or badge is requested. |
| Turn reminders off | All app-owned scheduled reminders are removed. |
| Tap from foreground, background, and cold launch | Reflect opens and no article navigation state is corrupted. |
| Change time zone or cross daylight-saving transition | Schedule follows the device's local calendar behavior; no duplicate or surprising burst. |
| Reboot Android | OS rescheduling permission restores the intended schedule once. |
| System settings disable a channel | App does not claim delivery is guaranteed; other features still work. |
| VoiceOver/TalkBack and large text | Days, theme choices, switch, time controls, save state, and feedback are understandable and reachable. |
| Web preview | All native reminder-type, schedule, switch, and save controls are unavailable; prompt browsing remains available and no browser notification permission is requested. |
| Privacy inspection | Notification title/body and payload contain no theme or personal reflection. |
| Practice-only choice in current source | With no reflection themes selected, choose the optional practice reminder and days; the reminder remains enabled after closing and reopening Reflect. The label never appears in the notification. |
| Prompt-only reminder in current source | Leave all themes unselected (which means all five prompts), select the daily reflection prompt reminder, set days/time, save, and confirm it is enabled; clear the prompt reminder and ensure selected themes alone do not activate a schedule. |
| Shared schedule in current source | Select both reminder types, save, and confirm the app maintains one generic notification schedule for each selected day rather than duplicate prompt/practice notices. |
| Study-home prompt choice in current source | Enable the separate display choice, save changed themes as reflection choices (notifications can remain off), reopen Study, and confirm the matching prompt appears; disable it and confirm the card is removed. Reading it must not request permission or create completion/streak data. |
| Recovery reconciliation in current source | Create or replace reminders, then reopen Reflect; only the IDs saved for the active choice remain scheduled. Unknown app-owned reminder IDs are removed, while a reminder owned by another feature is left alone. |
| Unreadable saved settings in current source | On a test device, make the reminder record unreadable, open Reflect, and confirm it offers reload and About help, disables edits, and leaves the existing scheduled IDs untouched until the saved choice can be read. |

## Code map

- `apps/mobile/src/data/reflections.ts`: theme labels, prompts, topic links, and day selection.
- `apps/mobile/src/lib/reflection-reminders.ts`: local storage, permission timing, Expo notification request construction, and platform adapters.
- `apps/mobile/src/lib/reflection-reminder-model.mjs`: persisted-format validation, validated settings, daily/weekly schedule planning, and app-owned orphan detection; model checks live in `apps/mobile/tests/reflection-reminder-model.test.mjs`.
- `apps/mobile/src/lib/reflection-reminder-operations.mjs`: tested scheduling replacement, local-settings persistence order, migration cleanup, and retry behavior using injected storage/notification adapters; checks live in `apps/mobile/tests/reflection-reminder-operations.test.mjs`.
- `apps/mobile/src/lib/study-home-preferences.ts` and `study-home-preference-model.mjs`: the separate device-local opt-in for showing today's prompt on Study.
- `apps/mobile/tests/study-home-preference-model.test.mjs`: default-off and malformed-setting regression checks.
- `apps/mobile/src/app/(tabs)/index.tsx`: optional daily prompt card on Study.
- `apps/mobile/src/app/(tabs)/reflect.tsx`: user settings and explanation.
- `apps/mobile/src/app/_layout.tsx`: notification tap routing.
- `apps/mobile/app.json`: native config plugin; remote notifications explicitly disabled.

## Known limitations and next improvements

- Settings are per-install, not synchronized between the user's website and app accounts.
- A reinstall may clear local reminder settings; operating-system backup and restore behavior varies.
- The Study-home card is optional and on-device. Scheduled notifications remain generic and do not reveal selected themes or the person's practice on the lock screen.
- The first version offers only English prompt content; do not imply Hindi or Gujarati app-localization parity.
- iOS build 12 permits a person-defined Sāmāyika / Samayik reminder label; it does not teach a ritual form or set a duration. Device and Jain-reader checks remain open.
- A local journal and reflection handoff are also in iOS build 12; see [Journal storage and privacy](JOURNAL_PRIVACY.md) for its separate limits and device checks.
- Notification listeners, DST/time-zone behavior, reboot, and Android channel behavior still need physical-device checks.
- Unit checks cover reminder settings validation, daily/weekly plan creation, repeated replacement, each partial-schedule failure point, storage-write failure, cancellation retry, legacy schedule cleanup, and unrelated-notification protection. Run them with `npm run mobile:test:unit`. These injected JavaScript failures prove the orchestration contract; they do not simulate failure inside iOS or Android's native notification service.
- The adapter operation has no platform-device test harness. Verify permission prompts, actual local delivery, DST/time-zone behavior, reboot recovery, Android channel behavior, and VoiceOver/TalkBack on devices before broad rollout.

## Release decision

Do not describe the feature as publicly released. Build 11 includes theme-based reminders, the optional user-labeled practice reminder, the Study-home card, and the journal; it is currently internal-only and still needs device and Jain-reader review. Later Program 3 source changes are not in that binary. Before broadening availability, update store screenshots, permission disclosures, privacy labels, Google Play Data safety, and release notes to match the verified binary. Recheck Apple's export-compliance answer if a future build adds SQLCipher or any other non-exempt cryptography; current source uses ordinary SQLite and no custom cryptography.
