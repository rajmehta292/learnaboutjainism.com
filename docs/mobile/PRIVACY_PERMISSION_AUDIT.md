# Privacy and permission audit

**Checked:** 4 December 2026. This is a source and Expo-configuration review for the Learn About Jainism mobile app. It describes this repository's current source; it is not evidence that a store form, final Android merged manifest, or device behavior has been independently verified.

## In everyday terms

The journal and reminder choices are saved on the phone. Reading topics are downloaded from the website over HTTPS, so the hosting provider necessarily sees ordinary request details such as the device's network address and requested page. Exporting a journal is a separate action that creates a temporary text file and opens the phone's share menu. The app does not send journal entries or reminder themes to its servers in the inspected source.

| Information or action | Current source behavior | What to keep in mind |
| --- | --- | --- |
| Saved topics, completion, reminder choices, and the optional Study prompt | Stored on the device | They are not account-synced. Device backup may include app data. |
| Journal entries | SQLite database in app-private storage | The app does not add a journal password or its own database encryption. Anyone using the unlocked app can read them. |
| Journal export | A temporary plain-text file, then the system share menu | The user chooses the destination. That destination may retain a copy; the app tries to remove its temporary file afterward. |
| Public reading content | HTTPS requests to the website/API | The host and its infrastructure can receive IP address, requested URL, and standard request/security metadata. The website privacy page describes provider logging and retention; confirm its current production wording before store forms are filed. |
| Notifications | Optional local scheduled notifications with generic title/body | Theme choices, journal text, and the user's practice label are not included in the notification content or payload. Source code has no push-token registration call. |
| Account personalization on the website | Separate website/account service | Do not imply that website account preferences sync mobile journal or reminder data. |

## iPhone and iPad settings

- The inspected app config declares no camera, microphone, location, contacts, or photo-library usage descriptions. This is a source/config check, not a scan of a signed binary.
- App Transport Security explicitly disallows arbitrary cleartext network loads. The only HTTP exception retained is `localhost`, for local development; the app's configured content endpoint and external source links use HTTPS.
- Both encryption settings are `false`: `usesNonExemptEncryption` and `ITSAppUsesNonExemptEncryption`. The inspected app uses ordinary operating-system HTTPS and has no app-specific cryptography. Apple treats encryption in third-party SDKs as part of the review too, so check the exact dependency tree again for each release. If a future SDK adds non-exempt encryption, revisit the export-compliance answer before upload.
- The Expo notifications plugin has `enableRemoteNotifications: false`; the implemented reminders use the operating system's local scheduling API. The source does not request or register an APNs push token.
- The operating system may include app data in device backups. That is different from Learn About Jainism operating a journal-sync service. Users can review their device backup settings; deletion from the app cannot dictate provider retention of older backup copies.

## Android permissions

The app's explicit permission allowlist is `INTERNET`. The app config blocks `SYSTEM_ALERT_WINDOW` (draw over other apps) and legacy external-storage read/write permissions, since the app has no overlay feature and exports through app-private temporary storage plus the system share menu. Exact-alarm access is not explicitly requested.

Expo and native packages can add permissions while building the Android manifest. The installed `expo-notifications` 58.1.11 Android package declares `POST_NOTIFICATIONS` (the Android 13+ runtime notification permission) and `RECEIVE_BOOT_COMPLETED` (to restore scheduled notifications after reboot); the app also declares `VIBRATE` for its notification channel. Config-plugin introspection does not include every dependency manifest, so it shows the first-party additions but not necessarily the final Gradle merge. Verify these exact permissions in the merged manifest from a release AAB/APK. Do not remove a package permission without first verifying the corresponding behavior.

Android Auto Backup can include app data under platform defaults. The journal guide explains the consequence and its limits. No guarantee of cross-device journal recovery or exclusion is made by this source audit.

## Store disclosures are a separate owner task

Apple App Privacy and Google Play Data safety must describe the exact release, including third-party SDKs and the website/provider data path. Source tests cannot submit or validate those answers. Before a new build is submitted, compare the final dependency inventory, final merged Android manifest, app behavior, Cloudflare's current logging/retention configuration, and public privacy page with each store form. This code cycle does not change Apple or Google console declarations.

Do not report “no data collected” solely because journal entries stay local. Network requests to retrieve public content and website/account features have their own data paths. Re-check the current store questionnaires and provider settings against the release being submitted.

## How to repeat the source check

From the repository root, run:

```powershell
npx expo config --type introspect --json
npm run mobile:test:unit
```

The `privacy-release-contracts` tests protect source/config intent: matching iOS encryption fields, closed arbitrary HTTP access, no listed sensitive-access usage strings, blocked Android overlay/storage permissions, local-notification setup, and local journal adapter boundaries. Introspection should show `NSAllowsArbitraryLoads: false` and the blocked Android permissions with a removal marker. The installed notification library's own manifest separately declares the two notification permissions above. Inspect the output and package manifests when Expo or a native dependency changes.

For release evidence, also inspect the merged manifest inside the exact AAB/APK, install that exact signed build on devices, verify notification behavior, and reconcile both store forms. Record the build number and the actual evidence in the release tracker. Build 11 (iOS 1.0.0) remains the current internal TestFlight candidate; later source edits in this repository are not in that binary, and the owner still needs to check it on a physical iPhone before outside testing.

## Official references

- [Expo SDK 58 notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)
- [Expo app permissions guide](https://docs.expo.dev/guides/permissions/)
- [Apple App Privacy details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple encryption export compliance](https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations)
- [Apple App Transport Security](https://developer.apple.com/documentation/BundleResources/Information-Property-List/NSAppTransportSecurity)
- [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Journal storage and privacy](JOURNAL_PRIVACY.md)
- [TestFlight owner steps](TESTFLIGHT_OWNER_STEPS.md)
