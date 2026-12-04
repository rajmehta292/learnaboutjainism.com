# Local mobile project status

Generated locally: 2026-12-04T02:49:30.061Z

This snapshot reads project files and Git by default. Optional --apple reads iOS build and TestFlight status from App Store Connect with the existing local Developer-role key. Optional --eas reads the latest iOS and Android builds through the signed-in EAS CLI. Optional --website fetches the public localized home and privacy pages and compares visible copy with this branch. These checks use GET requests only; website checks do not access Cloudflare credentials, deployment settings, or databases. The Expo check discards temporary signed artifact/log links and stores only status, version, build, SDK, timestamp, and source commit.

## App identity

- App: Learn About Jainism
- Version: 1.0.0
- iOS bundle ID: com.learnaboutjainism.app
- Android package: com.learnaboutjainism.app
- Expo project ID: 6cac843e-1ddb-410c-a75f-6338894613f1
- EAS production profile: present

## Permissions and data features

- Android permissions explicitly added in app config: android.permission.INTERNET
- Android package permissions blocked by app config: android.permission.READ_EXTERNAL_STORAGE, android.permission.WRITE_EXTERNAL_STORAGE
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

- Apple reports iOS 1.0.0 build 9 upload state COMPLETE and TestFlight build state VALID at 2026-12-04T02:49:30.061Z. Assigned groups: Family. External Family and Friends: not assigned. This build's beta review: not submitted. Same-version reviews still in progress: none reported
- This check reads build/group assignment and beta-review state. Only an Account Holder, Admin, or App Manager can assign the external group; use docs/mobile/TESTFLIGHT_OWNER_STEPS.md for the owner workflow.

## Live Expo/EAS read-only check

- Latest ios build: 1.0.0 (9), FINISHED, Expo SDK 58.0.0, updated 2026-12-03T18:51:02.915Z; mobile source, assets, dependencies, or build configuration differ from the build commit [7230b8e86f8f]. Latest android build: 1.0.0 (6), FINISHED, Expo SDK 58.0.0, updated 2026-12-03T21:10:02.932Z; mobile source, assets, dependencies, or build configuration differ from the build commit [d8766b6679ce].
- This check never creates, uploads, or submits a build. EAS signing-credential expiry and Android Play publication state are not included.

## Live public website read-only check

- en home HTTP 200; current Coming Soon title present, privacy HTTP 200; current mobile privacy copy does not match source; reading-link anchor count 0; deletion anchor count 1. hi home HTTP 200; current Coming Soon title present, privacy HTTP 200; current mobile privacy copy does not match source; reading-link anchor count 0; deletion anchor count 0. gu home HTTP 200; current Coming Soon title present, privacy HTTP 200; current mobile privacy copy does not match source; reading-link anchor count 0; deletion anchor count 0.
- This check requests only the public website's home and privacy pages. It does not query the Cloudflare deployment API, read environment settings, access D1, or modify the website.

## Source-control snapshot

- Branch: codex/mobile-product-phase
- Changed or untracked paths: 0
- Last date present in the release tracker: 2026-12-03
- Credential-like files tracked in Git: 0

## Checks this snapshot does not refresh

- Apple: TestFlight group/review, screenshots, privacy answers, age rating, content rights, and regional declarations.
- Expo: signing-credential expiry and build details beyond latest platform status.
- Google Play: testing track, tester-count period, listing, Data safety, and policy tasks.
- Cloudflare: project deployment metadata, D1 migration state, and environment settings. --website checks public pages only; use the latest Cloudflare connector check in the release tracker for deployment metadata.
- Feedback: TestFlight reports and the website issue inbox.

Use the dated release tracker and follow the refresh guide. A row is historical evidence until that service is checked again.
