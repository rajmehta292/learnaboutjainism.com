# Mobile product plan

The app should help people learn and reflect without implying that one Jain tradition, schedule, or observance is universal. Guidance is optional and should invite reflection rather than judge a person's practice.

## Phase 0 — make the reading app dependable

**Now:** finish the library expansion and tab safe-area fixes; verify deep links, accessibility, offline cache, saved topics, privacy copy, and actual iPhone/iPad behavior. Keep articles clearly sourced and honest about variation across Jain communities.

**Exit check:** no critical navigation or data-loss issue; store screenshots and privacy answers match this release.

## Phase 1 — optional daily reflection and reminders

- **First implementation is in iOS build 8, which Apple marked `VALID` December 3, 2026.** Complete iOS device checks before external beta; Android still needs its own build and device checks.
- Let a person choose themes, weekdays, and local time. Permission is requested only after they turn reminders on and save their choices. Seven selected days use one repeating daily schedule; a smaller set uses one repeating weekly schedule per selected day.
- Start with a small library of reviewed, non-prescriptive reflections: ahimsa (careful action), anekantavada (many-sidedness), aparigraha (non-possessiveness), compassion, and mindful speech.
- Allow choosing themes and frequency, previewing an example, pausing, and turning reminders off without penalty.
- Keep schedules, selected themes, and notification identifiers on-device. The notification uses generic text (“A quiet reflection is here when you are ready.”); the selected theme and full prompt stay in the app and are not placed in notification data.
- Use operating-system local notifications, not server push. No APNs/FCM key, Expo push token, backend job, exact-alarm permission, account, or network request is needed. Android's notification library adds `POST_NOTIFICATIONS` and `RECEIVE_BOOT_COMPLETED` for permission and schedule restoration after restart; do not add `SCHEDULE_EXACT_ALARM` or `USE_EXACT_ALARM`.
- Do not use streaks, shame, claims of spiritual ranking, urgency, or default daily notifications.

**Exit check:** notification permission is genuinely optional; local schedules survive restart, weekday/time changes, and time-zone changes; pause/delete controls work; delivery is quiet; copy is reviewed by Jain readers across more than one community; Apple and Google permission/privacy declarations match the native build.

See [Daily reflection and reminder feature](REFLECTION_REMINDERS.md) for implemented behavior, storage/privacy boundaries, platform permissions, and a physical-device checklist. That document distinguishes code on the branch from features present in a released binary.

## Phase 2 — user-led samayik support

Samayika/samayik practices vary among individuals and communities. Some descriptions use a 48-minute period, but the app must not present that duration or ritual details as universal.

- Ask the person what length they prefer (including a flexible/custom option), whether they want silence, a bell, a reading, or no prompt, and whether a reminder is wanted.
- Label each practice guide with its tradition/community and source; make variation explicit and invite people to follow their own teacher/community.
- Provide a simple timer and gentle start/end controls; keep it usable without account or network.
- Never claim to confer religious status or replace a teacher's instruction.

**Exit check:** Jain subject-matter review, sourced variants, accessible timer controls, no default prescription, and explicit privacy review of preferences.

## Phase 3 — private journaling

- Begin with a local-only journal: date, optional prompt, free writing, edit/delete/export, and optional device authentication.
- Store entries in the device database with platform data protection; ensure logs, crash reports, search indexing, backups, and notifications never expose entry text.
- Explain that uninstalling or replacing a device can affect local entries. Make backup/export behavior understandable before offering it.
- Avoid generating advice from sensitive religious reflections. If later considered, require an explicit, informed opt-in and a privacy/security review.

**Exit check:** threat model, deletion/export tests, app-switcher privacy choice, backup behavior documented, and no content in telemetry.

## Phase 4 — account-based personalization, only if needed

The website already has Google sign-in and an account page that shows saved topics, reading progress, completed topics, and private notes. It does not yet offer a settings page where people choose learning interests, reading cadence, or Jain-practice preferences. The mobile app does not sign in or share website account state. Do not imply that website sign-in works in the mobile app.

First design a website preferences page with explicit, editable choices such as preferred language, learning path, topic interests, and optional reminder themes. Do not infer a person's Jain identity, observance, sect, or level of commitment from the topics they read. Do not rank users or create streak pressure. A person's chosen preferences should be private, easy to clear, and never shown publicly.

Before connecting mobile accounts, choose a supported native sign-in flow, explain exactly what syncs, and establish server-side access controls, data retention, recovery, and deletion. Sync preferences only after a person opts in. Keep journal entries and reading notes local by default; do not silently merge them into profile data. Apple requires in-app account deletion if the mobile app offers account creation. Reassess Apple's privacy label, Google Data safety, privacy policy, and website account design together. See the account task in [the product backlog](PRODUCT_BACKLOG.csv).

## Jain-informed design guardrails

- Treat ahimsa and care as interaction principles: gentle language, no coercive reminders, and no competitive scores.
- Reflect anekantavada by showing sources, multiple perspectives, and community differences.
- Apply aparigraha to data collection: keep as little as possible, local-first, with understandable deletion.
- Make the user's own chosen practice authoritative; app content is educational, not a substitute for a teacher or community.
- Have Jain readers from more than one background review practice prompts before release.
