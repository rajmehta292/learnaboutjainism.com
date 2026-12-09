# Mobile product plan

The app should help people learn and reflect without implying that one Jain tradition, schedule, or observance is universal. Guidance is optional and should invite reflection rather than judge a person's practice.

## Phase 0 — make the reading app dependable

**Now:** update Learn About Jainism from TestFlight to iOS build 14 on the owner's iPhone without deleting the app. First check the revised Study screen and its topic links. Verify existing Journal entries survive the schema-v2 upgrade, then check archive, reflection attachment, search, editing, export, larger text, appearance, Reduce Motion, offline reading, and accessibility. After these owner checks, decide whether to assign build 14 to external Family and Friends and submit it for TestFlight beta review so the 2018 iPad can test using its separate Apple Account. Keep articles clearly sourced and honest about variation across Jain communities.

**Exit check:** no critical navigation or data-loss issue; store screenshots and privacy answers match this release.

## Phase 1 — optional daily reflection and reminders

- **The current iOS build is 1.0.0 (12), which Apple marked `VALID` and assigned to internal Family on December 4, 2026.** It includes optional reflection and user-labeled practice reminders, the on-device journal, streamed journal export, all six build 10 feedback fixes, and the later 15-cycle source improvements. The owner still needs to install it and check iPhone behavior before external beta. The 2018 iPad can receive it through the external group after beta review approval. Android production build 6 is older than current mobile source, remains unuploaded to Google Play, and needs a new build plus physical-device checks.
- Let a person choose themes, weekdays, and local time. Permission is requested only after they turn reminders on and save their choices. Seven selected days use one repeating daily schedule; a smaller set uses one repeating weekly schedule per selected day.
- Start with a small library of source-linked, non-prescriptive reflections: ahimsa (careful action), anekantavada (many-sidedness), aparigraha (non-possessiveness), compassion, and mindful speech. The current copy is a researched first pass, not Jain-reader-approved content; release it only after review across more than one Jain community. See [the source and wording review](REFLECTION_CONTENT_REVIEW.md).
- Allow choosing themes and frequency, previewing an example, pausing, and turning reminders off without penalty.
- Keep schedules, selected themes, the person's optional practice label, and notification identifiers on-device. The current source uses a generic notification; it never includes a selected theme, practice label, journal text, or full prompt in notification data.
- The optional Study-home card is off until a person enables it. It uses the same saved theme choice and bundled daily reflection as Reflect, stays inside the app, and records no view, completion, or streak.
- A prompt opens a separate journal entry screen with that question visibly attached as context. The prompt title/text are stored separately from the person's writing; no button copies text into the writing area. Direct Journal entry remains prompt-free unless the person chooses to attach today's question.
- Use operating-system local notifications, not server push. No APNs/FCM key, Expo push token, backend job, exact-alarm permission, account, or network request is needed. Android's notification library adds `POST_NOTIFICATIONS` and `RECEIVE_BOOT_COMPLETED` for permission and schedule restoration after restart; do not add `SCHEDULE_EXACT_ALARM` or `USE_EXACT_ALARM`.
- Do not use streaks, shame, claims of spiritual ranking, urgency, or default daily notifications.

**Exit check:** notification permission is genuinely optional; local schedules survive restart, weekday/time changes, and time-zone changes; pause/delete controls work; delivery is quiet; copy is reviewed by Jain readers across more than one community; Apple and Google permission/privacy declarations match the native build.

See [Daily reflection and reminder feature](REFLECTION_REMINDERS.md) for implemented behavior, storage/privacy boundaries, platform permissions, and a physical-device checklist. That document distinguishes code on the branch from features present in a released binary.

## Phase 2 — user-led samayik support

The current source can schedule a general reminder for the practice a person follows and lets them enter their own label. That is a reminder preference, not practice instruction. Sāmāyika / Samayik forms and language vary among individuals and communities. Some descriptions use a 48-minute period, but the app must not present that duration or ritual details as universal.

- A future practice guide may ask whether a person wants silence, a bell, a reading, or no prompt, and may offer a flexible timer only after expert review. Do not choose a universal duration or method for them.
- Label each practice guide with its tradition/community and source; make variation explicit and invite people to follow their own teacher/community.
- Provide a simple timer and gentle start/end controls; keep it usable without account or network.
- Never claim to confer religious status or replace a teacher's instruction.

**Exit check:** Jain subject-matter review, sourced variants, accessible timer controls, no default prescription, and explicit privacy review of preferences.

## Phase 3 — private journaling

- **Current working source:** Journal is a direct bottom-navigation destination. A person moves from year overview to month overview to a read-first entry screen, or searches and filters entries. New writing, saved detail, and editing have distinct screens. Lists request a short excerpt and load full text only when an entry is opened.
- Reflection handoff stores the selected, source-linked question in separate `reflection_id`, `reflection_title`, and `reflection_prompt` columns. It does not append prompt text to writing; an editor can remove the one attached question. The export labels the question separately too.
- **Schema migration:** source schema version 2 adds nullable reflection fields, a captured local creation date, and archive indexes in a transaction. It preserves existing v1 entry text and does not try to parse previously copied prompts out of anyone's body. Legacy local dates are backfilled using the device timezone at migration time because v1 stored no original timezone. Migration and archive behavior have not yet been checked on an installed binary containing a real v1 journal.
- **Build boundary:** iOS build 14 (1.0.0) is VALID and assigned to internal Family as of the December 9, 2026 09:56 UTC Apple status check. Build 13 is the previous valid internal binary. Install build 14 over populated version 1 data and review it before calling the redesign beta-ready.
- Entries remain in standard SQLite in the app sandbox. This source does not add server upload/sync, mobile sign-in, custom database encryption, a journal passcode, or a new permission. Apple/Android device backups may include app data. See [Journal storage and privacy](JOURNAL_PRIVACY.md) for the source audit, explicit sync decision, migration, and device checklist.
- **Next reliability item:** unfinished new writing is not yet auto-saved. In-app navigation warns before discard, but force-closing the app can lose an unsaved composition. Add local draft recovery and promote a draft to an entry atomically before broad public release; keep it entirely on-device.
- Export is a deliberate action through the system share sheet. It creates a temporary plain-text copy; a destination the person chooses may retain a separate copy.
- Check migration over existing entries, entry search, year/month navigation, save confirmation, back/discard behavior, edit/delete/export, backup/restore, app-switcher covering, VoiceOver/TalkBack, larger text, keyboard behavior, and local data removal on real devices. Do not claim the app prevents another person with access to an unlocked device from reading entries.
- Avoid generating advice from sensitive religious reflections. If later considered, require an explicit, informed opt-in and a privacy/security review.

**Exit check:** privacy text matches the exact build, physical-device checks cover app-switcher behavior and backup settings, deletion and export work, and there is no journal content in notification payloads, telemetry, crash logs, or network requests.

## Phase 4 — website account personalization

The website account page has source code for choosing up to three learning paths. It is explicit, private, editable, and separate from Jain-practice preferences. The preview D1 table is ready, but preview Google sign-in is not configured; the production table and deployment are still pending. Treat this as source code only. See [Website reading-path choices](ACCOUNT_PREFERENCES.md). The mobile app does not sign in or share website account state. Do not imply that website sign-in works in the mobile app.

Keep the first release deliberately small: only a reader-selected learning path, with a clear save and clear action. Do not add reading cadence or religious-practice preferences until readers ask for them and Jain reviewers have helped shape the wording. Do not infer a person's Jain identity, observance, sect, or level of commitment from the topics they read. Do not rank users or create streak pressure. A person's chosen preferences should remain private, easy to clear, and never shown publicly.

Before connecting mobile accounts, choose a supported native sign-in flow, explain exactly what syncs, and establish server-side access controls, data retention, recovery, and deletion. Sync preferences only after a person opts in. Keep journal entries and reading notes local by default; do not silently merge them into profile data. Apple requires in-app account deletion if the mobile app offers account creation. Reassess Apple's privacy label, Google Data safety, privacy policy, and website account design together. See the account task in [the product backlog](PRODUCT_BACKLOG.csv).

## Jain-informed design guardrails

- Treat ahimsa and care as interaction principles: gentle language, no coercive reminders, and no competitive scores.
- Reflect anekantavada by showing sources, multiple perspectives, and community differences.
- Apply aparigraha to data collection: keep as little as possible, local-first, with understandable deletion.
- Make the user's own chosen practice authoritative; app content is educational, not a substitute for a teacher or community.
- Have Jain readers from more than one background review practice prompts before release.
