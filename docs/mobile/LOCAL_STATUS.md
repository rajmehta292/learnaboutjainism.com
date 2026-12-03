# Local mobile project status

Generated locally: 2026-12-03T14:50:55.226Z

This snapshot reads project files and Git by default. Optional --apple reads iOS build and TestFlight status from App Store Connect with the existing local Developer-role key. Optional --eas reads the latest iOS and Android builds through the signed-in EAS CLI. Both are read-only. The Expo check discards temporary signed artifact/log links and stores only status, version, build, SDK, timestamp, and source commit. It does not read signing files or change provider data.

## App identity

- App: Learn About Jainism
- Version: 1.0.0
- iOS bundle ID: com.learnaboutjainism.app
- Android package: com.learnaboutjainism.app
- Expo project ID: 6cac843e-1ddb-410c-a75f-6338894613f1
- EAS production profile: present

## Permissions and data features

- Android permissions declared by the app: android.permission.INTERNET
- expo-notifications config plugin: present
- Expo remote-notification entitlement: disabled
- Local reminder implementation in source: present; verify the exact build includes it
- Journal implementation in source: present; verify the exact build and privacy disclosures before distribution
- Website account reading-path preferences: API source present; D1 migration file present. Live migration/deployment state is not queried and must be checked in Cloudflare before saying this feature is available.
- Android notification library permissions: Expo may add runtime notification and reboot-rescheduling entries to the generated manifest; inspect the merged manifest for the actual binary. The JSON list above is not the whole native permission set.
- iOS usage-description prompts declared by the app: none
- Local SQLite package: installed
- Notifications package: installed
- Recheck the actual native build and store privacy forms after any dependency or permission change.

## Live Apple read-only check

- Apple reports iOS 1.0.0 build 9 upload state COMPLETE and TestFlight build state VALID at 2026-12-03T14:50:55.226Z. Assigned groups: Family. External Family and Friends: not assigned. This build's beta review: not submitted. Same-version reviews still in progress: 4 (WAITING_FOR_REVIEW)
- This check reads build/group assignment and beta-review state. Only an Account Holder, Admin, or App Manager can assign the external group; use docs/mobile/TESTFLIGHT_OWNER_STEPS.md for the owner workflow.

## Live Expo/EAS read-only check

- Latest ios build: 1.0.0 (9), FINISHED, Expo SDK 58.0.0, updated 2026-12-03T13:37:08.697Z; mobile source, assets, dependencies, and build configuration match the build commit; later repository changes are outside the app binary [7230b8e86f8f]. Latest android build: 1.0.0 (6), IN_PROGRESS, Expo SDK 58.0.0, updated 2026-12-03T14:50:32.985Z; mobile source, assets, dependencies, and build configuration match the build commit; later repository changes are outside the app binary [d8766b6679ce].
- This check never creates, uploads, or submits a build. EAS signing-credential expiry and Android Play publication state are not included.

## Source-control snapshot

- Branch: codex/mobile-product-phase
- Changed or untracked paths: 12
- Last date present in the release tracker: 2026-12-03
- Credential-like files tracked in Git: 0

## Checks this snapshot does not refresh

- Apple: TestFlight group/review, screenshots, privacy answers, age rating, content rights, and regional declarations.
- Expo: signing-credential expiry and build details beyond latest platform status.
- Google Play: testing track, tester-count period, listing, Data safety, and policy tasks.
- Website hosting: this command does not query Cloudflare; use the latest dated check in the release tracker.
- Feedback: TestFlight reports and the website issue inbox.

Use the dated release tracker and follow the refresh guide. A row is historical evidence until that service is checked again.
