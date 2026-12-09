# Practice reminders and a future planner

This guide explains what the app does today, what a larger planner might do, and what must be decided before anyone builds one. It is written so a reader can discuss the product without needing to read the code.

## Current behavior

There are three separate choices in the current source:

1. **Reflection themes** filter a small collection of contemporary, source-linked questions. They are not religious observances or instructions.
2. **A prompt reminder** is an optional local notification that opens the Reflect screen.
3. **One practice reminder** lets a person enter their own optional name for a practice they already follow.

The two notification types share the same selected days and local clock time. The app schedules one generic notification per selected day. It does not put the personal label or selected theme in the notification. It does not explain a ritual, track whether a practice happened, show a timer, build a streak, or sync this information to the website account.

The latest iOS candidate is build 14, VALID and assigned to internal Family as of December 9, 2026 at 09:56 UTC. It includes the source change that separates prompt themes from reminder type and the Study-home feedback fix. The owner still needs to check build 14 on a physical iPhone before wider testing. See [TestFlight feedback](FEEDBACK_LOG.md) and [owner steps](TESTFLIGHT_OWNER_STEPS.md).

## Three possible product sizes

| Option | What it would do | Benefits | Costs and risks | Current decision |
| --- | --- | --- | --- | --- |
| One user-defined reminder | Keep one personal name and the chosen days/time, beside the optional prompt reminder. | Simple, private, low-data; already supported by the source. | A person who follows several independent routines cannot schedule them separately. | Keep as the current source behavior until build 13 receives device review and Jain-reader feedback. |
| Several user-defined reminders | Let a person create and name multiple reminders, possibly with different days and times. The app would not supply the practice content. | Could support readers who manage more than one routine. | More saved data; more scheduled notifications; higher chance of duplicate or stale schedules; requires settings migration, deletion/export choices, and device testing. | Consider only after Jain-reader feedback and a clear storage/schedule decision. |
| Practice guide or tracker | Add practice descriptions, steps, timing, suggested cadence, or completion history. | Could go beyond a notification into actual practice support. | This content can vary across Jain traditions and personal circumstances. It also collects more sensitive behavior history and could imply endorsement or pressure. | Do not add automatically. It requires qualified Jain editorial review, privacy design, and explicit product approval. |

The current feedback supports a clearer reminder choice and a way to name the user's own practice. It does not specify how many independent routines people need, whether those need separate schedules, or what Jain practice guidance should say. Those are open questions, not assumed requirements.

### Why the app does not define a universal Sāmāyika routine

This is a product boundary supported by scholarship, not a claim that the practice is unimportant. A peer-reviewed study explains that *sāmāyika* can refer to a restraint vow or to a ritual practice, and notes that some details vary across Jain traditions. A study of Śvetāmbara ritual history documents disagreement among teachers about the order of related observances. These historical studies do not describe every Jain community today; they do show why the app should not invent one checklist and present it as universal. See Simon Winant, [“Holding Out for a Husband ‘til the End of the Fast”](https://www.mdpi.com/2077-1444/16/3/314), *Religions* 16(3), 2025, especially the discussion of sāmāyika; and Paul Dundas, [“Textual Authority in Ritual Procedure”](https://www.pure.ed.ac.uk/ws/portalfiles/portal/8470051/Textual_Authority_in_Ritual_Procedure.pdf), *Journal of Indian Philosophy* 39 (2011).

## What needs to be decided with Jain readers

Ask multiple Jain readers from more than one community to review the **feature shape and wording**, not to approve one universal routine. Record disagreements rather than smoothing them into a single answer.

- Is one personal practice reminder enough for an initial release, or do people need more than one?
- If there are several reminders, should each have its own days/time or should one schedule apply to all?
- Does “A practice I choose” feel clear and respectful? Is “Sāmāyika / Samayik” a useful example, or does it accidentally make one practice sound like the expected default?
- Should the user supply every label, with the app offering no preset practice list?
- Should a notification stay generic on the lock screen, even when the person has entered a label? The current default is yes.
- Is any guide or progress history useful? If so, what sources, traditions, reviewer qualifications, consent, deletion, and privacy language would it need?
- Which languages need human-reviewed labels and accessibility names before the feature is offered to those readers?

These answers should come from people with relevant Jain knowledge and lived experience. A product benchmark or a single comment cannot establish what a community practices.

## Storage and migration choices

### Keep the current local boundary

Reminder preferences use local device storage. Device backups may include app data according to Apple or Android settings. Learn About Jainism does not currently sync journal entries or reminder choices through the website account.

For a larger reminder list, the possible record could contain only:

```text
opaque local ID
optional name typed by the reader
selected weekdays
local time
IDs for notifications the app scheduled
IDs that still need cancellation
```

It should not contain suggested ritual steps, completion counts, notes about the reader's observance, or a tradition assignment unless reviewers and the product owner explicitly require them. A maximum item count should be chosen from tests of actual operating-system notification limits and recovery behavior, not guessed here.

### Preserve existing readers' choices

Build 11 and earlier installs use a single settings record containing selected themes, one shared days/time schedule, an optional practice choice and label, and scheduled notification IDs. Current source adds an explicit `reflectionReminder` choice while retaining the same storage key and schedule shape. Any future multi-practice migration must:

1. keep existing themes, selected days/time, personal label, reminder status, and notification IDs;
2. convert an old theme-based reminder into the prompt-reminder choice without adding a second notice;
3. convert the existing practice flag and optional label without inventing a practice name;
4. avoid cancelling old notifications until the replacement record has been saved;
5. retain failed cancellation IDs for a later retry; and
6. fail closed on unreadable data instead of silently replacing it with an empty list.

The exact data shape is not selected. A future design must choose between one shared schedule with several selected reminder kinds and several independent schedules. Those choices change how existing scheduled IDs can be retained safely.

### Keep account sync out until requested and designed

Adding reminders to the website account would change the data boundary. It would require authentication rules, server storage, account export/deletion, conflict handling between devices, provider retention, updated public privacy terms, and Apple/Google store-form review. This is not needed to clarify or improve the current local reminder and should not be added as an implementation shortcut.

## Implementation gate

Do not build a multi-practice planner until all items below are decided and recorded:

1. Jain readers from more than one community review the names, examples, and whether app-provided practice content is wanted at all.
2. The owner chooses one shared schedule or a separate schedule per practice.
3. The owner chooses whether data remains local and whether a reader can export/import it; account sync remains a separate decision.
4. A migration preserves every existing choice and schedule identifier, with partial schedule failures tested.
5. A tested maximum keeps notification usage bounded while leaving room for other app notifications.
6. The lock-screen copy remains generic by default and personal labels never enter a notification payload unless the privacy choice is reviewed.
7. The feature has accessible names and labels, device tests, update/removal behavior, and accurate release/privacy disclosures.

Until these decisions are made, the source's one user-defined reminder is the deliberate scope. This is a product and privacy boundary, not a claim that other Jain routines do not exist.

## Related documents

- [Daily reflection and reminder feature](REFLECTION_REMINDERS.md)
- [Journal storage and privacy](JOURNAL_PRIVACY.md)
- [Privacy and permission audit](PRIVACY_PERMISSION_AUDIT.md)
- [Product plan](PRODUCT_PLAN.md)
- [TestFlight feedback log](FEEDBACK_LOG.md)
