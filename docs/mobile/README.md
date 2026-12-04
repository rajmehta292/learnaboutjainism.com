# Mobile project center

This folder is the plain-language home for the iPhone and Android app plan. Start here if you are new to app development.

## Current status

- The website and the Expo mobile app are separate releases in one repository.
- iOS build 9 (version 1.0.0) has been processed and marked `VALID` by Apple. It is assigned to the existing internal Family group and was built from app source commit `7230b8e86f8f8f34e0f963b3a46d25218e0125dc`. Later commits add an optional daily reflection card and the streamed journal file export to the mobile source; build 9 contains neither. It can still be installed from TestFlight on the owner's iPhone, but it cannot verify these newer changes. The 2018 iPad meets the app's OS target if it runs iPadOS 16.4 or later, but uses a different Apple Account, so it can install through the external invite after approval. The signed IPA stays in the protected local Builds folder, outside this repository.
- Build 9 is not assigned to the external Family and Friends group. The latest read-only preflight reports no same-version beta review still in progress, so the earlier queue blocker has cleared. After the owner checks build 9 on iPhone, the Account Holder must assign it and submit it for beta review; the existing Developer-role API key cannot do this. Follow [the owner steps](TESTFLIGHT_OWNER_STEPS.md).
- All five TestFlight screenshot reports found so far are recorded in [the feedback log](FEEDBACK_LOG.md). Build 9 contains the feedback refinements, optional local reminders, private on-device journal, reflection-to-journal handoff, and subject-close control. The current mobile source also supports an optional Study-screen daily reflection card and bounded file-based journal export. Real-device and accessibility checks are still needed.
- The current mobile source now follows the phone's light/dark appearance across app screens and system bars. This is not in iOS build 9 or Android build 6; a new native build and device review are required. The app-start splash remains a static warm-light image. See [App colors and appearance](THEMING.md).
- The current mobile source now keeps unreadable or uncertain on-device reading state read-only until a reload succeeds, so an empty fallback cannot overwrite saved topics or progress. This safety fix is source-only and has not been checked in a new signed build.
- Topic screens now show whether they are loading, refreshing a saved copy, using the last available copy after a failed refresh, or unable to update the offline copy. Reviewed-source details have explicit labels and linked sources have larger touch targets. These are source-only changes; builds 9 and 6 do not contain them.
- The current mobile source protects saved reminders when local settings cannot be read, provides reload recovery, prevents overlapping saves, and respects Reduce Motion while the system setting is checked. These changes also postdate iOS build 9 and Android build 6. See the [15-cycle UI refinement plan](UI_REFINEMENT_PROGRAM.md) and [reminder recovery and device checks](REFLECTION_REMINDERS.md).
- The App Store version is still a draft. Required store screenshots and some final declarations are outstanding.
- Android production build 6 (versionCode 6) finished in EAS from an earlier mobile source commit. It has not been uploaded to Google Play. The downloaded AAB structure is verified, but build 6 does not contain the current reflection-card or file-export changes; a new build is needed to test those changes on a real Android phone.
- The mobile source now consumes a generated local catalog of 50 domains, 1,401 topics, and six reading paths. Website data remains canonical; CI and EAS check the generated copy for drift. The catalog's visible content is unchanged, but the signed builds predate this build-time boundary. See [Mobile catalog generation](CATALOG_GENERATION.md).
- The live website has a translated “Mobile app coming soon” section in English, Hindi, and Gujarati. The current branch has newer body and journal wording than production; compare the live pages after integrating this source. It describes plans without promising that journaling or account sync are available.
- Build 9 includes optional local reflection reminders and an on-device journal. Reminder choices, the Study-screen display choice, and journal entries stay on the device and do not sync to the website; reminders do not reveal themes or writing. The Study-screen card and streamed file-export changes are current source only and are not in build 9. Permissions, storage, privacy, and device checks are documented in [Daily reflection and reminder feature](REFLECTION_REMINDERS.md) and [Journal storage and privacy](JOURNAL_PRIVACY.md).
- Assessment: this iOS app is **not ready for public App Store submission yet**. Build 9 still needs device checks; external testing, required screenshots, editorial review, and final store declarations remain. See the live-state snapshot and audit below.

## Read in this order

1. [Apple release audit](APPLE_RELEASE_AUDIT.md): what is required, what is done, and what remains.
2. [TestFlight owner steps](TESTFLIGHT_OWNER_STEPS.md): how to select the processed, device-checked candidate for external review.
3. [TestFlight feedback log](FEEDBACK_LOG.md): all five screenshot reports and the changes made.
4. [Product plan](PRODUCT_PLAN.md): a safe order for practices, reminders, journaling, and personalization.
5. [Product backlog](PRODUCT_BACKLOG.csv): current tasks, status, evidence, and release/privacy guardrails.
6. [Information refresh guide](INFORMATION_REFRESH.md): how to keep this plan current without putting secrets or tester details in Git.
7. [Ten-pass quality review](QUALITY_REVIEW.md): refinement findings and the evidence still needed.
8. [Daily reflection and reminder feature](REFLECTION_REMINDERS.md): exact behavior, permissions, local data, and test plan.
9. [Journal storage and privacy](JOURNAL_PRIVACY.md): what stays on the phone, backup and share-sheet limits, and the device review list.
10. [Mobile catalog generation](CATALOG_GENERATION.md): how website topics become a checked mobile catalog and what to do after changing them.
11. [App colors and appearance](THEMING.md): how the current source follows light/dark settings, contrast checks, and what still needs device review.
12. [Website reading-path choices](ACCOUNT_PREFERENCES.md): what account personalization saves, how it is protected, and the safe database/deployment order.
13. [Store release checklist](../MOBILE_STORE_RELEASE.md): account, signing, TestFlight, and store steps in more detail.
14. [Mobile UI refinement program](UI_REFINEMENT_PROGRAM.md): the completed fifteen source cycles, updated device-evidence roadmap, and release boundary.

## Generated status snapshot

Run `npm run mobile:status` from the repository root to refresh `LOCAL_STATUS.md`. It summarizes app identity, permissions explicitly added or blocked in config, source-only features, and Git state. Add `-- --apple` for read-only App Store Connect build/TestFlight status, `-- --eas` for latest iOS and Android EAS build status, or `-- --website` to fetch public English, Hindi, and Gujarati home/privacy pages and compare them with this branch. For a combined check, run `npm run mobile:status -- --apple --eas --website`. The website check uses public GET requests only; it does not access Cloudflare credentials or data. Provider checks do not create or submit builds and do not print secrets.
## Where the code is

- `apps/mobile/src/app` contains phone screens.
- `apps/mobile/src/lib` contains storage, networking, and shared app logic.
- `apps/mobile/scripts/generate-catalog.mjs` turns the canonical website topic and path files into the app's checked catalog copy.
- `apps/mobile/app.json` contains app identity and platform capabilities.
- `src/app/[locale]` contains localized website screens.
- `messages` contains English, Hindi, and Gujarati website copy.

From the repository root, `npm run mobile:start` starts the app preview. `npm run mobile:typecheck`, `npm run mobile:lint`, and `npm run lint` check the code. Run `npm run mobile:status -- --apple --eas --website` for a combined read-only release snapshot and `npm run mobile:beta:check` for the external beta readiness check. These checks do not replace testing on actual iPhones and Android phones.

## Security rule

Do not commit passwords, `.p8` keys, signing certificates, provisioning profiles, keystores, service-account files, private tester contact details, or journal entries. Keep credentials in their account's protected credential store. The article API is public and does not need an app secret.
