# Mobile project center

This folder is the plain-language home for the iPhone and Android app plan. Start here if you are new to app development.

## Current status

- The website and the Expo mobile app are separate releases in one repository.
- iOS build 8 (version 1.0.0) has been processed and marked `VALID` by Apple. It is assigned to the internal Family group. Its EAS build log confirms the iOS 27.1 SDK.
- Build 8 is not yet assigned to external group Family and Friends. Build 4 remains in the external review flow, so wait for that review to finish. An Account Holder, Admin, or App Manager must assign the newer build and submit beta review; the existing Developer-role API key cannot do this. Follow [the owner steps](TESTFLIGHT_OWNER_STEPS.md).
- All five TestFlight screenshot reports found so far are recorded in [the feedback log](FEEDBACK_LOG.md). Build 8 includes fixes for inline subject expansion, tab icons and safe area, open home/list styling, and aligned topic arrows. Real-device and accessibility checks are still needed.
- The App Store version is still a draft. Required store screenshots and some final declarations are outstanding.
- The live website has a translated “Mobile app coming soon” section in English, Hindi, and Gujarati. The current branch has newer body and journal wording than production; compare the live pages after integrating this source. It describes plans without promising that journaling or account sync are available.
- The optional local reflection reminder screen is included in build 8. It uses on-device schedules and does not send push notifications; its permission, storage, privacy, scheduler, and device checks are documented in [Daily reflection and reminder feature](REFLECTION_REMINDERS.md).
- Assessment: this iOS app is **not ready for public App Store submission yet**. Build 8 still needs device checks; external testing, required screenshots, and final store declarations remain. See the live-state snapshot and audit below.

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
10. [Website reading-path choices](ACCOUNT_PREFERENCES.md): what account personalization saves, how it is protected, and the safe database/deployment order.
11. [Store release checklist](../MOBILE_STORE_RELEASE.md): account, signing, TestFlight, and store steps in more detail.

## Generated status snapshot

Run `npm run mobile:status` from the repository root to refresh `LOCAL_STATUS.md`. It summarizes app identity, declared permissions, source-only features, and Git state. Add `-- --apple` for read-only App Store Connect build/TestFlight status, or `-- --eas` for latest iOS and Android EAS build status; combine them as `npm run mobile:status -- --apple --eas`. The EAS check stores no signed download/log links, and neither check creates or submits a build. The report does not print the Apple key or change provider data.
## Where the code is

- `apps/mobile/src/app` contains phone screens.
- `apps/mobile/src/lib` contains storage, networking, and shared app logic.
- `apps/mobile/app.json` contains app identity and platform capabilities.
- `src/app/[locale]` contains localized website screens.
- `messages` contains English, Hindi, and Gujarati website copy.

From the repository root, `npm run mobile:start` starts the app preview. `npm run mobile:typecheck`, `npm run mobile:lint`, and `npm run lint` check the code. Run `npm run mobile:status -- --apple --eas` for a combined read-only release snapshot and `npm run mobile:beta:check` for the external beta readiness check. These checks do not replace testing on actual iPhones and Android phones.

## Security rule

Do not commit passwords, `.p8` keys, signing certificates, provisioning profiles, keystores, service-account files, private tester contact details, or journal entries. Keep credentials in their account's protected credential store. The article API is public and does not need an app secret.
