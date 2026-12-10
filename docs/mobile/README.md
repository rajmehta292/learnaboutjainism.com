# Mobile project center

This folder is the plain-language home for the iPhone and Android app plan. Start here if you are new to app development.

## Current status

- The website and the Expo mobile app are separate releases in one repository.
- **Latest iOS candidate:** version 1.0.0, build 14, EAS build 165f5c3d-313e-4273-8182-7de50eb533d8 from source commit e9f824c63309. Its signed IPA is outside Git at %LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-14.ipa (17,517,589 bytes; SHA-256 8777a71eef68434fbac02ff5ed4ba1c66a547f232e44989106facef3ea3ae24c). It includes the Study-home redesign and redesigned Journal. Apple reported upload COMPLETE, TestFlight VALID, and assignment to internal Family at 09:56 UTC December 9. Family and Friends has no build 14; owner device and migration checks remain.
- **Previous valid iOS build:** version 1.0.0, build 13, EAS build bfc65915-3cdd-453b-83c7-699e1e7a082f. It remains available to the internal group; the Study screenshot report on that build prompted the current fix. See the [feedback log](FEEDBACK_LOG.md).
- **Earlier valid iOS build:** version 1.0.0, build 12, EAS build c5f4f676-69be-4848-9ca7-d3a7e2aa0712, signed from source commit 643622c080034667aa027ffa0a890320af53bee6. It has the earlier single-screen journal. Use the current [device checklist](UI16_DEVICE_CHECKLIST.md) for build 14.
- The existing external **Family and Friends** group is separate from internal Family. After the owner checks build 14 on the iPhone, an Account Holder, Admin, or App Manager can add build 14 to the external group and submit it for TestFlight beta review. The Developer-role API key can upload and read status but cannot assign external groups or invite testers. Follow [the owner steps](TESTFLIGHT_OWNER_STEPS.md).
- Apple's December 9 feedback pull returned 13 screenshot reports across builds 4, 5, 9, 10, and 13, with no crash reports; build 14 has not yet received feedback. All six build 10 themes are fixed in build 11 and carried forward in build 12. No visual behavior is called device-verified until the owner checks the exact binary. See [the feedback log](FEEDBACK_LOG.md).
- Build 11 follows the phone's light/dark appearance across app screens and system bars. Android build 6 predates this change. The app-start splash remains a static warm-light image. See [App colors and appearance](THEMING.md).
- Build 11 keeps unreadable or uncertain on-device reading state read-only until a reload succeeds, so an empty fallback cannot overwrite saved topics or progress.
- Topic screens in build 11 introduced explicit loading, refresh, saved-copy, and failure states. Build 12 adds the explicit “may be out of date” label for an offline copy and the concurrent static/published-source refresh. Android build 6 does not contain these later changes.
- Build 11 protects saved reminders when local settings cannot be read, provides reload recovery, prevents overlapping saves, and respects Reduce Motion while the system setting is checked. See the [15-cycle UI refinement plan](UI_REFINEMENT_PROGRAM.md) and [reminder recovery and device checks](REFLECTION_REMINDERS.md).
- The App Store version is still a draft. Required store screenshots and some final declarations are outstanding.
- Android production build 6 (versionCode 6) finished in EAS from an earlier mobile source commit. It has not been uploaded to Google Play. The downloaded AAB structure is verified, but build 6 does not contain the current reflection-card or file-export changes; a new build is needed to test those changes on a real Android phone.
- The mobile app consumes a generated local catalog of 50 domains, 1,401 topics, and six reading paths. Website data remains canonical; CI and EAS check the generated copy for drift. The catalog's visible content is unchanged. iOS build 11 first included this boundary; build 12 carries it forward. Android build 6 predates it. See [Mobile catalog generation](CATALOG_GENERATION.md).
- **Journal source update (December 7):** owner-observed usability issues led to a direct Journal tab, year/month archive, search and label filters, read-first entry detail, a separate editor, clearer save feedback, and a structured reflection attachment. SQLite schema version 2 preserves existing rows and captures a local creation date for stable month browsing. EAS iOS build 14 contains the redesign and is VALID in internal Family. Device migration, accessibility, backup, and physical-device review remain. Android needs a new build.
- The live website has a translated “Mobile app coming soon” section in English, Hindi, and Gujarati. The current branch has newer body and journal wording than production; compare the live pages after integrating this source. It describes plans without promising that journaling or account sync are available.
- Build 11 includes optional local reflection reminders and an on-device journal. Reminder choices, the Study-screen display choice, and journal entries stay on the device and do not sync to the website; reminders do not reveal themes or writing. Permissions, storage, privacy, and device checks are documented in [Daily reflection and reminder feature](REFLECTION_REMINDERS.md) and [Journal storage and privacy](JOURNAL_PRIVACY.md).
- Build 12 contains the completed 15-cycle Program 3 source, including source-map checks, the earlier journal screen, concurrent article refresh, and clear offline-copy age wording. Build 14 is now the current iOS candidate, VALID in internal Family, and contains the redesigned Journal and Study-home feedback fix. Assessment: this iOS app is **not ready for public App Store submission yet**. The owner must verify the Study-home change, populated-database migration, and native behavior; external beta review/testing, required screenshots, editorial review, and final store declarations remain.

## Read in this order

For build-service limits, manual-only triggers, and credential boundaries, read the [build quota guide](../BUILD_QUOTA_SAFETY.md) before requesting a new build.

1. [Apple release audit](APPLE_RELEASE_AUDIT.md): what is required, what is done, and what remains.
2. [TestFlight owner steps](TESTFLIGHT_OWNER_STEPS.md): how to select the processed, device-checked candidate for external review.
3. [TestFlight feedback log](FEEDBACK_LOG.md): all 12 screenshot reports and the changes made.
4. [Product plan](PRODUCT_PLAN.md): a safe order for practices, reminders, journaling, and personalization.
5. [Product backlog](PRODUCT_BACKLOG.csv): current tasks, status, evidence, and release/privacy guardrails.
6. [Information refresh guide](INFORMATION_REFRESH.md): how to keep this plan current without putting secrets or tester details in Git.
7. [Ten-pass quality review](QUALITY_REVIEW.md): refinement findings and the evidence still needed.
8. [Daily reflection and reminder feature](REFLECTION_REMINDERS.md): exact behavior, permissions, local data, and test plan.
9. [Journal storage and privacy](JOURNAL_PRIVACY.md): what stays on the phone, backup and share-sheet limits, and the device review list.
10. [Privacy and permission audit](PRIVACY_PERMISSION_AUDIT.md): what is local, what the content host receives, which permissions the source declares, and what still needs final-build review.
11. [Practice reminder and future planner scope](PRACTICE_PLANNER_SCOPE.md): current behavior, future design options, portability trade-offs, and the Jain-reader decision gates.
12. [Mobile catalog generation](CATALOG_GENERATION.md): how website topics become a checked mobile catalog and what to do after changing them.
13. [App colors and appearance](THEMING.md): how the current source follows light/dark settings, contrast checks, and what still needs device review.
14. [Website reading-path choices](ACCOUNT_PREFERENCES.md): what account personalization saves, how it is protected, and the safe database/deployment order.
15. [Store release checklist](../MOBILE_STORE_RELEASE.md): account, signing, TestFlight, and store steps in more detail.
16. [Mobile UI refinement program](UI_REFINEMENT_PROGRAM.md): completed fifteen source cycles, current product cycles, and release boundaries.
17. [UI16 device checklist](UI16_DEVICE_CHECKLIST.md): what the owner can check on iPhone, what requires external iPad access, and the Android device blocker.
18. [Reader states](READER_STATES.md): loading, empty, offline, and recovery messages in plain language.
19. [Mobile performance notes](PERFORMANCE.md): how the Library search comparison was measured and what it does not prove.
20. [Accessibility checks](ACCESSIBILITY_AUDIT.md): accessible names, headings, touch targets, text scaling, and the iPhone/iPad/Android device checklist.

## Generated status snapshot

Run `npm run mobile:status` from the repository root to refresh `LOCAL_STATUS.md`. It summarizes app identity, permissions explicitly added or blocked in config, source-only features, and Git state. Add `-- --apple` for read-only App Store Connect build/TestFlight status, `-- --eas` for latest iOS and Android EAS build status, or `-- --website` to fetch public English, Hindi, and Gujarati home/privacy pages and compare them with this branch. For a combined check, run `npm run mobile:status -- --apple --eas --website`. Run `npm run mobile:candidate:check` to compare the latest iOS row in the release tracker with the candidate version, build, EAS ID, source commit, and tester instructions across the release pages. It reads local files only; it does not query Apple or refresh feedback. The website check uses public GET requests only; it does not access Cloudflare credentials or data. Provider checks do not create or submit builds and do not print secrets.
## Where the code is

- `apps/mobile/src/app` contains phone screens.
- `apps/mobile/src/lib` contains storage, networking, and shared app logic.
- `apps/mobile/scripts/generate-catalog.mjs` turns the canonical website topic and path files into the app's checked catalog copy.
- `apps/mobile/app.json` contains app identity and platform capabilities.
- `src/app/[locale]` contains localized website screens.
- `messages` contains English, Hindi, and Gujarati website copy.

From the repository root, `npm run mobile:start` starts the app preview. `npm run mobile:typecheck`, `npm run mobile:lint`, and `npm run lint` check the code. Run `npm run mobile:status -- --apple --eas --website` for a combined read-only release snapshot, `npm run mobile:candidate:check` to verify candidate documents, and `npm run mobile:beta:check` for the external beta readiness check. These checks do not replace testing on actual iPhones and Android phones.

## Security rule

Do not commit passwords, `.p8` keys, signing certificates, provisioning profiles, keystores, service-account files, private tester contact details, or journal entries. Keep credentials in their account's protected credential store. The article API is public and does not need an app secret.
