# Mobile app: build and store release

This checklist is written for a project owner who is new to app publishing. It covers the steps an app developer needs to prepare; Apple and Google make the final store decisions.

## Current release status — refreshed December 7, 2026

The latest iOS candidate is build 13, VALID in the internal Family TestFlight group. Owner installation and Journal migration checks are still pending. The external Family and Friends group has no build 13 and no beta review is submitted. There has been no public App Store submission. An Apple-valid TestFlight build is available only to its assigned internal testers, not to the public.

## Before publishing

- [ ] Read [the mobile app guide](../apps/mobile/README.md).
- [x] Deploy the website's `/api/topics/{topic_id}` static route to the Cloudflare Pages production branch and verify `https://learnaboutjainism.com/api/topics/D01.T001` returns JSON. Verified on December 1, 2026: the endpoint returned topic `D01.T001` with `success: true`. Pages builds from the GitHub `main` branch for production; other branches create previews.
- [x] Confirm the permanent app identifiers in `apps/mobile/app.json`: `com.learnaboutjainism.app` for both iOS and Android. Store identifiers are difficult or impossible to change after a record is created.
- [x] Use Expo account `djmehta-team` as the owner of the Expo project.
- [x] Save the listing name, support contact, and privacy page. The public Play support email is `raj.dmehta292@gmail.com`; the privacy policy URL is <https://learnaboutjainism.com/en/privacy>.
- [x] The privacy policy and `#delete-mobile-data` section are live. The branch now has clearer, localized English, Hindi, and Gujarati explanations of device-only journal/reminder data and Cloudflare connection records; the updated copy needs the normal website release before it is public.
- [ ] Capture store screenshots from the app running on an iPhone or iOS Simulator and an Android phone or emulator.
- [ ] Confirm the store listing describes the current app accurately and does not claim features or article coverage that are not present.
- [ ] Recheck App Store and Play privacy answers against the exact release build, third-party SDKs, and Cloudflare's sampled HTTP analytics. iOS build 13 includes local reminders, an on-device journal, the redesigned archive, and Program 3 improvements; its store privacy answers must be checked before wider distribution.

## Latest iOS candidate: build 13 (VALID in internal TestFlight)

EAS build **1.0.0 (13)** finished as build bfc65915-3cdd-453b-83c7-699e1e7a082f with fingerprint 0c3b95037e0e596096cd23486386dd61bdaf915f. The signed IPA is outside Git at %LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-13.ipa (17,517,132 bytes; SHA-256 8ee423ca6f825b17e1619ad0340e8a0f0effbcb5d016f612c189e39352a3ac66). EAS used the stored iOS distribution certificate and provisioning profile. The upload script sent this exact IPA directly from the Windows computer to Apple's Build Upload API using the local Developer-role .p8. A read-only App Store Connect check on December 7 at 18:51 Pacific reports upload COMPLETE, TestFlight VALID, and assignment to internal Family. It is not assigned to external Family and Friends, has not been submitted for external beta review, and is not submitted for public App Review.

Build 13 contains the Journal redesign and schema version 2. It is already VALID and assigned to internal Family. On the owner's iPhone, update in place over the installed app with existing journal data; do not uninstall first, because that could remove the local database and would not test migration. Check migration, direct navigation, year/month archive, question separation, search, edit, delete, export, accessibility, and privacy-screen behavior. Build 12 is a previous valid internal fallback and does not contain the redesign. Do not offer build 13 externally until the owner has checked the binary.

## Previous valid iOS candidate: build 12

EAS build **1.0.0 (12)** finished from source commit `643622c080034667aa027ffa0a890320af53bee6` (EAS build ID `c5f4f676-69be-4848-9ca7-d3a7e2aa0712`). The signed IPA is stored outside Git at `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-12.ipa` (17,499,849 bytes; SHA-256 `0e161dead110b93bf3a5a7f35b80b45624866b699ea3667c699cf3a11fffe102`). Apple's latest read-only status at 10:57 UTC on December 4, 2026 showed upload **COMPLETE**, TestFlight **VALID**, and assignment to the existing internal **Family** group. It is available to that internal tester, but not to the external group. Build 11 remains a previous valid internal build. Build 12 contains all six build 10 feedback responses carried forward from build 11, plus Program 3 Cycles 13–15.

The upload used the local Developer-role App Store Connect API key on this Windows computer. The .p8 remains outside Git and was not sent to Expo. EAS separately used its stored distribution certificate and provisioning profile to sign the app. EAS Submit could not run non-interactively without Apple API-key credentials, so the authorized local upload script sent build 12. Build 12 is the previous valid internal candidate. On iPhone, use build 13 and follow the current UI16 device checklist. The external Family and Friends group still needs build 13 assigned and Apple's beta review.

### Journal redesign in build 13 — owner device checks pending

The current source and iOS build 13 include a Journal tab with year/month browsing, search, label filters, separate entry/detail/edit screens, and reflection questions stored apart from writing. An additive SQLite version 2 migration preserves the older journal table. Apple marks build 13 VALID and assigned to internal Family as of the December 7 read-only check. Update the app in place on an iPhone with an existing version 1 journal, review migration and year/month/search flows, and record results before external beta. The [journal privacy guide](mobile/JOURNAL_PRIVACY.md) contains the design, current storage limits, and physical-device checklist.

## Previous iOS candidate: build 9

EAS completed signed iOS build 9 (version `1.0.0`, bundle ID `com.learnaboutjainism.app`) on December 3, 2026 from current commit `7230b8e86f8f8f34e0f963b3a46d25218e0125dc`. The IPA was downloaded outside the repository, opened and checked, and sent directly from this computer to Apple's Build Upload API using the local Developer-role key. Apple marked the upload `COMPLETE` and TestFlight processing `VALID`; a read-only check at 13:49 UTC confirmed it is assigned to the existing internal Family group. Build 9 has not been submitted for external beta review or public App Review.

The uploaded file is `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-9.ipa` (17,368,659 bytes; SHA-256 `5451618cb602b9938ff77e78d79ebfe719e2f66667b96f33edfa1b82c74530f3`). It remains outside Git. EAS build ID: `9262ce17-094a-4d9e-bcbc-d8f78e00d9c8`. The archive's app ID, version, build number, minimum OS 16.4, and iPhone/iPad device support were verified locally.

Build 9 is historical and is superseded by builds 11 and 12. It includes the five previously reported TestFlight UI fixes, optional local reminders, the on-device journal, and the explicit reflection-to-journal handoff; it does not include all later UI refinements or the bounded journal file export. Do not choose it for the current device check or external test. The upload authorization was completed locally; no App Store API key was sent to Expo.

The journal uses standard SQLite without a custom encryption layer; device backups may include its data, and an export destination may retain a copy. See [the journal privacy guide](mobile/JOURNAL_PRIVACY.md) and [the reminder guide](mobile/REFLECTION_REMINDERS.md).

## Current Android candidate: build 6

EAS completed Android version 1.0.0, versionCode 6, package com.learnaboutjainism.app, from source commit d8766b6679ce8d89140b94c9781c09ac8f5d2cb1 at 15:10 UTC on December 3, 2026. The AAB is stored outside Git at %LOCALAPPDATA%\LearnAboutJainism\Builds\Android\learn-about-jainism-1.0.0-build-6.aab (67,610,838 bytes; SHA-256 153a9493df181b8fcad032b36ff8cde8ea138b7f36498b1bc580e6b4cc92da21). A local manifest records the build ID and file identity. The archive opened successfully; all 1,405 entries were read, including the binary Android manifest and bundle configuration. This confirms the downloaded archive structure, not app behavior on a device or a cryptographic signature check. The AAB has not been uploaded to Google Play.

An AAB is the bundle used for Google Play; it is not an installable APK to tap on a phone. To test on an Android device, use a Play internal-testing release or create a separate internal APK build. Before doing either, run through the physical-device checks and refresh the Play Console listing and Data safety state. The last detailed Play Console snapshot was December 2 and referred to build 5, so it is historical.

## iOS build 8: earlier visual-feedback candidate

Build 8 (version 1.0.0, build 8) is a prior signed candidate. Its IPA is stored outside Git at `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-8.ipa` (17,349,953 bytes; SHA-256 `52371dec2a5887a48d95c498ee6a741535af11f716e5bdfd02488d2bfac4f2e6`). EAS build ID: `a837eec7-e5c4-4d4d-a131-f927ed8cc5da`. It includes the five TestFlight visual fixes and basic local reflection reminders, but not the journal, reflection-to-journal handoff, or latest reminder recovery. Build 11 is the current device-check candidate.

## iOS build 5: feedback-fix beta upload

EAS completed signed build 5 (version `1.0.0`, build `5`, bundle ID `com.learnaboutjainism.app`). The historical Apple check recorded its upload as **COMPLETE** and its TestFlight build as **VALID**. It was available in the internal **Family** group. Build 5 includes the two feedback fixes; it does not include the local reminder feature now present in source. Build 11 is the current candidate.

The local IPA is `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-5.ipa` (17,032,103 bytes; SHA-256 `DB96354B8EFDFF6D12D67107680F7F672A1946A56E9BAACD25003C32B58C4330`). Keep it outside Git. The archive-format error from the EAS CLI downloader was avoided by downloading Expo's official IPA artifact URL directly; the resulting ZIP-based IPA header and the uploader's full-file SHA-256 check were verified before transfer. This is historical information; build 13 is the current iOS source candidate.

After the owner checks build 13 on iPhone
## iOS build 4: original external-test build

Build 4 was signed by EAS and uploaded directly to Apple from this computer using the local Developer-role App Store Connect API key. The `.p8` was not sent to Expo, did not sign the app, and remains outside Git. EAS stores the app-signing credentials used for cloud builds. Apple's program terms govern the developer's use and protection of signing credentials and authorized services; this setup is recorded for transparency, not as legal advice or an Apple interpretation. Confirm the current Apple terms and EAS credential setup before changing the signing route.

The uploader sent the signed IPA from this computer straight to Apple's App Store Connect Build Upload API. It did not send the `.p8` key to Expo, sign or change the app, or publish it publicly. For build 4, it checked the known artifact hash and showed the app/version/file details before the upload. Apple's API reports upload state **COMPLETE** and build processing state **VALID**, which Apple defines as ready for testing. Uploading to TestFlight does not itself pass external TestFlight review or publish the app in the App Store.

Build 4 details: Expo build `3d8a976e-66fd-4e61-8d80-34e79d1fe1bd`; version `1.0.0`; build `4`; bundle ID `com.learnaboutjainism.app`; App Store Connect app ID `6841794856`. The IPA is stored outside Git at `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-4.ipa` (17,030,399 bytes; SHA-256 `8AB87E0920D065760D26B1E1B89B9BBA6D28F22574707BD82FFE84E36D2AADAB`). A local manifest is beside it.

Build 4 has already been uploaded and processed. Do not run this one-time uploader again. The script checks Apple's upload history first and stops if that version and build already exist.

```powershell
cd C:\Projects\learnaboutjainism-store-shipping
node .\scripts\apple-upload-build.mjs
```

The upload used Node.js 24.22.2. The API `.p8` stays in the protected local AppleKeys folder outside Git. The script checks Apple's returned byte ranges before transfer and never prints signed upload URLs or the API token. It checks Apple's upload history before every upload to avoid duplicate version/build submissions. For later builds, pass the exact version, build number, IPA path, and SHA-256 shown by the local download/check step; the script requires typing `UPLOAD` before it sends the file.

The build was downloaded from Expo and uploaded to Apple on December 2, 2026. The December 3 read-only snapshot reported build 5 COMPLETE and VALID in internal Family. Build 4 had previously entered external beta review; the December 4 preflight later showed no same-version review in progress. This is historical context only; use the current build 13 section above for the live candidate.

Apple’s [Build Upload API](https://developer.apple.com/documentation/appstoreconnectapi/build-uploads) supports uploads from any language or platform, and Apple demonstrated the workflow in [WWDC25](https://developer.apple.com/videos/play/wwdc2025/324/). See the agreement at [Apple Developer Program License Agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/) and Expo’s [EAS credential security documentation](https://docs.expo.dev/app-signing/security/).
## What keys does this app need?

The app fetches public content over HTTPS and does not need a secret API key. Do not add a private key to `EXPO_PUBLIC_*`; anything included in an app build can be read from the app.

### The iPhone build and upload, in order

Think of publishing as a handoff through several separate steps:

1. **The source code** is the recipe for the app. It is in this repository.
2. **A build service** turns that recipe into an iPhone app file (`.ipa`). EAS Build does this from Windows, but Apple's current agreement creates an unresolved question about a third-party service holding and using the App Store distribution certificate. Xcode Cloud is Apple's alternative and can build/sign with Apple's cloud-managed certificates.
3. **Apple signing** proves which Apple Developer team made the app and ties it to its bundle ID. With Expo EAS, the signing certificate and private key are stored on Expo's servers. With Xcode Cloud, Apple says the cloud-managed certificate and private key remain in Apple's signing infrastructure.
4. **Upload** sends the finished `.ipa` to App Store Connect. Expo Submit is a hosted uploader. Apple's Build Upload API is a direct REST upload route that can be called by a local Windows tool, but it still needs App Store Connect API access and does not answer the signing question.
5. **App Store Connect and TestFlight** receive the uploaded build. Apple processes it; then the owner can add testers. Uploading to TestFlight does not by itself publish the app publicly.

| Credential or account | What it proves or permits | When it is used | Current state |
| --- | --- | --- | --- |
| Expo sign-in (`djmehta-team`) | Lets the owner use the Expo project and request cloud builds or submissions. It is an Expo identity, separate from Apple. | When managing the project or running EAS commands. | The Expo project already exists under this team. |
| Apple distribution certificate and its private signing key | Proves that the iOS app was signed for the Apple Developer team. | EAS Build signs the `.ipa`. | Expo used this to sign build 4. Apple's written interpretation of the EAS signing arrangement has not been requested or received. Leave the credential in place. |
| Apple provisioning profile | Connects the app's bundle ID, the Apple team, and the distribution signing setup. It is paired with the distribution certificate. | EAS Build signs the `.ipa`. | Expo already stores the profile for `com.learnaboutjainism.app`. |
| App Store Connect API key (`.p8` private key plus Apple key details) | Allows software to call permitted App Store Connect API operations. This is not a signing certificate, Apple Account password, or Expo login. | A local uploader can use it to authenticate directly with Apple after the build is signed. | **Created December 2, 2026:** Team key `Jainism Local Uploader`, Developer role. Key and issuer identifiers are kept in the owner's private credential notes. The `.p8` is at the protected local AppleKeys folder outside Git. It has not been given to Expo. It uploaded build 4; Apple's upload state is **COMPLETE** and the build is **VALID**. |
| TestFlight tester invitation | Lets a named person test an uploaded build. It does not give that person build-signing or upload credentials. | Internal testers can test a processed build. Apple reviews an external build before external testers can access it. | Build 13 is assigned to internal Family; external Family and Friends does not have build 13. Tester email addresses stay out of Git. |

There is no single Apple “master key.” The **signing key** seals the app during a build. The **App Store Connect API key** authorizes allowed account actions such as uploading an already-signed build. On Android, the **upload keystore** signs an Android App Bundle; a Google Play service account, if used, separately authorizes uploads. The app itself needs none of these secrets to display public Jainism content.

### Which Apple account can connect to Expo?

Expo and Apple are separate services. The Expo project belongs to `djmehta-team`. The Apple App Store Connect team belongs to the account whose Account Holder is `raj.dmehta292@gmail.com`. Those email addresses do not have to match. Sending an Apple user invitation does not sign Expo in, create an API key, give Expo access, or upload a build. The API key created for this project is stored locally and has not been configured in Expo.

There are two Apple API-key choices:

- **Individual API key:** Apple ties it to one App Store Connect user and gives it that user's role and app access. Raj's primary account is already **Account Holder** and **Admin**, with access to **All Apps**, so an Individual key created from that account would be convenient but broad. A separate pending user invitation also currently says **All Apps**, so an Individual key for that user would also be broad unless the invitation is canceled and replaced with an app-limited one first. Apple describes an Individual key as an API-only key; it is not Raj's Apple Account password and cannot be used to sign into Apple's websites as Raj.
- **Team API key:** An Admin can assign a role to it. Apple's documentation says Team keys can reach all apps in the account, with their API actions limited by the role. This is also broader in app scope, so it is not the narrowest choice for this one app.

This answers the “is it just for this app?” question: **the key is not app-specific.** The created Team key can reach all apps in this Apple team, while its Developer role limits the kinds of actions it can perform. Apple lists Developer as a role that can upload app binaries. The local uploader will be configured for Learn About Jainism's app ID, but that does not change the key's wider team scope. The key can be revoked in App Store Connect if it is no longer needed. Apple documents key types and permissions in its [API-key guide](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api) and [role guide](https://developer.apple.com/help/app-store-connect/reference/account-management/role-permissions/).

### Important: Apple's terms affect hosted signing and submission

App Store Connect's Account Holder accepted the API access terms and Apple approved access on December 2, 2026. A Team API key named **Jainism Local Uploader** was created with the **Developer** role. It is team-wide in app scope, not limited to this app, but role-limited to Developer actions. Apple lists this role as able to upload app binaries. The secret `.p8` file is stored at the protected local AppleKeys folder outside Git on the owner's computer; its folder and file permissions were restricted to the owner, Windows SYSTEM, and local administrators. The key was used to upload build 4 directly to Apple's Build Upload API. Apple's upload state is **COMPLETE** and the build is **VALID**.

The API key is not configured in Expo and should stay local. The existing distribution certificate and provisioning profile remain stored in Expo for cloud signing. Apple reports build 4's upload as **COMPLETE** and its beta review as **Waiting for Review**; public App Store review has not been submitted.

The local uploader at `scripts/apple-upload-build.mjs` used the `.p8` on this computer to create a short-lived token and send the IPA directly to Apple. It did not send the key to Expo or include it in the app. The command was executed only after the Account Holder explicitly told the tool to proceed. It now checks for an existing upload before starting a new one. Xcode Cloud remains an Apple-owned build/sign route if a new build is needed; its initial workflow requires Xcode on a Mac and a stable checked-in iOS project.

Apple also allows an Account Holder or Admin to invite an additional App Store Connect user. A separate invitation is a **user-access invitation**, not an API key and not an Expo invitation. It is currently pending. The App Store Connect Users page shows that user as **Developer** with **All Apps** access. That means the invitation is not currently limited to just Learn About Jainism; if another app is later added to this Apple account, “All Apps” would cover that app too. Apple says an individual-program account can add App Store Connect users without making them members of the Apple Developer Program team. If accepted, the invited user can use an existing Apple Account or create one during invitation activation. Apple invitations expire after three days.

Apple lists the **Developer** role as sufficient to upload builds. Apple defines a pending invitation as carrying its assigned role and app access. If you want the secondary account to be limited to Learn About Jainism, cancel this pending All Apps invitation and send a replacement with only that app selected; do not send a duplicate while this one is pending. The invite can be canceled, and Apple invitations expire after three days. We have not accepted, canceled, or edited it.

### What happens when a local uploader uses this API key?

The `.p8` file is the private part of this Team API key. Apple only makes it available to download once. The key ID and issuer ID are identifiers, not the private key. Think of the IDs as the account and key labels; the `.p8` is the proof that the uploader is allowed to act as that key. The local script creates a short-lived signed token and makes requests directly to Apple. It did not send the key to Expo and did not use it to sign the iPhone app. It uploaded build 4; Apple's upload state is **COMPLETE** and build state is **VALID**.

Apple can revoke the API key in Users and Access → Integrations. Revoking it stops future API calls made with that key; it does not delete an already-uploaded TestFlight build or remove an app from a device. The key is currently active and is not stored in Expo. If the separate invited Apple user is not wanted, its invitation/access is managed under Users and Access → People; that is separate from revoking any API key.

#### If the `.p8` file is lost or a key must be replaced

Apple gives you the `.p8` private file once when a key is created. Apple keeps the key ID and permission record, but not another downloadable copy of the private file. For this project, the key is local-only; it is not stored in Expo, and there is no need to upload it to Expo for the local Build Upload API route. Keep the file somewhere private and access-controlled. Do not put it in Git, a shared folder, or the app.

If the private file is lost and there is no usable secure backup, or if you think it was exposed, revoke this key in App Store Connect and create a replacement. A revoked key cannot be restored, and a replacement has a new `.p8` file and key ID. Team keys can have multiple active keys, though each Team key still spans all apps. A future API request using a revoked key will fail. Existing uploaded builds are not removed by revoking the credential. [Apple's API-key rules](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/) explain these rules.

The key was created from the Account Holder's App Store Connect team. Its Developer role is narrower than the Account Holder role, but its team app scope is all apps. It can upload signed builds; it cannot assign builds to TestFlight groups. Keep the key local and do not increase its role for that task. Xcode Cloud is an optional Apple-operated build path, not a requirement for the current TestFlight workflow.

Expo can also manage the platform signing credentials:

- **iOS** uses an Apple distribution certificate and provisioning profile.
- **Android** uses an Android upload keystore. Google Play creates and manages the app-signing key after the first upload.
- **Play uploads** may require a restricted Google Play service-account JSON credential. If needed, store it through Expo's protected credential service and grant only the app-upload permissions the account needs.

Never commit `.p8`, `.jks`, `.keystore`, `GoogleService-Info.plist`, `google-services.json`, service-account JSON, `credentials.json`, or account passwords. The root `.gitignore` excludes common key files.

No Firebase, mobile Google OAuth, remote push, location, camera, microphone, or contacts credential is required. Local reminders use operating-system notifications and do not need APNs, Firebase Cloud Messaging, or an Expo push token. Website Google login is not included in the mobile app.

### Upload access and TestFlight testers are different

An App Store Connect Developer user is an Apple account with store-management permissions; it is not a tester-only role. Do not give someone a Developer role just to let them try the app. An API key, if connected to an upload tool, is for that tool's authorized API actions; the uploader does not need to sign into Expo or the iPhone/iPad for testing. The current key is not connected to Expo.

The Account Holder's existing Apple Account can be added to an internal TestFlight group, then used in the TestFlight app on the owner's iPhone. External testers do not need App Store Connect accounts or developer permissions: add their email addresses to an external TestFlight group and they accept the invitation in TestFlight on their own device. Apple must review the first build before it can be shared with external testers. The owner can use the iPad's Apple Account as an external tester too; it does not need to match the upload account.

## Historical release status snapshot — December 4, 2026 UTC / December 3, 2026 Pacific time

- **iOS build:** Version 1.0.0 build 12 was VALID and assigned to internal Family in the December 4 snapshot. At that time it was not assigned externally or submitted for beta review; no same-version review was reported in progress.
- **iOS release:** The App Store version remains **Prepare for Submission**. Required iPhone Dynamic Island and 13-inch iPad screenshots are missing. App Store privacy details remain a draft. Recheck updated age-rating questions, content rights, availability/territories, EU trader information, and any China mainland declarations against Apple's current forms before submission.
- **Signing and upload access:** EAS holds the signing credentials used for builds; the local Developer-role App Store Connect API key can upload builds but cannot assign an external group. The `.p8` remains outside Git and has not been sent to Expo. Do not widen its role for external distribution; use an Account Holder, Admin, or App Manager for that owner-only step. Recheck credential expiry before the next build.
- **Previous build 12 scope:** Build 12 includes the UI refinements through UI15, local reminders, the on-device journal, reflection-to-journal handoff, daily reflection card, bounded file export, six corrections responding to build 10 feedback, and Program 3 Cycles 13–15. It does not add mobile account sign-in/sync. There is no physical-device evidence for that binary.
- **Android/Google Play:** EAS production build 6 (versionCode 6) finished at 15:10 UTC from the current mobile source; its AAB is stored outside Git and its archive structure was read successfully. It has not been uploaded to Google Play or tested on an Android device. The last detailed Play Console snapshot was December 2 and referred to build 5 in an unpublished internal-test draft, with screenshots missing and the personal-account 12-testers/14-days gate still recorded. Refresh Play Console before relying on those listing details; the IARC questionnaire was submitted with owner approval.
- **Privacy hosting facts:** Cloudflare read-only status shows the domain on the Free Website plan and zero Logpush jobs. Cloudflare Pages Function log streams are not stored, while separate sampled HTTP request analytics retain at least 31 days on Free and may contain IP/request metadata. The updated explanation is in the working tree and not yet deployed.
- **Contact and rights:** App Review contact details are private in App Store Connect. The owner confirmed rights for the current text/images; keep evidence for all bundled or future artwork. Public support email is the owner's approved Play contact.

The Apple version page also displays two warnings for China mainland distribution: a security-assessment filing and an AI-generated-content services declaration. These requirements apply if the app is made available in mainland China. Do not claim either filing is complete; resolve availability or complete the filings before releasing there.

### Owner actions still needed before a public release

| Item | What is needed |
| --- | --- |
| Apple build and TestFlight path | Build 13 is VALID and assigned to internal Family. Install 1.0.0 (13) through TestFlight on the owner's iPhone and complete the current [UI16 checks](mobile/UI16_DEVICE_CHECKLIST.md) over the existing app data. Do not uninstall first or upload the same IPA again. |
| External TestFlight beta | The Family and Friends group has tester records; build 13 is not assigned. After the owner checks build 13 on iPhone, an Account Holder, Admin, or App Manager can add it and submit it for review. Tester email addresses stay out of Git. |
| Signing credentials | EAS stores app-signing credentials for cloud builds; the App Store Connect `.p8` stays on the owner's computer. Keep credentials access-controlled and review Apple's current terms before changing providers or sharing them. |
| Apple EU trader status | Complete Apple's separate EU trader declaration and decide which contact details may be shown publicly. The phone saved for App Review is private and is not approved for public display. |
| Store screenshots | Capture real app screens from the final build. Apple currently requires at least one iPhone Dynamic Island medium-display screenshot (1179×2556 or 1206×2622 pixels) and, because this app supports iPad, at least one 13-inch iPad screenshot (2064×2752 or 2048×2732 pixels). Starting April 2027, because build 9 uses the iOS 27.1 SDK, Apple also requires iPhone Duo screenshots if this app is submitted then. Google Play requires 2–8 Android phone screenshots. A simulator or borrowed device is enough; buying a 13-inch iPad is not necessary. See [Apple's screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) and [Google Play's screenshot requirements](https://support.google.com/googleplay/android-developer/answer/9866151). |
| Google Play closed test | Recruit at least 12 testers, add their Google Group or email list, and have all 12 opt in and remain opted in for 14 consecutive days before applying for production access. |
| China mainland availability | Decide whether to complete Apple's security-assessment and AI-generated-content filings or leave China mainland unavailable. |

The builds and listing drafts are ready for these final inputs. Uploading a build does not publish it; Apple and Google still review the completed listing and app separately.

## Build and test using Expo

1. The Expo project is already linked to `djmehta-team`; its project ID is in `apps/mobile/app.json`.
2. EAS builds the signed iPhone/iPad app on Expo's cloud Macs. This works from Windows and does not require a Mac on the owner's desk.
3. After a successful EAS build, download the IPA to `%LOCALAPPDATA%\LearnAboutJainism\Builds`, record its SHA-256, and upload that exact file directly to Apple with `scripts/apple-upload-build.mjs`. The local `.p8` API key authenticates the upload; Expo's protected distribution certificate and provisioning profile sign the app. These are separate credentials.
4. Build 13 is already VALID and assigned to internal Family. Install 1.0.0 (13) through TestFlight on the owner's iPhone and follow the [UI16 device checklist](mobile/UI16_DEVICE_CHECKLIST.md). The 2018 iPad uses a different Apple Account, so it cannot access the internal group; after the external beta is approved, its tester can install build 13 if iPadOS is 16.4 or later. The external Family and Friends group has tester records; build 13 is not assigned there yet.
5. For future Android releases, use the Android EAS build profile and Google Play's separate upload/review steps below. The Apple API key does not give access to Google Play.

Expo cloud builds work from Windows and do not require the owner to own a Mac. Build 13 is VALID and available to internal Family. External review can be submitted after the owner completes iPhone checks and an authorized owner assigns build 13 to Family and Friends. Testing on real iOS and Android devices is still needed before public release.

## Apple App Store

The Apple Developer Program membership is active. App Store Connect has a Learn About Jainism record (6841794856) using bundle ID com.learnaboutjainism.app. The local Team API key has the Developer role; it can upload builds but cannot assign the external group. It remains outside the repository and has not been given to Expo. Build 13 is VALID and assigned to internal Family. The latest read-only check reports no same-version beta review in progress. The first App Store version remains Prepare for Submission. Its English listing and copyright/content-rights answers are saved; App Privacy details remain a draft and must be reconciled with current request metadata and the exact release binary. Required screenshots are missing. The privacy policy URL and deletion instructions are live; the updated source text still needs the website release. App Review contact details stay private in App Store Connect.

The App Store Connect Apps page also warns that Apple trader status must be provided before distribution in the European Union. No Apple EU trader declaration or public trader-contact details have been submitted. The Play Console Trader choice and its public-contact approval apply to Google Play; Apple's EU declaration is separate. The phone number saved above is for Apple's private App Review contact and is not approved for public display. Resolve Apple's trader declaration and the app's country availability before submitting the version.

For TestFlight, the Test Information page has the beta description, feedback email, marketing URL, and privacy-policy URL. Build-specific instructions for build 13 are in the owner steps, but were not saved in App Store Connect during the direct upload. Build 13 is assigned to internal Family. The external Family and Friends group has tester records; build 13 is not assigned externally. After build 13 passes the owner's device checks, an authorized role can attach build 13 and submit it. Tester addresses are kept out of repository documentation.

### How the external testers install the app

The two people in the external group do not need App Store Connect accounts or developer permissions. They need an iPhone or iPad that can run iOS/iPadOS 16.4 or later and an Apple Account on the device. Apple says the invitation email address can be different from the Apple Account used on the device.

1. An Account Holder, Admin, or App Manager must assign build 13 to the external group and submit it for TestFlight beta review. Until Apple approves the external beta, testers may see No Builds Available.
2. After approval, Apple will email the two invited testers because **Automatically notify testers** was selected when the build was submitted.
3. On each device, install **TestFlight** from the App Store if it is not already installed. Open the invitation email on that iPhone or iPad, tap **View in TestFlight** (or the invitation link), and accept the invitation.
4. In TestFlight, tap **Install** next to Learn About Jainism. After installation finishes, tap **Open** to launch the beta.
5. To send feedback, open the app's page in TestFlight and use **Send Beta Feedback**. Include the device model, iOS/iPadOS version, and what happened; do not include passwords or other private information.

If Apple approves the build but automatic notification does not arrive, open **App Store Connect → Learn About Jainism → TestFlight → iOS Builds**, find the newly approved build, and choose **Notify Testers**. Apple says that sends the invitation notification to the testers. The invitation email can go to an address that is not the Apple Account signed into the device.

1. Refresh Apple and EAS status with npm run mobile:status -- --apple --eas and run npm run mobile:beta:check; the latest read shows build 13 VALID and assigned to internal Family, with no external build.
2. Install and device-check build 13 over the existing app data. Then an authorized App Store Connect role can attach it to Family and Friends and submit it for external beta review. After approval, follow the [tester install steps](#how-the-external-testers-install-the-app) and confirm they can install it.
3. Test the build on the available iPhone and iPad; record issues before preparing another build.
4. If a new iOS build is needed later, ask Apple for written guidance about signing first. Xcode Cloud may be an Apple-owned alternative; its first workflow requires one-time access to a Mac with Xcode.
5. Review the saved app name, subtitle, description, category, support URL, privacy policy URL, copyright, age rating, and required screenshots.
6. Review the saved App Privacy draft against the final app and deployed privacy page, then publish the privacy label. Saved topics and reading progress stay on-device; sampled article request records are handled by Cloudflare.
7. Resolve Apple's separate EU trader-status declaration and country availability. Keep the private App Review contact separate from any public trader details.
8. Add screenshots captured from the app in use, submit the version for App Review, and choose the release option after Apple approves it.

An uploaded TestFlight build is not automatically public. App Store Connect requires complete metadata, a selected build, and a separate review submission.

### iPhone and iPad testing without buying a large iPad

The build 9 IPA requires iOS/iPadOS 16.4 or later. Apple's current TestFlight app listing requires iPadOS 16.0 or later. The 2018 entry-level iPad is the iPad (6th generation); check **Settings → General → About** and **Software Update** to confirm its model and installed version. If it runs iPadOS 16.4 or later, it meets this build's minimum and can test the tablet layout after the external invitation is approved. Because the iPad is signed into a different Apple Account, it cannot install the current internal build unless the TestFlight app uses the owner's internal tester account. No 13-inch iPad or Mac is needed for this testing.

Because `supportsTablet` is enabled in `apps/mobile/app.json`, Apple's current App Store screenshot rules require at least one 13-inch iPad screenshot before App Review. That is a store asset requirement, not a hardware purchase requirement. Expo Simulators can run an iPad simulator remotely on eligible paid plans; the last check for this account said access was unavailable, so recheck with `npx eas-cli@latest simulator:availability --json` before starting a session. A GitHub-hosted macOS runner is another route to capture an iPad Simulator screenshot without buying a Mac; that workflow still needs to be added and checked. Starting April 2027, Apple also requires iPhone Duo screenshots for apps built with iOS 27.1 SDK or later; build 9 was produced by the same EAS production profile as build 8, which used iOS 27.1. This screenshot is required for App Store review, not TestFlight. The existing iPad can be used for real-device testing; no one needs to buy a 13-inch device.

### Apple export-compliance answer (plain-language explanation)

For the current app, answer **Yes** to EAS's question “Does your app only use standard or exempt encryption?” In Apple’s `ITSAppUsesNonExemptEncryption` setting, this means **false**: the app has no encryption beyond Apple's exempted, operating-system-provided use. The setting has been recorded as `ios.config.usesNonExemptEncryption: false` in `apps/mobile/app.json`.

Here is what that conclusion is based on:

- The app loads public articles with JavaScript `fetch()` calls to `https://learnaboutjainism.com`. iOS supplies the HTTPS/TLS networking implementation through its operating system.
- The app stores reading progress and cached text in SQLite. It does not encrypt that database itself.
- The mobile dependency tree has no `expo-crypto`, `expo-secure-store`, or third-party cryptography package, and app code does not implement encryption, decryption, key exchange, a VPN, or a secure messaging feature.
- Apple says HTTPS through the operating system is typically exempt from export-documentation uploads. Its documentation table says an app whose encryption is limited to that within Apple's operating system needs no App Store Connect encryption documentation. Expo documents `usesNonExemptEncryption: false` for this same case.

In everyday terms: **the app does use encryption while fetching web pages, but iOS handles ordinary HTTPS for it; it does not ship a separate encryption product or algorithm.** “No non-exempt encryption” does not mean “the app never encrypts traffic.”

This is an app-specific determination from the current source and dependencies, not a permanent approval for future versions. If the app adds encrypted local storage, a cryptography package, encrypted messaging, VPN features, or another encryption protocol, check the new build and answer again. Apple is explicit that the publisher is responsible for the declaration.

Apple's App Store answer is separate from U.S. export-control classification and reporting. BIS says an annual self-classification report applies to certain encryption items exported under License Exception ENC 740.17(b)(1) when the exporter self-classifies them. The Apple property-list setting does not determine whether a BIS filing is due. This project has not made a formal U.S. export classification or filed a BIS report. Keep the technical evidence with the release record, and get export-control advice if the app later adds its own cryptography or if you need a formal determination for international distribution.

Official references:

- [Apple: complying with encryption export regulations](https://developer.apple.com/documentation/Security/complying-with-encryption-export-regulations)
- [Apple: encryption documentation requirements](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption/)
- [Expo: iOS TestFlight and the exempt-encryption setting](https://docs.expo.dev/submit/testflight/)
- [BIS: annual self-classification reports](https://www.bis.gov/learn-support/encryption-controls/annual-self-classification)
- [BIS: License Exception ENC 740.17(b)(1)](https://www.bis.gov/learn-support/encryption-controls/license-exception-enc-740.17-b-1)
- [BIS: mass-market encryption categories](https://www.bis.gov/learn-support/encryption-controls/mass-market)

## Google Play

The signed-in Play Console account is a **personal** developer account. The app record exists as app `4975828122651721183` under package `com.learnaboutjainism.app`, created as a free app. The account owner confirmed the Developer Program Policies, Play App Signing Terms of Service, and U.S. export-law declaration. The privacy-policy URL and public support email are saved. The app was also declared to require no sign-in, contain no ads, and have no government, financial, or health features. The category is Education, the target audience is ages 13 and older, and the English text listing has been saved as a draft.

The Play listing and Data safety form are saved. The dashboard now marks Data safety complete; its preview says the app collects approximate location and app interactions through retained website requests, does not share data outside its service providers, encrypts data in transit, and offers the live data-rights URL. The IARC content-rating questionnaire was submitted on December 2, 2026 after the account owner accepted its Terms of Use. The Education category and target ages 13–15, 16–17, and 18+ are already saved. A Google Play email confirms identity verification on January 30, 2026, but the Console does not display the account's original creation date. Google requires personal accounts created after November 13, 2023 to run a closed test with at least 12 people opted in continuously for 14 days, then apply for production access. The Console displays this gate; until the original creation date is confirmed, plan to meet it. Google's [app testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465) describe the rule.

The Console currently marks the account as a **Trader**. The developer account has verified contact details, and the account owner approved `raj.dmehta292@gmail.com` as the public app-support email; it is saved in Store settings. See the trader-status note below for Google's announced timing and scope for displaying trader details.

### Google Play age rating (IARC), in plain language

Google's IARC questionnaire asks what is in the app. Google sends the answers through the International Age Rating Coalition, which calculates separate age labels for the rating authorities that serve each country or region. Those labels use different local scales, so a 3+ rating in one region and Everyone 10+ in North America can both come from the same truthful questionnaire. The label describes content maturity; it is not the app's target-audience setting, an endorsement, or a determination that the app is suitable for every child. The publisher must retake the questionnaire if app content or features change. See [Google Play's content-rating explanation](https://support.google.com/googleplay/android-developer/answer/9898843).

For this app, the questionnaire was submitted December 2, 2026, using the verified Play-account email after the owner approved IARC's terms. The topic library has text references to violence and weapons in historical or philosophical contexts, sexual themes, and drugs/substances; these are not the app's purpose and are not graphically depicted. It has no user-to-user sharing, user-generated content, profanity, age-restricted sales, or precise-location sharing. The resulting labels shown in Play Console include Brazil ClassInd All ages, North America ESRB Everyone 10+, Europe PEGI 3, Germany USK 6+, IARC Generic 3+ in participating regions without a local authority, Russia 3+, and South Korea 3+. Keep the source questionnaire and these labels with the release record; recheck the answers when the catalog changes.

### Google Play Trader status: decision and visibility

Google defines a trader as a person or organization acting in relation to their trade, business, craft, or profession. Play Console already classified the developer account as a Trader, so this release confirms that existing account-level selection for the app. The app is free and has no ads or in-app purchases, but that alone does not establish whether the owner's broader activity is commercial. Google says the owner is responsible for a truthful, current classification and recommends legal advice if uncertain. See [Google's trader-status guidance](https://support.google.com/googleplay/android-developer/answer/17594752).

Before submitting the listing, the owner should confirm that the account-level Trader classification is accurate for this app and approve the resulting contact disclosure. Google says trader contact details, including an individual developer's phone and address, will be shown to users worldwide starting March 1, 2027; consumers in the EEA and UK will also see the trader name and compliance self-certification. This is a separate public disclosure from Apple's private App Review contact. The app-level confirmation is saved in Play Console, but the store listing has not been sent for review. A Terms of Service URL is optional in the form; no app-specific Terms page currently exists, so the field is blank. The current account already has verified trader contact details; review the account's public profile before production.

Google's testing requirement applies to personal accounts created after November 13, 2023. Verify the account's original creation date before planning public release; until then, treat the 12-tester, 14-day closed test as required.

1. Finish the default store listing with at least two screenshots captured from the Android app running on a phone or Android emulator. The icon, feature graphic, and text are already saved.
2. Create and roll out the internal testing release draft containing build 5, then select testers so Google can distribute it to them.
3. Install and review the app on Android devices. Fix issues and upload a new version if needed.
4. If the personal-account testing rule applies, recruit at least 12 testers and keep them opted in to the closed test for 14 continuous days. After that, answer Google's production-access questions.
5. Promote the approved build to production and submit it for Play review.

The internal and closed testing tracks are not public distribution. Public availability begins only after production access and Play review.

## Privacy and permissions

Build 9 stores reading-list IDs, reading progress, cached articles, reminder preferences, and journal entries on the device and does not synchronize them to an account. It fetches articles over the internet and does not ask for location, camera, microphone, or contacts. Notification permission is requested only after the person turns reminders on and saves. There is no advertising or analytics SDK. Cloudflare's server-side sampled request analytics are separate from an analytics SDK installed in the app. The journal has no separate app passcode or encryption layer; device backups may include its data.

### Store privacy answers: what is known and what still needs checking

Use this inventory before filling out App Store Connect's App Privacy or Google Play's Data safety form. These forms describe what the shipped app and its code actually do; the app owner is responsible for accurate answers.

- **Saved topics, reading progress, and cached article text:** stored only on the phone. The app does not upload or sync them. Data that stays on-device is not “collected” under Apple's or Google's published definitions.
- **Article requests:** the app fetches public articles from `learnaboutjainism.com` over HTTPS, using `/api/topics/{topic_id}` and an optional `/api/content/{topic_id}` request. The request path contains the topic identifier being opened. The mobile dependency tree has no advertising or analytics SDK. The Pages Function used for `/api/content/{topic_id}` does not add request headers to its own logs; Cloudflare's network analytics are a separate layer.
- **Cloudflare retention, checked December 3, 2026:** the domain is on the Cloudflare Free Website plan and has no Logpush jobs configured. The owner dashboard exposes sampled HTTP request analytics; Cloudflare's current dataset guide says HTTP request data is retained for **at least 31 days** on Free plans. It can include IP/request metadata and sampling may omit individual requests. Pages Function runtime logs are real-time streams and are not stored. The separate Logs retention-flag API was not accessible to the read-only account, so the raw Logpull setting is **not verified**; no claim is made that it is off. See [Cloudflare's dataset and retention table](https://developers.cloudflare.com/observability/logs/datasets/), [Pages Function logging limits](https://developers.cloudflare.com/pages/functions/debugging-and-logging/), and [Logpull retention settings](https://developers.cloudflare.com/logs/logpull/enabling-log-retention/).
- **Draft Apple privacy mapping:** the current App Store Connect draft marks IP-derived Coarse Location and article requests as Product Interaction, linked and used for App Functionality, with no tracking. This is the app owner's current interpretation, not a platform approval. Apple's privacy form covers the app and included third-party partners; confirm the exact data types and purposes against the final build and Apple's definitions before publishing. If request data is used to study reader behavior or plan product features, reassess the Analytics purpose and update the policy.
- **Recommended store privacy declarations for this build:** do not select “no data collected.” For Apple, disclose IP-derived **Coarse Location** and the requested article as **Product Interaction**; mark both linked because retained request records contain an IP address and topic path. Do not mark Tracking: the app has no advertising identifier, ad network, cross-company profile, or data-broker sharing. Do not mark **Sensitive Info** for religious beliefs: this app records which public topic endpoint was requested, not a user-stated belief, and the request can be for study, teaching, or research. That is an interpretation of Apple's data-type definitions; treat the path as sensitive in practice and keep the retention disclosure clear. For Google Play, disclose **Approximate location** (Google explicitly includes location inferred from an IP address) and **App interactions** for article requests. Declare collection because the logs are retained beyond the time needed to answer the request. Do not declare sharing if Cloudflare is processing these requests as the site's hosting/service provider under its service terms; Google excludes service-provider transfers from “sharing.” Mark the requests as required for online article loading, encrypted in transit, and used for app functionality and security/troubleshooting. Do not claim reading progress or saved topics are collected: those remain only on the phone. See [Apple's privacy data types and IP guidance](https://developer.apple.com/app-store/app-privacy-details/) and [Google Play's Data safety definitions](https://support.google.com/googleplay/android-developer/answer/10787469).
- **Required links and forms:** Apple requires a public privacy-policy URL and privacy answers for the app. Google requires a Data safety form and privacy-policy link for apps on closed, open, or production tracks, even when the app collects no user data. An app released only on internal testing is exempt from Google's Data safety section.

For this app, the privacy-policy page is <https://learnaboutjainism.com/en/privacy>. The deployed page explains article requests and sampled Cloudflare records. The current branch has clearer English, Hindi, and Gujarati wording for device-only app data, reminders, journal entries, article links, and deletion; the website build and static checks pass, but the updated copy is not live until the normal website release. The policy's `#delete-mobile-data` section explains what app deletion removes and what can remain in backups or provider-held records. The Apple App Privacy and Play Data safety disclosures are drafts and must be checked against the exact binary before submission. Revisit the policy and store answers if the hosting plan, logging configuration, app permissions, or data transfers change.

The app's privacy policy section is on the website's English privacy page, and its deletion instructions are live in production. If the app later adds account login, analytics, ads, remote push, or another data-sharing service, update the app, privacy page, App Privacy answers, Play Data safety form, and this checklist before releasing the change.

## Official publishing references

- [Expo project creation](https://docs.expo.dev/get-started/create-a-project/)
- [Expo monorepos](https://docs.expo.dev/guides/monorepos/)
- [Build apps for app stores](https://docs.expo.dev/deploy/build-project/)
- [Submit apps to the stores](https://docs.expo.dev/deploy/submit-to-app-stores/)
- [Expo Submit for iOS](https://docs.expo.dev/submit/ios/)
- [Expo's guidance on storing signing and submission credentials](https://docs.expo.dev/app-signing/security/)
- [Apple: Xcode Cloud overview](https://developer.apple.com/documentation/xcode/xcode-cloud)
- [Apple: configure an Xcode Cloud workflow](https://developer.apple.com/documentation/xcode/configuring-your-first-xcode-cloud-workflow)
- [Apple: make project dependencies available to Xcode Cloud](https://developer.apple.com/documentation/xcode/making-dependencies-available-to-xcode-cloud)
- [Apple: write custom Xcode Cloud build scripts](https://developer.apple.com/documentation/xcode/writing-custom-build-scripts)
- [Apple: cloud-managed signing certificates](https://developer.apple.com/help/account/certificates/cloud-managed-certificates)
- [Apple: signing certificate private-key handling](https://developer.apple.com/documentation/technotes/tn3161-inside-code-signing-certificates)
- [Apple WWDC25: Build Upload API](https://developer.apple.com/videos/play/wwdc2025/324/)
- [Expo environment variables](https://docs.expo.dev/eas/environment-variables/)
- [Apple: app privacy details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple: manage app privacy in App Store Connect](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)
- [Apple: App Store Connect API key types and permissions](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/)
- [Apple: create App Store Connect API keys](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api)
- [Apple: current Developer Program License Agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/)
- [Apple: Build Upload API](https://developer.apple.com/documentation/appstoreconnectapi/build-uploads)
- [Apple: upload builds to App Store Connect](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds)
- [Apple: pending invitations and invitation cancellation](https://developer.apple.com/documentation/appstoreconnectapi/user-invitations)
- [Apple: add App Store Connect users](https://developer.apple.com/help/app-store-connect/manage-your-team/add-and-edit-users)
- [Apple: limit a user's access to apps](https://developer.apple.com/help/app-store-connect/manage-your-team/edit-access-to-apps)
- [Apple: roles allowed to upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds)
- [Apple: screenshot requirements](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)
- [Apple: capture screenshots from a simulated or physical device](https://developer.apple.com/documentation/xcode/capturing-screenshots-and-videos-from-devices)
- [Expo SDK reference: minimum supported iOS versions](https://docs.expo.dev/versions/latest/)
- [Expo: use an iOS Simulator without owning a Mac](https://docs.expo.dev/eas/simulators/how-to/work-without-a-mac/)
- [Expo Simulators: plans and availability](https://docs.expo.dev/eas/simulators/reference/usage-and-billing/)
- [Expo: capture simulator screenshots](https://docs.expo.dev/eas/simulators/how-to/capture-evidence/)
- [GitHub: macOS runners and public repository billing](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)
- [GitHub: Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [Apple: add internal TestFlight testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers)
- [Apple: invite external TestFlight testers](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers)
- [Apple: provide TestFlight app information](https://developer.apple.com/help/app-store-connect/test-a-beta-version/provide-test-information/)
- [Apple: TestFlight tester information](https://developer.apple.com/help/app-store-connect/reference/testflight/testflight-tester-information/)
- [TestFlight App Store page: iPadOS compatibility](https://apps.apple.com/us/app/testflight/id899247664)
- [Apple: submit an app for review](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app)
- [Google Play: testing requirement for personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google Play: create and set up an app](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en)
- [Google Play: Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)
- [Google Play: Data safety form requirements](https://support.google.com/googleplay/android-developer/answer/10787469)
- [BIS: encryption controls](https://www.bis.gov/learn-support/encryption-controls)
- [Cloudflare: GDPR and end-user request data](https://www.cloudflare.com/trust-hub/gdpr/)
- [Cloudflare Pages Functions: debugging and logging](https://developers.cloudflare.com/pages/functions/debugging-and-logging/)
- [Cloudflare Logs: enabling HTTP log retention](https://developers.cloudflare.com/logs/logpull/enabling-log-retention/)
- [Cloudflare Observability: datasets and retention](https://developers.cloudflare.com/observability/logs/datasets/)
- [Google Play: data types, including IP-inferred location](https://support.google.com/googleplay/android-developer/answer/10787469)
