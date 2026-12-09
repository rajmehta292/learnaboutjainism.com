# Ten-pass quality review

This is ten refinement passes over the current release work, with evidence separated from planned work. A “pass” can identify and fix an issue, or record a check that is still needed; it does not mean the entire mobile product is finished.

## Previous release update — December 7, 2026

Apple status was refreshed read-only on December 7, 2026 at 18:51 Pacific: iOS build 13 is upload COMPLETE, TestFlight VALID, and assigned to internal Family. The owner still needs to install it and check the Journal migration on an iPhone. External Family and Friends has no build 13; beta review and public App Review have not been submitted. The detailed quality snapshot immediately below is historical (December 4); its website, Android, and store-listing facts were not refreshed by the Apple check. See LOCAL_STATUS.md and RELEASE_TRACKER.csv for current Apple status.

## Current release update — December 9, 2026

Apple read-only status at 09:56 UTC reports build 14 upload `COMPLETE` and TestFlight `VALID`, assigned to internal Family. EAS build `165f5c3d-313e-4273-8182-7de50eb533d8` is `FINISHED` from commit `e9f824c63309`. Owner device checks have not happened. Family and Friends has no build 14; external beta review and public App Review remain unsubmitted.

## Study home follow-up — December 9, 2026

The latest TestFlight feedback pull found one build 13 Study-home screenshot report and no crash reports. The screenshot shows a repeated path title and an “Or open one topic” label with no visible topic rows, followed by visually similar path cards. Five IDs in the current first reading path resolve in the bundled catalog, so the screenshot does not match the data/source condition expected by the current implementation.

Cycle 17 now groups the guided start once, exposes up to three actual topic links, identifies the full path count and destination, makes “Browse all topics” a separate action, and uses compact rows for the remaining paths. A no-topics fallback points to Library without leaving an empty heading. Mobile lint, TypeScript, generated-catalog, and iOS/Android/web export checks pass. The Study fix is included in signed build 14, now VALID in internal Family. Dark mode, large-text wrapping, link activation, iPad behavior, and resolution of the screenshot discrepancy still require the owner to install and check that exact build.

## Historical release snapshot — December 4, 2026

- Apple reports iOS 1.0.0 build 12 upload `COMPLETE` and TestFlight `VALID`; it is assigned to the internal Family group. External Family and Friends has no build assigned, and build 12 has not been submitted for beta review. No same-version beta review is currently reported in progress.
- Android production build 6 (versionCode 6) finished at 15:10 UTC on EAS from mobile source commit `d8766b6679ce`. It is not uploaded to Google Play. The downloaded AAB was structurally read, but its signature was not cryptographically checked; no Android device check is recorded.
- EAS reports build 12 was produced from mobile source commit `643622c08003`; it includes UI refinements through UI15, the build 10 feedback fixes, and Program 3 cycles 13–15. Build 12 is ready for an owner iPhone check but has no physical-device evidence yet.
- The latest Apple feedback read returned 12 screenshot reports across builds 4, 5, 9, and 10, with no crash reports and no build 11 or 12 reports. The six latest feedback themes have source responses in build 11 and are carried forward in build 12. Device testing must establish whether further changes are needed.
- Cloudflare reports the production Pages deployment is successful on main at commit c508876330f9dcd996d6595dbd76827bc1698e6f. The public English, Hindi, and Gujarati home and privacy routes return HTTP 200; all three Coming Soon headings are visible, but none of the privacy pages contains the current branch's mobile disclosure. The source-link anchor is absent on all three production pages; the deletion anchor is present only in English.
- The localized mobile privacy copy passed the website build, link audit, and compiled-section checks, but remains on the branch. Production has not been updated; fluent-reader review of Hindi and Gujarati remains open.
- The owner still needs to install and check build 12 on the iPhone. After that, the Account Holder can assign build 12 to Family and Friends and submit it for beta review; testers can install after Apple approves it.

| Pass | Area | Refinement / result | Remaining proof |
| --- | --- | --- | --- |
| 1 | Feedback intake | Refreshed Apple's feedback API; found five screenshot reports across builds 4 and 5, including three missing build 5 reports; no crash reports. | Re-run `npm run mobile:feedback` before the next release. |
| 2 | Navigation | Article back returns to previous route when available, otherwise to library. | Deep-link and repeated navigation test. |
| 3 | Accessibility | Expansion control announces label, hint, and expanded state. | VoiceOver and TalkBack run-through. |
| 4 | Motion | Expansion respects the device's Reduce Motion setting and Android layout animation support. | Verify on physical iOS and Android devices, including Android New Architecture behavior. |
| 5 | iOS layout | Tab bar height includes safe-area inset. | Physical iPhone with home indicator; landscape and iPad. |
| 6 | Android layout | Platform icon set and safe-area padding are configured. | Gesture and three-button navigation on device. |
| 7 | Customer language | Removed internal editorial-status language from key home/article/about/path screens and public listing draft. | Search all localizations and inspect rendered screens. |
| 8 | Website clarity | Added translated mobile Coming Soon section with feature intent. Production build passed; static audit passed; all three localized exports contain the section. | Inspect the rendered layout at phone/tablet widths and after deployment. |
| 9 | Privacy | Build 9 includes the local-first optional reminder and on-device journal. Reminder wording stays general; journal text is not sent to the site or placed in notifications. | Check the exact binary's notification, journal, backup, sharing, and privacy disclosures on devices. |
| 10 | Release safety | Added Apple audit, feedback log, product plan, feedback-refresh command, local status snapshot command, and this evidence table. Build 9 is Apple `VALID` and assigned to internal Family; the latest preflight reports no same-version beta review still in progress. | Owner-device checks, external Beta App Review, screenshots, Apple/Google declarations, and public release review remain. |

## Ten refinement passes: visual feedback from builds 4 and 5

| Pass | Refinement | Result in current source | Remaining proof |
| --- | --- | --- | --- |
| 1 | Feedback completeness | Pulled all five screenshot reports from App Store Connect and confirmed no crash-feedback reports; three build 5 reports had been missed in the older log. | Refresh the feedback source before each release. |
| 2 | Home hierarchy | Removed the outlined panel around the app name; the headline, supporting sentence, and library action now sit directly on the page. | Check on iPhone and iPad with larger text. |
| 3 | Consistent surfaces | Changed reading-path cards from isolated outlined panels to open rows with dividers. | Verify visual rhythm on the full home screen. |
| 4 | Library scanning | Changed category cards to a simple list with subtle separators. | Confirm contrast, focus, and pressed states on iOS and Android; the app currently uses a light interface. |
| 5 | Expanded subjects | Removed the box around the expanded topic collection and the repeated subject label under every topic. | Verify the open/close state remains obvious to assistive technology. |
| 6 | Arrow alignment | Replaced text arrows with platform symbols at the trailing edge; title text can shrink and wrap without moving the symbol to a new line. | Confirm long-title wrapping on physical iPhone and iPad. |
| 7 | Touch targets | Category rows remain at least 68 points high; topic rows remain at least 68 points high. | Device check with one-handed use and larger display text. |
| 8 | Accessibility | Decorative chevrons are hidden from assistive technology; the parent topic link remains the announced action. | VoiceOver and TalkBack run-through. |
| 9 | Motion and navigation | Kept inline expansion, Reduce Motion handling, Android Back collapse, and article return behavior from the prior feedback fix. | Test transitions and scroll retention on the same iPhone build. |
| 10 | Release boundary | EAS build 9 was created from the pushed source after all five screenshot reports were incorporated; Apple marked the signed IPA `VALID` and assigned it to internal Family on December 3. | Install exact build 9 and complete device checks before external review. |

## Ten refinement passes: optional reflection reminders

The reminder feature is included in valid iOS build 9. This review checks design and code boundaries; it does not claim physical-device, religious-scholar, or store approval.

| Pass | Refinement question | Current decision / result | Proof still needed |
| --- | --- | --- | --- |
| 1. Religious humility | Could prompts sound like universal Jain rules? | Prompts are framed as optional questions and acknowledge differences across communities. | Jain readers from more than one community review every prompt and linked article. |
| 2. Consent | Can a notification appear just by opening the feature? | No; reminders default off and permission is requested only after a person opts in and saves. | Fresh-install iOS and Android permission-flow test. |
| 3. Least privilege | Does this need remote push or exact-alarm access? | No; Expo remote notification entitlement is disabled; code uses calendar repeats and no exact-alarm permission. | Inspect signed iOS entitlements and Android merged manifest. |
| 4. Lock-screen privacy | Does a private theme or journal text appear outside the app? | Reminder title/body are generic; theme is not in notification data; journal text is not used by reminders. | Inspect actual delivered notification and payload on devices. |
| 5. Data minimization | Are settings sent to a server? | Settings and IDs are stored in the on-device key-value store; code has no reminder network call. | Verify runtime network traffic and privacy declarations; article fetches remain separate. |
| 6. Scheduling correctness | Does every day selection cause the intended repeats? | Seven days use one daily trigger; fewer days use selected weekly triggers. | Test weekday boundaries, daylight saving, timezone change, and no duplicates. |
| 7. Recovery and idempotence | Can a failed replacement create a gap or leave stale schedules? | New schedule is created before old IDs are cancelled; failed cancellations are saved for a retry. | Simulate schedule/storage/cancel failures and Android reboot. |
| 8. Accessibility | Can assistive technology understand choices and save feedback? | Controls expose labels/checked states and the result uses a status role. | VoiceOver, TalkBack, large text, focus order, and high-contrast checks. |
| 9. Platform limits | Does web ask for a browser permission or promise exact time? | Web disables the switch; UI explains device support and delivery limits. | Test web build and both platform channels/settings. |
| 10. Release honesty | Could the site or store imply this is already shipped? | The website labels mobile features as coming soon. Build 9 is valid and assigned internally, but has not been tested on a physical device. | Install the exact build, complete device and religious-content review, then update store material to match proven behavior. |

## Ten refinement passes: local journal in current source

These passes review current working source. The journal is in signed iOS build 9; this review does not replace physical-device or privacy testing.

| Pass | Refinement | Result in current source | Remaining proof |
| --- | --- | --- | --- |
| 1. Honest privacy language | Does “private” imply an app lock or protection from anyone with the phone? | Copy says entries are stored on-device and someone with an unlocked device may read them; no separate passcode is offered. | Confirm the final copy in the built app and privacy page. |
| 2. Data minimization | Does the app collect journal data for a server feature? | Entries use a local SQLite database; this code path does not upload or sync them. | Inspect runtime network behavior in a device build and any future SDK additions. |
| 3. Query safety | Is entry text interpolated into SQL? | Entry text and IDs use bound parameters; schema SQL contains no user input. | Review future schema and query changes. |
| 4. Input boundaries | Can entries be unbounded or use unsupported categories? | UI and storage cap title/body lengths; categories are fixed; unknown saved categories display as Other. | Verify Unicode and long text on devices. |
| 5. Schema safety | Can an older app silently overwrite a newer schema? | A future `user_version` is rejected; failed database initialization can retry. | Exercise upgrades/downgrades with real builds and preserve existing entries. |
| 6. Failure and loss | Are unsaved edits discarded silently? | Switching notes or canceling an edit prompts first; save/delete failures keep the editor content and show a message. | Test database interruption and app termination during editing. |
| 7. Screen visibility | Is journal text left on screen when the app backgrounds? | The journal screen replaces its contents on non-active AppState changes. | Inspect app-switcher snapshots; the operating system controls snapshot timing. |
| 8. Export and backup | Is export automatic or backup behavior overpromised? | Export is user-initiated through the OS share sheet; copy warns that destinations may retain it and device backup may include app data. | Test backup choices and exports on iPhone and Android. |
| 9. Accessibility | Can the flow work with assistive technology, large text, and keyboard? | Controls have labels, roles, selected states, touch heights, pagination, and status feedback. | VoiceOver/TalkBack, Dynamic Type, keyboard, rotation, and small-screen review. |
| 10. Release boundary | Could readers assume build 9 is public-ready because it contains the journal? | Project map, release guide, and journal guide say build 9 is internal-only and still needs device/privacy checks. | Complete those checks before inviting external testers. |

## Ten refinement passes: user-labeled practice reminder in current source

The practice reminder only records a choice the person makes. It does not prescribe a Sāmāyika duration, ritual, or tradition. The new choice is in iOS build 9 but not yet checked on a device.

| Pass | Refinement | Result in current source | Remaining proof |
| --- | --- | --- | --- |
| 1. User authority | Does the app define the person's practice? | A person may enter their own optional label and is directed to their own teacher or community. | Jain-reader review across communities and languages. |
| 2. Consent | Can it schedule without deliberate opt-in? | Reminders start off; permission follows chosen settings, opt-in, and Save. | Fresh-install iPhone/iPad and Android check. |
| 3. Persistence | Does a practice-only reminder survive reopening without a reflection theme? | Normalization accepts a practice choice as a valid reminder type; an edge case that reset it was fixed. | Confirm save/reopen/off/on behavior on devices. |
| 4. Lock-screen privacy | Does the user's label reveal a religious practice? | Notification title/body and payload remain generic; label stays in local settings. | Inspect delivered notification and history on both operating systems. |
| 5. Least privilege | Does the choice need push credentials, location, or exact alarms? | No remote push, account, location, APNs/FCM key, or exact-alarm permission is added. | Inspect signed entitlements and Android merged manifest. |
| 6. Existing settings | Can older preferences still load? | Missing fields normalize to defaults; new fields do not require a destructive reset. | Upgrade from build 8 without losing reminder choices. |
| 7. Schedule changes | Can retries leave duplicates? | Replacement schedules precede cancellation; failed cancellations are persisted for retry. | Test permissions, scheduler, storage, reboot, time zone, and DST. |
| 8. Accessibility | Are choices understandable? | Practice choice exposes checkbox role/state; optional label has a label and length cap. | VoiceOver/TalkBack focus, large text, contrast, and interaction checks. |
| 9. Faithfulness | Does copy present one form or duration as universal? | No timer, duration, ritual sequence, or spiritual score is included. | Source and review any future educational practice guide. |
| 10. Release accuracy | Is current source presented as already available? | Build 9 contains the optional practice label and docs distinguish internal availability from external release. | Inspect the binary on-device; update store/privacy materials before external beta. |

## Ten refinement passes: website mobile section

The English, Hindi, and Gujarati Coming Soon section is present in production. A December 3 check confirmed the section heading on all three localized routes, but the current working branch has since refined the body and journal wording. Production still serves the earlier wording; do not describe the latest copy edit as deployed until the next integration and live comparison.

| Pass | Refinement | Result in current source | Remaining proof |
| --- | --- | --- | --- |
| 1. Release clarity | Could visitors think the apps are downloadable now? | Current source says the apps are being prepared and store links follow testing and review. | Production has the section but still serves the earlier body copy; compare after integration. |
| 2. Platform coverage | Are planned platforms named? | iPhone and Android appear in each locale. | Verify all localized production routes. |
| 3. Jain context | Does copy relate to Jain learning and practice? | It describes daily learning, reflection, and user-chosen practice. | Jain-reader review of translated terms. |
| 4. Non-prescription | Does it promise one mandatory routine? | Reminders are optional and copy respects the person's tradition. | Review future artwork and marketing for pressure language. |
| 5. Privacy accuracy | Does it imply account sync is live? | Current copy does not claim accounts or cross-device sync. | Preserve this boundary until account infrastructure ships. |
| 6. Language parity | Does the section exist in every published language? | Message keys exist in English, Hindi, and Gujarati. | Validate keys and rendered text after build. |
| 7. Responsive layout | Does it adapt to narrow screens? | CSS becomes a single-column layout at narrow widths. | Review phone, tablet, and desktop browser sizes. |
| 8. Accessibility | Is content semantic and scannable? | A heading, feature list, and library action are present. | Keyboard, screen reader, contrast, and zoom review. |
| 9. Link usefulness | Does the action lead somewhere real? | It links to the learning library, not a dead store button. | Check localized destinations. |
| 10. Production integration | Is source consistent with the deployed website? | The section is live, but the current source copy is newer than the production body text. | Integrate/deploy the copy update and compare all three live routes. |

## Ten refinement passes: website account reading paths

The preferences feature is in source and the isolated preview database now has its table. Production remains unchanged and has no table; preview sign-in is not configured, so the feature is not live or end-to-end tested.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Clear choice | Does the reader understand what is being saved? | A signed-in reader selects up to three paths; translated names come from the existing Start Here content. | Review the account page in English, Hindi, and Gujarati. |
| 2. Consent | Does the site guess preferences from reading history? | No; only the reader's explicit checkbox choices are stored. | Confirm no future analytics pipeline reuses the choice. |
| 3. Sensitive inference | Could a path imply a belief or observance? | Copy says this represents a learning interest, not identity or practice; the site does not infer religion, sect, or vows. | Jain-reader review of localized wording. |
| 4. Data minimization | Are full titles and descriptions duplicated in the profile? | No; the database stores only stable path IDs. Preview now has the JSON constraint and account-delete foreign key. | Inspect the production schema after migration. |
| 5. Access control | Can another account read or overwrite the choice? | Every endpoint operation requires a reader session; writes check same origin and use prepared SQL. | Test with two separate accounts after preview OAuth is configured and after production deployment. |
| 6. Input limits | Can a forged request store arbitrary content? | Fourteen route tests cover the fixed allowlist, maximum count, duplicate normalization, wrong types, malformed/oversized/non-JSON input, and no write on rejected input. | Verify per-account isolation with real accounts after preview sign-in is configured. |
| 7. Failure behavior | Can a failed preferences request erase the rest of the dashboard? | Preferences load independently; tests verify D1 read/write failures return private service errors, and the UI disables only that panel. | Exercise the dashboard with a live preview outage and malformed API response. |
| 8. User control | Can a reader revise or remove the choice? | Save and clear route behavior pass with synthetic data; account deletion includes the preferences row. | Verify reload and account deletion in an authenticated migrated environment. |
| 9. Accessibility | Are controls understandable without sight or precise pointer use? | Native fieldset/legend, labeled checkboxes, status feedback, and responsive rows are used. | Keyboard, screen reader, zoom, contrast, and narrow phone checks. |
| 10. Honest rollout | Could the source look like a feature already live? | Docs record preview schema ready, production table absent, preview sign-in unavailable, no migration ledger, and no deployment. | Reconcile migration history, migrate production, deploy, and verify real signed-in accounts before calling it live. |

## Ten refinement passes: daily reflection to journal

This connects a selected daily prompt to the existing local journal. It does not add automatic entry creation, sync, or notification content.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Continuity | Does the journal show the prompt the reader just opened? | Reflect passes a stable prompt ID; Journal resolves that ID against its bundled reflection list. | Open several themes on a native device and confirm each matching title and prompt. |
| 2. Data minimization | Does navigation carry prompt or journal text? | It carries only the fixed prompt ID; route params contain no reader-written text. | Inspect actual iOS and Android navigation URLs/logs. |
| 3. Explicit choice | Is prompt text saved automatically? | No; Journal shows the prompt for context and only adds it after the reader taps the add button. | Confirm no text is written to SQLite before the tap. |
| 4. Draft safety | Does adding a prompt overwrite writing? | The helper preserves the existing draft and inserts a clear paragraph break. | Try long and multi-line drafts on iPhone and Android. |
| 5. Duplicate prevention | Can a double tap or repeat add duplicate the prompt? | The helper detects an existing exact prompt and leaves the draft unchanged. | Test rapid repeated taps with TalkBack and VoiceOver. |
| 6. Invalid input | Can a deep link choose arbitrary text or crash the editor? | Only an exact bundled ID is accepted; missing, unknown, and non-string values use the daily fallback. | Open malformed links on both platforms and verify recovery. |
| 7. Privacy | Could the prompt leak through notifications or remote services? | The reminder remains generic; no user text is added to the route or network request. | Inspect a signed binary, notification payload, and app logs. |
| 8. Accessibility | Can a reader understand the context and action? | The journal labels the prompt and has a specific add-action label in plain language. | Check focus order, VoiceOver/TalkBack announcements, and large text. |
| 9. Offline use | Can the reader continue without a network connection? | The prompt list and route lookup are bundled; journal persistence remains local SQLite. | Verify from a cold start in airplane mode on both platforms. |
| 10. Honest rollout | Could documentation imply it is already publicly shipped? | Build 9 includes this handoff but remains in internal TestFlight; external review and App Store release are separate. | Confirm prompt and privacy behavior on-device before external beta. |

## Ten refinement passes: Jain reflection sources and article display

This pass improves source transparency and prevents incomplete editorial records from being presented as verification. It is a research and code pass; the prompts still need review by Jain readers from more than one community.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Source identity | Can a reader tell what text or scholarship supports each prompt? | All five prompts now link to a named, specific reading. | Check links on iOS and Android devices and confirm they open in a usable browser. |
| 2. Text tradition | Could an old translation be presented as all Jain traditions' view? | The Ācārāṅga link identifies Jacobi's 1884 translation; the research note identifies it as a Śvetāmbara canonical text. | Jain reader to check wording and community framing. |
| 3. Anekāntavāda accuracy | Could “many perspectives” be mistaken for relativism or “every opinion is right”? | Prompt now asks about unconsidered facts or standpoints and explicitly avoids that simplification. | Review the exercise with a Jain philosophy reader. |
| 4. Aparigraha care | Could the prompt shame people or urge them to give up property? | It asks people to notice attachment without judgment or an immediate change; context says it is not a formal vow. | Review for householders' and mendicants' different commitments. |
| 5. Compassion context | Is a compassion prompt being passed off as a complete doctrine? | Its source is chapter 7 of the Tattvārtha Sūtra and its context notes numbering differences in commentary versions. | Confirm exact passage interpretation against the chosen edition. |
| 6. Truthful speech | Does the app quote a modern sentence as scripture? | Careful-speech prompt is labeled a modern reflection inspired by the vow and commentary, not a quotation. | Jain reader review; check Gujarati/Hindi equivalents before translating. |
| 7. Source rights | Does linking require copying a modern translation into the app? | The app stores short title labels and fixed links, not translated passages; links open in the device browser and the privacy page explains destination-site connection data. | Recheck rights if any passage text is later added. |
| 8. Citation display | Could generated legacy source records look verified? | Topic pages show source lists only when the shared validator finds a complete date-valid editorial record with sourced locators. | Build audit and inspect representative draft pages in a browser. |
| 9. Refresh integrity | Can a database article update clear the intro status without full review evidence? | The client recomputes the same strict review check on fetched published content; incomplete records keep the starting-point label and notice. | Test both complete and incomplete remote-content responses. |
| 10. Sacred text safety | Could a future scripture page publish unverified segments with a small warning? | `ScriptureReader` now withholds segments, notes, and source links without a complete source record. | Verify rendered page behavior if this currently unused component is later wired into a route. |

## Ten refinement passes: local reminder recovery

This pass hardens the reminder lifecycle against partial scheduling, interrupted writes, corrupted settings, and old schedules from build 8. It changes only local notifications and stores no additional personal information in notification content.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Ownership | Can cleanup cancel notifications from another feature? | New reminders carry a fixed, non-personal ownership marker; only marked reminders and the known build 8 reflection format qualify. | Verify scheduled notification records on both platforms. |
| 2. Orphan detection | What if the app crashes after scheduling but before saving an ID? | Startup compares app-owned scheduled requests with saved IDs and cancels untracked reminders. | Simulate interruption around schedule/save on devices. |
| 3. Upgrade path | Will build 8 reminders survive the new ownership scheme? | The old fixed title plus `screen: reflect` route is recognized and saved IDs remain tracked. | Upgrade from build 8, then edit and disable reminders. |
| 4. Invalid state | Can corrupt or incomplete preferences leave ghost reminders? | Invalid enabled settings move known IDs into pending cleanup; schedule planning rejects invalid days or times. | Exercise malformed stored values in a native build. |
| 5. Partial scheduling | If a weekly schedule fails midway, are already-created entries remembered? | The code attempts rollback; failed cancellation IDs are persisted for retry, and marked orphans can still be found if storage also fails. | Inject a scheduler failure and a storage failure on device. |
| 6. Replacement safety | Can updating a schedule create a gap? | Replacement requests are created and recorded before old requests are canceled. | Change time and days repeatedly; check for duplicates and gaps. |
| 7. Seven-day behavior | Does choosing every day create duplicate weekly schedules? | The pure planner creates one daily request for seven unique valid days. | Confirm OS display and delivery on iPhone and Android. |
| 8. Privacy | Does recovery metadata reveal a theme, practice label, journal text, or account? | The marker identifies only the feature; notification wording and payload remain generic. | Inspect lock-screen content and payload in signed builds. |
| 9. Testability | Can choice normalization and cleanup selection be checked without a phone? | Node's built-in test runner covers malformed settings, daily/weekly plans, invalid times, legacy compatibility, and orphan detection. | Run device-level notification tests; pure checks do not simulate the OS. |
| 10. Honest rollout | Could docs make these fixes sound shipped? | Backlog and reminder guide mark the recovery work as current source; build 8 remains earlier. | Create a new build only after owner-device and Jain-reader checks. |

## Current code checks

### UI04 — mobile catalog reader-facing boundary (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Canonical ownership | Did the repair modify website source content? | No. The website ontology and learning-path files remain canonical and untouched. |
| 2. Projection safety | Can any `purpose` value enter the generated catalog? | No. The projection never reads or copies this field, including when it contains long editor instructions. |
| 3. Schema compatibility | Does the checked-in contract match the runtime guard? | Yes. Both use schema version 1; generation/check agree on 50 domains, 1,401 topics, and six paths. |
| 4. Stable identity | Did topic or path IDs/order change? | No. The existing generated-data equality test passes against canonical inputs. |
| 5. UI consumers | Is any screen reading a removed domain-purpose value? | No consumer referenced it; there was no visible layout change in this repair. |
| 6. Network scope | Did this add a fetch or service dependency? | No. Catalog generation is local and deterministic. |
| 7. Payload boundary | Does the mobile artifact carry the editorial strings? | No. A regression test searches serialized projection output for distinctive fixture text. |
| 8. Documentation | Does the beginner guide explain the field boundary? | Yes. It calls `purpose` an authoring aid and describes how reviewed reader summaries must be added separately. |
| 9. Regression coverage | Do the focused and workspace checks pass? | Mobile suite 40/40, catalog freshness, mobile/root lint, mobile/root TypeScript, account suite 57/57, and Next build pass; Expo exports iOS/Android/web. |
| 10. Evidence limits | Was this checked in a native device or updated beta? | No. Build 9 predates UI01–UI04; device screenshots, accessibility checks, and signed-build validation remain outstanding. |

The build is source-clean by automated checks; this cycle does not claim production or device readiness.

### UI05 — subject-area navigation preview (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Source | Is the preview derived from canonical visible topic titles? | Yes. The first topic in each generated domain order supplies the label. |
| 2. Truthfulness | Could the preview be mistaken for a domain summary? | It is explicitly labeled “First topic,” so it describes list order only. |
| 3. Editorial boundary | Can ontology purpose/editorial notes appear here? | No. The label receives only `domain.topics[0]?.title` from the reader-facing catalog. |
| 4. Count | Does the row retain useful scope context? | It keeps the existing exact topic count above the first-topic preview. |
| 5. Long text | Does a long title get sliced or hidden? | No truncation was introduced; the text may wrap and the row grows with content. |
| 6. Empty data | Does a missing first title crash or produce malformed copy? | The pure helper returns a neutral “Explore this subject area” fallback. |
| 7. Screen readers | Does an explicit Pressable label hide the new visual context? | The accessible label includes subject, singular/plural topic count, and the first-topic label. |
| 8. Privacy | Does this depend on user preferences, network, or tracking? | No. It uses the static generated catalog only. |
| 9. Verification | Did checks cover current mobile and website builds? | Mobile tests 43/43, mobile lint/typecheck, Expo iOS/Android/web export, root lint/typecheck, account tests 57/57, and website build pass. |
| 10. Evidence limits | Was the preview inspected on device at larger text? | No. iPhone/iPad and VoiceOver/TalkBack checks remain open; build 9 predates the change. |

The preview gives a reader a concrete place to begin while preserving the distinction between a topic index and a reviewed account of Jain teachings.

### UI06 — Library scan density and metadata rhythm (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Density | Did adding the preview create an unnecessary third text line on every subject? | The count and first-topic cue now share one secondary line. |
| 2. Readability | Are title and metadata hierarchy still distinct? | Subject title remains 16-point semibold; secondary count/preview remains 12-point muted text. |
| 3. Long labels | Can a long first-topic title be read completely? | Metadata uses natural wrapping, with no line cap or fixed row height. |
| 4. Row rhythm | Do subject rows reserve enough touch and icon space? | A 72-point minimum row and 12-point vertical padding keep a consistent baseline; the full row remains tappable. |
| 5. Expansion | Did the compact overview change expanded topic content? | No. Topic order, topic rows, and the close control are unchanged. |
| 6. State clarity | Is only the current subject expanded, with an announced state? | The screen still stores one expanded domain ID and exposes `accessibilityState.expanded`. |
| 7. Motion | Does list motion still honor Reduce Motion and Android Back? | Existing motion guard and BackHandler behavior are unchanged. |
| 8. Accessible context | Does the semantic label remain more complete than the compact visual line? | It announces the subject, singular/plural topic count, and first-topic orientation. |
| 9. Regression gate | Did current workspace checks pass? | Mobile tests 44/44, lint/typecheck/catalog check, iOS/Android/web export, root lint/typecheck, account tests 57/57, and website build pass. |
| 10. Device proof | Has row wrapping and spacing been checked at large text on a device? | No. This remains open for iPhone/iPad and VoiceOver/TalkBack review; build 9 is older. |

The adjustment is a source-level density refinement. It does not claim pixel-accurate native appearance.

### UI07 — Library search counts, bounds, and recovery (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Exactness | Is the result total distinct from the displayed subset? | Search scans all 1,401 indexed topics for the exact count and stores only the first 80 matching rows. |
| 2. Boundary | Is exactly 80 mislabeled as “80+”? | No. Exactly 80 reports 80 matching topics; only totals above 80 get “Showing the first 80 of N.” |
| 3. Bounded rendering | Can a broad query mount every matching row? | No. A pure search helper caps rendered references at 80 while counting all matches. |
| 4. Ordering | Does search reorder topics unexpectedly? | No. It preserves canonical catalog order. |
| 5. Match semantics | Are accents and case handled predictably? | Matching normalizes diacritics and case in query, title, and subject text. |
| 6. Query size | Can pasted text cause unbounded search work? | Text input and helper both limit search terms to 120 characters. |
| 7. Clear path | Can users clear text on both iOS and Android? | A visible labeled 44-point clear control resets the query and returns to subject areas; native-only clear UI is no longer relied on. |
| 8. Empty state | Does a no-match query give useful recovery? | It repeats the query and suggests trying a Jain term or subject name. Blank input shows categories instead of a false empty state. |
| 9. Regression gate | What passed for the current code? | Mobile tests 49/49, mobile lint/typecheck/catalog check, all-platform export, root lint/typecheck, account tests 57/57, and Next build pass. |
| 10. Device proof | Has the keyboard, clear affordance, and VoiceOver/TalkBack behavior been checked on phones? | No. Physical-device text-input, keyboard, and screen-reader checks remain required; build 9 predates this code. |

The 80-row cap is a bounded presentation choice, not a claim that only 80 topics match.

### UI08 — responsive content column for iPad and wide windows (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Coverage | Which screens use the shared shell? | Study, Library, Topic, reading path, Journal, Reflect, Saved, About, and not-found pages all inherit the new column. |
| 2. Phone behavior | Does the column keep the existing phone gutters? | Yes. The ScrollView still owns the existing 22-point page padding; the inner frame fills that available width. |
| 3. Wide behavior | Does reading width stop growing on large iPads or resizable windows? | The shared frame is capped at 760 React Native layout points and centered. |
| 4. Responsiveness | Is layout based on model names or fixed orientation? | No. Width is 100% of the available scroll content until the maximum, so rotation/window changes relayout naturally. |
| 5. Insets | Are safe-area edges still handled by the existing wrapper? | Yes. `SafeAreaView` remains the outer container with top/left/right edges. |
| 6. Scrolling | Does the page remain vertically scrollable with keyboard tap behavior? | The existing `ScrollView` and `keyboardShouldPersistTaps="handled"` remain unchanged. |
| 7. Footer | Did the shared footer move outside the readable column? | No. Children and optional footer remain in the same content frame. |
| 8. Contract | Does the frame have a simple regression contract? | A unit test checks full available width, centered alignment, and the 760-point upper bound. |
| 9. Regression gate | What passed for the current source? | Mobile tests 50/50, mobile lint/typecheck/catalog check, Expo iOS/Android/web export, root lint/typecheck, account tests 57/57, and website build pass. |
| 10. Device evidence | Was the 2018 iPad or a simulator used to confirm text width? | No. A native layout screenshot and large-text review remain open; this source change is not in build 9. |

The frame constrains all shared pages uniformly. Topic typography itself was not changed in this cycle.

### UI09 — Study home starting point and path hierarchy (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Starting point | Is there one clear first route for someone new? | The canonical first path, “Jainism: the basics,” is now the first named starting point. |
| 2. Direct entry | Can someone open a topic without committing to a sequence? | Three first-path topics appear immediately below it as direct links. |
| 3. Path choice | Are alternative routes visually distinguished from the default start? | Remaining paths sit under “Explore more / Other reading paths.” |
| 4. Optionality | Could a reading route sound like a required religious practice? | Copy identifies it as an optional reading route and says any topic can be chosen at any time. |
| 5. Canonical order | Were content records or route IDs rewritten? | No. The first catalog path is the curated start; other paths retain their source order and exact IDs. |
| 6. Quick-start scope | Does the shortcut expose only the first few path topics? | Yes. It uses the first three resolved topic IDs from the same path in the same order. |
| 7. Empty data | Does the page assume that at least one path exists? | The first-path and more-path sections render only when those records exist; the general Library action remains available. |
| 8. Accessibility | Are path cards usable and described as optional links? | Cards retain full-row links; their labels include title/description and their hints state that they open an optional reading path. |
| 9. Regression gate | Did current checks pass? | Mobile tests 52/52, mobile lint/typecheck/catalog check, Expo iOS/Android/web export, root lint/typecheck, account tests 57/57, and Next build pass. |
| 10. Device proof | Was this visual hierarchy checked on a signed iPhone or iPad build? | No. It remains a source change; native screen-reader, touch, and large-text review remain open. |

The starting path follows the canonical sequence order. If editors reorder paths, the first path will intentionally become the home starting point and should be reviewed with that content change.

### UI10 — Semantic color roles and contrast contract (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. Semantic roles | Do colors describe their purpose instead of exposing only raw values? | Light and dark palettes define canvas, surface, text, accent, outline, focus, and status roles. Existing screens keep their legacy color aliases for now. |
| 2. Appearance fallback | Is the palette deterministic when the operating system reports no preference? | Only the exact `dark` scheme selects dark colors; null, light, or an unknown value selects light. |
| 3. Text contrast | Do normal-sized text roles clear WCAG AA's 4.5:1 minimum against canvas, surface, and muted surface? | Yes. The tested minimum is 4.88:1 in light and 6.39:1 in dark. |
| 4. Accent text | Can text placed on the accent fill remain readable? | `accentText` is independently checked at 4.5:1 or better in both schemes. |
| 5. Non-text contrast | Do outlines and focus indicators clear the 3:1 non-text threshold on adjacent surfaces? | The palette tests require at least 3:1; tested minimum outline ratios are 3.15:1 light and 3.02:1 dark. |
| 6. Warm accent | Does the legacy warm accent meet the text target, and does the replacement improve it? | The previous `#9B7447` on paper measured 4.04:1. The semantic replacement measures 6.44:1 on light surface and 8.78:1 on dark surface. |
| 7. Surface separation | Are dividers and stronger outlines separate roles? | Yes. The palette exposes both, so future screens can choose the lighter divider or stronger control/focus boundary intentionally. |
| 8. SDK alignment | Is the system UI package compatible with the app's Expo SDK? | `expo-system-ui` is pinned through the Expo SDK-matched `~58.0.7` range; `npx expo install --check` passes. |
| 9. Safe rollout | Could adding dark tokens silently change only some screens? | App configuration still forces light until UI12 migrates all screens and navigation together. A configuration contract test protects that interim behavior. |
| 10. Evidence boundary | Has an integrated dark screen or device appearance change been verified? | No. This cycle establishes tested tokens only. UI12 owns the all-screen integration; no native appearance or device verification is claimed here. |

Contrast thresholds follow [WCAG 2.2 Success Criterion 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum) and [1.4.11](https://www.w3.org/TR/WCAG22/#non-text-contrast). The palette is a contract awaiting UI12 application, not a claim that dark mode is currently available.

### UI11 — Journal keyboard flow and editor grouping (December 3, 2026)

| Pass | Review question | Result |
| --- | --- | --- |
| 1. iOS keyboard space | Can the Journal scroll its fields and actions above the iOS keyboard? | The Journal opts into `automaticallyAdjustKeyboardInsets`; other shared pages keep their existing setting. |
| 2. Android layout | Does Android avoid two competing keyboard adjustments? | The app keeps Android's Expo default `resize` behavior and does not wrap the screen in a second keyboard-avoiding layout. |
| 3. Scope | Could the keyboard change alter Library, Study, or article pages? | No. A page-level opt-in is false by default; a pure configuration test covers iOS, Android, web, and ordinary pages. |
| 4. Title navigation | Does the optional title offer a useful next step? | Its Next action focuses the writing field and provides a matching accessibility hint. |
| 5. Multiline writing | Does Return insert a line break instead of submitting the note? | The body explicitly uses `submitBehavior="newline"`, preserving normal writing behavior. |
| 6. Dismissal | Can someone reveal content or actions below the keyboard naturally? | iOS uses interactive dismissal; Android dismisses on a drag. Web keeps its prior behavior. |
| 7. Form interaction | Can a tap on a category or action accidentally be swallowed by the open keyboard? | `keyboardShouldPersistTaps="handled"` remains on the shared scroll view. |
| 8. Action hierarchy | Are reflection insertion and saving grouped in one easy-to-find area? | A small action card explains that the reflection prompt is optional, then presents the prompt action and full-width save action together. |
| 9. Touch and status feedback | Are the label options and save state clear to touch and assistive technology? | Label chips are at least 44 points tall; save exposes busy/disabled state and retains existing actionable failure copy. |
| 10. Regression and proof | Did static gates pass, and was a device keyboard test performed? | 60 mobile unit tests, mobile lint/typecheck/catalog check, iOS/Android exports, root lint/typecheck, 57 account tests, Next build (2,904 pages), and site audit passed. No physical-device keyboard, screen-reader, or screenshot check is claimed. |

Keyboard behavior uses the [React Native ScrollView keyboard inset and dismissal APIs](https://reactnative.dev/docs/scrollview#automaticallyadjustkeyboardinsets) and [TextInput submit behavior](https://reactnative.dev/docs/textinput#submitbehavior). Android remains on Expo's documented default `resize` mode; confirm exact keyboard geometry on the iPhone and Android test devices before release.

Keep device checks marked outstanding until someone tests the exact candidate on real hardware. The migration schema has been checked locally and the live production schema was read without changing it.

Snapshot recorded at 12:02 UTC on December 3, 2026: `npm run mobile:typecheck`, `npm run mobile:lint`, `npm run lint`, `npm run build`, `npm run site:audit`, `npx expo install --check`, `npx expo-doctor`, and `npm audit` passed. The static audit checked 10,309 exported files, 1,468 HTML pages, 75,096 internal links, and 1,430 static API JSON files. The three localized home exports contain their Coming Soon section. English, Hindi, and Gujarati had matching message-key paths (335 paths); the six reading-path IDs matched across all three locales. At that snapshot, CSV checks found 18 unique backlog tasks and 14 release-tracker records. The preferences migration passed a local SQLite schema, JSON constraint, insert/read, and account-delete cascade check. A read-only production D1 schema check found no `reader_preferences` table, so this migration is not live and the account preference feature must not be described as available. At 11:59 UTC, Apple still showed iOS build 8 `VALID` and internal-only; the read-only EAS refresh confirmed the latest iOS build is 8 and Android build is 5, both from earlier commits than the current branch. The root override pins only Expo's build-time fingerprint tool to patched `minimatch` 11.0.8; `npm audit` reports zero vulnerabilities and local iOS fingerprint generation passes. This is outside Expo's declared 10.x range, so verify it in the next EAS build and remove the override when Expo publishes a patched supported version. Physical-device, accessibility, and tablet checks remain unverified. Production currently has the mobile section, but not the latest source body copy; this was checked on all three routes at 11:44 UTC. See [the release tracker](RELEASE_TRACKER.csv) and [dependency note](../../apps/mobile/README.md#dependency-security-note-december-3-2026).

Later source and citation pass on December 3: `npm run lint`, `npm run mobile:lint`, `npm run mobile:typecheck`, and `npm run build` passed. The build generated 2,904 static pages. `npm run site:audit` passed across 10,309 files, 1,468 HTML pages, 75,096 internal links, and 1,430 static API JSON files. A built draft topic page showed the introductory notice and omitted the unreviewed source and question sections. The English, Hindi, and Gujarati message files have matching paths; the backlog now has 19 unique tasks and the release tracker 14. `npm run content:audit` passed structural checks but found 0 of 1,401 topic articles with a complete editorial review record, 4,873 legacy source records with no fully locatable citation, 890 potentially safety-sensitive topics for human triage, and 896 topic entries with voice-editing cues. `npm run content:voice-audit` refreshed its review queue. These are editorial work items, not automatic findings that every claim is wrong. The source-linked prompts and citation display fix are not in the signed iOS build or live website. Physical-device and Jain-reader review are still open.

Reminder recovery refinement on December 3: `npm run mobile:test:unit` passed all six pure scheduling and cleanup checks; `npm run mobile:lint`, `npm run mobile:typecheck`, and root `npm run lint` passed. Expo SDK 58 Metro export bundled the iOS app (1,249 modules) and Android app (1,264 modules) with the new `.mjs` model, and the temporary export directory was removed. These checks do not simulate notification delivery, storage failures, reboot, or time-zone changes; the physical-device checklist remains open.

Account preference refinement on December 3: `npm run website:test:account` passed 14 route-level tests using synthetic readers/database stubs; `npm run lint` passed. The tests verify that two synthetic accounts keep separate choices even when one request includes another reader's ID. `npm run build` generated 2,904 static pages, and `npm run site:audit` passed across 10,309 files, 1,468 HTML pages, 75,096 internal links, and 1,430 static API JSON files. The Cloudflare preview database now contains the additive preferences table and its schema was read back. Production remains unchanged. Preview Google OAuth is not configured, neither database has a `d1_migrations` ledger, and these checks do not replace a signed-in Cloudflare runtime test.

Reflection-to-journal refinement on December 3: `npm run mobile:test:unit` passed 11 checks, including matching prompt selection, invalid route fallback, draft preservation, and duplicate prevention. `npm run mobile:lint` and `npm run mobile:typecheck` passed. Expo Metro exported the iOS bundle (1,250 modules) and Android bundle (1,265 modules) successfully. A combined `--platform all` export also tried the unsupported browser target and failed because Expo SQLite could not resolve its web-only `wa-sqlite.wasm`; native iOS and Android exports pass. Physical iOS and Android flows, screen-reader announcements, and prompt-persistence behavior still need device review. Build 8 predates this handoff; build 9 now contains it and is `VALID` in internal TestFlight.

## Ten refinement passes: build 9 to external TestFlight

This pass checks how the verified candidate reaches a device. It does not claim external review, device approval, or public release.

| Pass | Question | Verified result | Remaining proof or action |
| --- | --- | --- | --- |
| 1. Source identity | Did EAS build the committed mobile source that reviewers can inspect? | Build 9 reports mobile source commit `7230b8e86f8f8f34e0f963b3a46d25218e0125dc`; later website-copy and documentation commits do not change the mobile app bundle. | Compare the exact source/config inputs again before any new build. |
| 2. App identity | Does the artifact belong to this exact app/version? | IPA metadata verifies `com.learnaboutjainism.app`, version 1.0.0, build 9. | Confirm TestFlight displays 1.0.0 (9) on the device. |
| 3. Artifact integrity | Is the file complete and reproducible for upload checks? | IPA was downloaded outside Git, read as a valid archive, and SHA-256 checked before direct upload to Apple. | Retain the protected local artifact and manifest; do not commit the IPA. |
| 4. Credentials | Did the API private key leave the owner's computer? | The local uploader used the protected Developer-role key; only the signed IPA was transferred to Apple. | Keep the `.p8` outside the repository and rotate it if it is ever exposed. |
| 5. Apple processing | Did Apple's upload complete? | At 13:49 UTC, App Store Connect reported upload `COMPLETE` and TestFlight build `VALID`. | Refresh status immediately before any distribution change. |
| 6. Device reach | Can the owner install the build without granting developer access to relatives? | Build 9 is assigned to the existing internal Family group; that group currently contains the owner's account. | Install it on the iPhone and run the device checklist. |
| 7. External boundary | Can relatives install it yet? | Not yet. External Family and Friends has two tester records, but build 9 is not assigned or approved for external testing. The latest preflight reports no same-version review currently in progress. | The owner checks build 9 on iPhone; then the Account Holder assigns it and submits it for beta review. |
| 8. Account roles | Can the stored Developer key perform the external handoff? | No. Apple's current external-group actions require Account Holder, Admin, or App Manager. The existing key has not been broadened. | The owner performs group assignment and review submission in App Store Connect. |
| 9. Device fit | Is a large iPad purchase required? | The archive targets iOS/iPadOS 16.4 or later and supports iPhone and iPad. | Verify the 2018 iPad's installed OS is at least 16.4; use simulator/borrowed device for store-size screenshots. |
| 10. Tester privacy | Does the test note ask people to reveal private practice or journal content? | It explicitly says not to put personal journal details in feedback; reminders remain optional and generic. | After approval, send the external invite and review TestFlight feedback with the same privacy-safe process. |

## Ten refinement passes: mobile privacy pages

The mobile disclosures were split into shorter sections, translated across the three published website languages, and checked in the rendered static routes. This is a source change; production still needs the normal website release.

| Pass | Question | Result in current source | Remaining proof |
| --- | --- | --- | --- |
| 1. Local data | Could a reader mistake mobile choices for account sync? | The page says saved topics, progress, offline copies, reminders, and journal entries stay on the device. | Compare this wording with the installed build on iOS and Android. |
| 2. Journal access | Does “private” imply an app lock? | The page says entries are not uploaded and that someone who unlocks the device may read them. | Confirm the explanation matches platform backup and device-protection behavior. |
| 3. Export | Could a shared entry be mistaken for an app-only copy? | The page explains that exporting may create a copy in another app or destination. | Confirm the share-sheet flow and wording on devices. |
| 4. Reminder choice | Is notification permission requested without an opt-in? | The page says permission follows saving a schedule and notification text stays general. | Verify the signed build's permission timing and delivered notification. |
| 5. Website requests | Are retained network details disclosed without hiding provider role? | Cloudflare is named; the page describes IP/request details, sampled retention, and live troubleshooting logs. | Recheck Cloudflare's current plan, fields, and retention before each privacy-form update. |
| 6. External reading | Does opening a source link send journal or practice data? | The page says links open in the device browser and do not include personal settings or journal text. | Inspect the real link targets and runtime URL construction before changing sources. |
| 7. Deletion | Does deleting the app appear to delete provider records too? | The page separates on-device deletion from provider-held connection records and backup copies. | Test app-data deletion and revisit Cloudflare's record-removal process. |
| 8. Locale parity | Does every published language disclose the app data? | English, Hindi, and Gujarati now have the same 25 privacy keys, including mobile, links, connections, and deletion sections. | Have fluent readers review Hindi and Gujarati privacy wording before publication. |
| 9. Plain language | Does reader-facing copy expose implementation terms? | Removed “Cloudflare D1,” “HttpOnly,” and “OpenID Connect” from account privacy copy; explained stored sign-in protection in ordinary terms. | Review the final page with readers unfamiliar with web development. |
| 10. Rendered release | Are duplicate sections or broken deletion anchors present? | The Next.js build and static audit passed; each compiled locale contains one mobile section, one connections section, one reading-links section, and one deletion anchor. | Publish only through the reviewed website release, then check all three production routes. |

## Ten refinement passes: optional Study-home daily reflection

This adds an opt-in daily thought card to the Study screen so the selected reflection is easy to find without making a modal, adding notification permission, or tracking religious practice.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Explicit choice | Does the card appear before the person asks for it? | The preference defaults off and only accepts the literal boolean `true`; malformed or missing storage hides the card. | Confirm a clean install starts without the card. |
| 2. Separate controls | Does enabling a home card accidentally schedule a notification? | A separate key-value setting is saved immediately; the notification flow is not called. | Verify system permission is unchanged when only the card is enabled. |
| 3. Theme continuity | Does the home card reflect the themes selected in Reflect? | Study reads the normalized, on-device theme choices and calls the same daily prompt selector. | Change themes and confirm the next Study view reflects them. |
| 4. Daily freshness | Can a prompt remain stale after returning the next day? | Study recalculates on tab focus and when the app returns to the foreground. | Keep the app backgrounded overnight and check the next-day prompt on device. |
| 5. Read failure | If preferences cannot load, is opt-in guessed? | A clean install and initial preference-read failure leave the card hidden; the default is not inferred from notification permission or account data. | Inject local-store read failures on native builds. |
| 6. Save failure | Does a failed toggle pretend to have been saved? | The displayed value changes only after the local write succeeds; an inline status explains failure. | Inject local-store write failure and confirm the old selection remains. |
| 7. No completion pressure | Does reading become a streak or observance record? | There is no read receipt, completion state, streak, server request, or journal write. | Inspect local storage before and after viewing; confirm on-device. |
| 8. Jain care | Does the card tell everyone how to practice? | It calls the prompt “A thought for today” and says it is an invitation, not an instruction. | Ask Jain readers from more than one community to review wording and selected examples. |
| 9. Accessibility | Can a person reach the full prompt and its next step? | The card uses readable body text and a labeled link with at least a 44-point touch target; the setting switch has an accessibility label. | Check VoiceOver, TalkBack, large text, contrast, and tablet layout. |
| 10. Honest rollout | Could the existing TestFlight binary be mistaken for containing this change? | Documentation says the card is current source only; signed build 9 does not include it. | Build and check a new iOS/Android candidate before tester or store claims. |

## Ten refinement passes: journal export and recovery (Cycle 14)

This cycle changes the working source only. iOS build 9 and Android build 6 do not contain the new file-based export; no store or beta release was made.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Bounded reads | Does exporting grow memory with the entire journal? | SQLite rows are consumed through `getEachAsync()`; the export model holds at most 25 formatted entries before awaiting a file write. | Export a long journal on iPhone, iPad, and Android. |
| 2. Write ordering | Could writes be reordered or finish after the file is shared? | Every `FileHandle.writeBytes()` is awaited on the same handle before progress or the next batch. | Run a long export under device load and confirm the last entry is present. |
| 3. Failure recovery | Does a write failure damage saved entries or leave a handled partial file? | The database is read-only for export; caught failures close the handle, attempt to delete the partial file, and preserve the source entries. Unit tests verify the writer stops and propagates the failure. | Inject a native file-write failure and verify cleanup on each platform. |
| 4. Share choice | Is a file created or sent without a person choosing Export? | The file is prepared only after tapping Export; availability is checked before reading, and the OS share sheet receives a local file URI. | Confirm the share sheet and cancellation behavior on real devices. |
| 5. Copy boundaries | Can the app promise that another destination deletes its copy? | Copy explains that the app attempts to remove its temporary cache file and that a destination may retain its own copy. | Test dismissal and destination save/share behavior on iOS and Android. |
| 6. Save feedback | Could the UI claim a save failed after the database actually committed? | A committed mutation followed by a failed list refresh is reported as saved, with a separate retry message. | Simulate SQLite read and write failures on a device build. |
| 7. Load recovery | Can a failed first read strand the Journal screen? | Initial-load failure is visible and has a Try again control; current rows remain visible if a refresh fails later. | Force database-open and list-query failures on a device build. |
| 8. Concurrent actions | Could an in-flight save/export/page read overlap a destructive list action? | Save, export, paging, open, and delete controls are guarded during conflicting work; edits are locked while a save is in flight. | Rapidly tap controls during slow device I/O. |
| 9. Permission surface | Does a private-cache export need broad Android shared-storage access? | Expo config blocks `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE`; an automated source test and SDK config introspection verify the block directives. | Inspect the merged Android manifest in the resulting AAB/APK. |
| 10. Reader understanding | Does the privacy explanation cover local storage and the whole export path? | Journal screen, About, README, privacy guide, English/Hindi/Gujarati website copy, backlog, release tracker, and this quality record explain local storage, temporary copies, destinations, backups, and the old-binary boundary. | Check wording with nontechnical testers, have fluent readers review Hindi/Gujarati, and publish the privacy wording alongside the binary that contains file export. |

## Ten refinement passes: mobile catalog contract (Cycle 15)

This cycle changes how source data reaches the mobile bundle. It preserves existing topic/path content and adds no network or account behavior.

| Pass | Refinement question | Result in current source | Proof still needed |
| --- | --- | --- | --- |
| 1. Source of truth | Could the website and mobile app maintain separate hand-edited topic lists? | Website ontology and reading paths remain canonical; the mobile file is generated. | Continue committing source and generated projection together. |
| 2. Identifier shape | Can malformed topic or path identifiers enter a new app catalog? | Generator uses the shared topic/path shape validators and rejects invalid IDs. | Run the generator check after every canonical-data edit. |
| 3. Exact membership | Can a path point to a topic absent from the catalog? | Generation validates every path reference against the exact topic set and rejects duplicate IDs/references. | Keep canonical-source checks in CI and EAS. |
| 4. Data minimization | Could editor-only ontology/path fields ride into the app? | The projection explicitly selects only display names, descriptions, questions, IDs, and links; tests confirm editorial-only fields are omitted. | Review the projection if a new screen needs another field. |
| 5. Deterministic output | Will identical source create noisy generated diffs? | Generator uses stable source order, stable formatting, and no generated timestamp; check mode compares exact bytes. | Re-run generation on a clean tree to confirm no diff. |
| 6. CI drift guard | Can a stale catalog pass code review? | Quality workflow runs `mobile:catalog:check`; a test also compares the committed artifact to the canonical data. | Confirm the check remains required in repository branch protection. |
| 7. Cloud build guard | Can a direct EAS build bypass the catalog freshness check? | The mobile package's `eas-build-pre-install` hook runs the same read-only check; it was executed locally. | Confirm the next real EAS build logs this hook. |
| 8. Runtime boundary | Does Metro still import the website's root catalog or ID utility? | `catalog.ts` imports only the generated file; a regression test rejects the old relative root imports. | Recheck after new catalog consumers are added. |
| 9. Compatibility | Did visible IDs, order, titles, or reading paths change? | Generated content retains the canonical order and full 50-domain/1,401-topic/six-path set; mobile export bundles successfully. | Compare search and path flows on iPhone, iPad, and Android devices. |
| 10. Honest performance claim | Did this demonstrably reduce app latency or install size? | The architecture boundary and Metro module count improve; binary/runtime speed is not claimed because measured bundle sizes remain rounded to the same values. | Measure installed app size/startup only if a future performance decision needs it. |

## Ten refinement passes: automatic light and dark appearance (UI12)

This is a source/configuration change. Existing signed iOS build 9 and Android build 6 predate it. The native splash remains a static warm-light image until app startup.

| Pass | Review question | Result | Remaining proof |
| --- | --- | --- | --- |
| 1. Screen coverage | Does every screen and shared component resolve color from the active palette? | All app route screens and shared components use `useAppPalette()` or `useThemedStyles()`; a source scan test rejects old static color aliases. | Verify every route in a signed build. |
| 2. Theme fallback | Is the palette stable if the phone has no appearance value? | Only `dark` selects dark values; null, light, or unknown values use light. | Check behavior on target OS versions. |
| 3. Status bar | Does the status-bar style track the selected appearance? | Expo `StatusBar` uses `auto`. | Inspect status-bar icons on iPhone, iPad, and Android. |
| 4. Android system bar | Does Android's bottom navigation area use the active background/style? | SDK-matched `expo-navigation-bar` uses automatic style, and `expo-system-ui` updates app background. | Check gesture and three-button navigation on device. |
| 5. Native configuration | Does generated native configuration allow automatic system appearance? | App config says `automatic`; Expo introspection reported iOS `Automatic` and generated Android day/night resources. | Confirm native project output in an EAS build. |
| 6. Error surfaces | Are destructive/error messages legible in both schemes? | Separate `surfaceDanger` and `destructive` roles exist and their text contrast is tested. | Inspect visual severity and color appearance on device. |
| 7. Contrast | Do reading text, status text, accent labels, and outlines meet the defined targets? | Palette tests enforce 4.5:1 for text and accent labels, 3:1 for outlines. | Review real rendering, high contrast settings, and surrounding visual cues. |
| 8. Dependency graph | Are native system modules SDK-aligned and deduplicated? | `expo install --check` passes; `expo-doctor` passes 20/20 after pinning the SDK-matched Reanimated/worklets versions and deduping. | Recheck during the next EAS build. |
| 9. Regression gate | Do automated source and JS bundle checks pass? | 63/63 mobile tests, mobile lint/typecheck/catalog check pass; iOS export bundles 1,289 modules and Android export 1,305. Root lint/typecheck, website/account tests, production build, and static audit passed in the same UI12 verification run. | An export is not a signed binary and cannot establish native appearance. |
| 10. Honest rollout | Can existing testers see this change, and was it physically checked? | No. Build 9 and Android build 6 predate UI12; no device or simulator rendering was available. The app-start splash is still static light. | Create a new signed build, then check system changes, launch splash, navigation bars, accessibility, and screenshots on real devices. |

See the beginner-friendly [App colors and appearance guide](THEMING.md) and the per-cycle [UI refinement plan](UI_REFINEMENT_PROGRAM.md).

## Ten refinement passes: Saved/My study recovery (UI13)

This cycle changes the working source only; it has not been included in a signed iOS or Android build.

| Pass | Review question | Result | Remaining proof |
| --- | --- | --- | --- |
| 1. New install | Does truly empty storage still open as a valid empty reading list? | `null` and empty string remain the only empty-store representations that become a new empty state. | Confirm on a clean iOS and Android install. |
| 2. Malformed JSON | Could a broken record silently become an empty list and be overwritten later? | Invalid JSON throws a typed format error; the provider stays read-only and preserves the stored value. | Inject malformed native SQLite key-value data on device. |
| 3. Wrong shape | Could an array, primitive, or non-array saved/completed field pass as a blank list? | Unsupported top-level or list shapes are rejected before writer initialization. | Check behavior with a real app upgrade and old local state. |
| 4. Resource bounds | Could oversized data be parsed and normalized without a limit? | The 256,000-character and topic-count bounds remain; bound violations use the same safe read-only path. | Test malformed oversized records on device. |
| 5. Honest recovery copy | Does the screen imply data was deleted or ask a reader to start over? | It says changes are paused, stored data is not replaced for format errors, and a reload checks the saved value. | Ask nontechnical testers if the message is understandable. |
| 6. Failed write | Can another action proceed after a write result becomes uncertain? | A failed storage write suspends the writer and disables saved/progress actions until reload. | Simulate a native SQLite write failure. |
| 7. Queued write race | Can a second tapped action write against an uncertain snapshot after the first write fails? | A deterministic race test confirms the queued update is refused and only the first write was attempted. | Exercise rapid taps during slow device storage. |
| 8. Retry behavior | Does Reload explicitly reread the device store before permitting changes? | Retry suspends the writer, reloads and validates storage, then reenables editing only after success. | Confirm reload/recovery on iOS and Android. |
| 9. Cross-screen consistency | Does recovery work from both My study and a topic's Save/Complete controls? | Both surfaces show the same reload action and About help link; My study hides misleading empty-state prompts while an error remains. | Verify screen-reader order and navigation on device. |
| 10. No destructive shortcut | Does recovery clear, overwrite, export, or upload local reading data automatically? | No clear/reset path, new permission, account sync, or network request was added. | Inspect device storage before/after failure and reload. |

Verification: 65/65 mobile tests, mobile lint/typecheck/catalog check, iOS and Android exports (1,289 and 1,305 modules), root lint, direct root TypeScript check, 57 account tests, Next production build (2,904 pages), and static site audit passed. Exports are JavaScript bundles, not signed native apps. No simulator, device, storage-fault injection, or accessibility rendering is claimed.

## Ten refinement passes: Topic loading, offline reading, and source scanability (UI14)

This is a source change only. Signed iOS build 9 and Android build 6 do not include it.

| Pass | Review question | Result | Remaining proof |
| --- | --- | --- | --- |
| 1. First load | Does the page tell a reader when no article is available yet? | A distinct loading state appears until the validated article or an error is available. | Inspect spinner timing on a slower phone. |
| 2. Saved copy | Does a cached article remain readable while its refresh runs? | The saved article appears immediately with a “Checking for an update” status. | Confirm cached reads and refresh on both platforms. |
| 3. Failed refresh | Does cached content disappear or claim it will update only after internet returns? | The current article stays visible, explains that refresh failed, and offers a retry action. | Test airplane mode and restore connectivity. |
| 4. Cache-write failure | Can a local SQLite/key-value write failure hide a valid network response? | No. Fetch now returns the validated article with a separate `savedOffline` result; the screen explains when its offline copy may be stale or missing. | Inject a native cache-write failure and verify the notice. |
| 5. Route changes | Can a delayed previous request show the old topic after the route ID changes? | The article/status is bound to the topic ID; cleanup aborts requests and ignores late results. | Navigate quickly between topics on device. |
| 6. Retry | Does retry clear readable content or race the previous fetch? | Retry preserves the article already on screen, uses the same abort/active guard, and sets a per-topic refreshing state. | Tap retry repeatedly during a slow request. |
| 7. Source hierarchy | Can someone tell which review field a piece of metadata represents? | Reviewer, review background/date, author, transliteration, translation, notes, source type, tradition, edition, translator, and reference now carry labels; empty values do not leave blank rows. | Have Jain readers and nontechnical testers review the source presentation. |
| 8. Touch and wrapping | Are linked source titles easier to activate and long metadata allowed to wrap? | Linked source titles have a 44-point minimum height; source/body text has no line-count truncation. | Check larger text and narrow/wide layouts on devices. |
| 9. Catalog performance | Should the 80-row search cap be replaced with virtualization? | Existing code still scans the 1,401-item catalog and renders at most 80 results. No device benchmark was available, so no unmeasured virtualization was added. | Measure typing and expansion on a lower-end Android phone before changing the architecture. |
| 10. Release proof | Was native appearance, large text, source links, and offline behavior checked on a device? | No. Mobile unit tests, lint/typecheck/catalog checks, and native JS exports passed; the exports are not signed binaries. | Build a new candidate and complete iPhone, iPad, Android, larger-text, screen-reader, offline, and screenshot checks. |

Verification: 68/68 mobile unit tests; mobile lint/typecheck/catalog check; iOS export (1,290 modules), Android export (1,306); root lint and `npx tsc --noEmit`; account tests 57/57; Next production build (2,904 pages); static-site audit across 10,309 files, 1,468 HTML pages, 76,497 internal links, and 1,430 API JSON files. `git diff --check` passed. Native device checks remain open.

React Native documents that `Text.allowFontScaling` defaults to true and that `lineHeight` controls baseline spacing ([Text](https://reactnative.dev/docs/text), [Text Style Props](https://reactnative.dev/docs/text-style-props)). The app retains natural wrapping; the effect of its explicit line-height values at the largest system text sizes still requires device testing.

## Ten refinement passes: reminder recovery and accessibility (UI15)

This is a source-only update. iOS build 9 and Android build 6 do not contain it.

| Pass | Review question | Result | Remaining proof |
| --- | --- | --- | --- |
| 1. First use | Does a missing store still behave like a new install? | Yes. Only a missing value produces the empty, reminders-off settings model. | Confirm on a fresh iPhone, iPad, and Android install. |
| 2. Corrupted read | Could invalid JSON silently turn into an empty setting and trigger cleanup? | No. Invalid JSON and unsupported shapes throw before reconciliation, notification enumeration, or writes. | Inject a malformed native key-value record and inspect scheduled IDs. |
| 3. Inconsistent record | Could an enabled but incomplete record become an off schedule? | No. Parsing rejects it and keeps the current choices read-only. | Check legacy/upgraded records from a real installed build. |
| 4. Recovery | Does the person get a safe next action while the app avoids implying it knows a saved choice? | Reflect hides the theme-dependent prompt while settings are unknown, explains that the existing schedule was not changed, and offers labeled Reload and About-help actions. | Confirm screen-reader order and recovery on device. |
| 5. Edit boundary | Could default choices be changed or saved while settings are unreadable? | Reminder switches, day/theme/time controls, practice label, and save stay disabled until a successful read. | Verify focus order and disabled-state announcement with VoiceOver/TalkBack. |
| 6. Permission failure | Is a failed permission check or Settings handoff presented without changing the schedule? | The screen states that the schedule has not changed; a rejected Settings link becomes inline recovery text. | Exercise denied/restricted permissions on both systems. |
| 7. Concurrent save | Can rapid taps start overlapping permission and scheduling flows? | A synchronous in-flight guard starts before the OS prompt and clears in `finally`. | Rapid-tap during the actual permission prompt. |
| 8. Motion preference | Can the Library animate before it knows Reduce Motion is enabled? | Animation is suppressed during initial lookup and stays suppressed if the lookup fails; system change events remain observed. | Toggle Reduce Motion while browsing on both platforms. |
| 9. Touch and semantics | Are key controls reachable and states exposed? | Reminder time buttons, reflection source, and reload have at least 44-point minimum heights; busy/disabled, checkbox, and Library expanded states remain exposed. | Inspect actual bounds, color, and assistive-technology speech on device. |
| 10. Honest rollout | Did source checks prove native notification/accessibility behavior? | No. Tests, type/lint, and JavaScript bundle exports are source checks only; no signed candidate or device behavior is claimed. | Build and install a new candidate, then complete the UI16 device plan. |

Verification: 72/72 mobile unit tests; mobile lint/typecheck/catalog check; Expo dependency check and Expo Doctor 20/20; iOS and Android JavaScript exports (1,290 and 1,306 modules); root lint and `npx tsc --noEmit`; account tests 57/57; Next production build (2,904 pages); static-site audit (10,309 files, 1,468 HTML pages, 1,401 catalog pages, 76,497 internal links, 1,430 API JSON files); and `git diff --check` all passed. Exports are not signed native apps. No device, notification delivery, storage-fault, screen-reader, large-text, Reduce Motion, or screenshot result is claimed. Expo SDK 58 documents that Android scheduled notifications can be approximate without exact-alarm access; this feature intentionally does not request that permission because it is an optional reflection reminder, not an alarm clock ([Expo Notifications SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#getexactalarmpermissionsasync)). React Native documents the Reduce Motion event and expanded accessibility state ([AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo), [Accessibility](https://reactnative.dev/docs/accessibility)).
