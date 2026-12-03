# Local mobile project status

Generated locally: 2026-12-03T11:48:10.805Z

This snapshot reads project files and Git only by default. With the optional --apple flag, it reads the latest iOS build-upload state from App Store Connect using the existing local Developer-role API key. It never prints the key or changes Apple data. It does not contact Google Play, Expo, Cloudflare, or GitHub.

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

- Apple reports iOS 1.0.0 build 8 upload state COMPLETE and TestFlight build state VALID at 2026-12-03T11:48:10.805Z. Assigned groups: Family. External Family and Friends: not assigned. This build's beta review: not submitted. Same-version reviews still in progress: 4 (WAITING_FOR_REVIEW)
- This check reads build/group assignment and beta-review state. Only an Account Holder, Admin, or App Manager can assign the external group; use docs/mobile/TESTFLIGHT_OWNER_STEPS.md for the owner workflow.

## Source-control snapshot

- Branch: codex/mobile-product-phase
- Changed or untracked paths: 38
- Last date present in the release tracker: 2026-12-03
- Credential-like files tracked in Git: 0

## Checks this snapshot does not refresh

- Apple: TestFlight group/review, screenshots, privacy answers, age rating, content rights, and regional declarations.
- Expo: build results and signing credential expiry.
- Google Play: testing track, tester-count period, listing, Data safety, and policy tasks.
- Website hosting: this command does not query Cloudflare; use the latest dated check in the release tracker.
- Feedback: TestFlight reports and the website issue inbox.

Use the dated release tracker and follow the refresh guide. A row is historical evidence until that service is checked again.
