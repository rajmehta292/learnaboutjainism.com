# Mobile app: build and store release

This checklist is written for a project owner who is new to app publishing. It covers the steps an app developer needs to prepare; Apple and Google make the final store decisions.

## Before publishing

- [ ] Read [the mobile app guide](../apps/mobile/README.md).
- [x] Deploy the website's `/api/topics/{topic_id}` static route to the Cloudflare Pages production branch and verify `https://learnaboutjainism.com/api/topics/D01.T001` returns JSON. Verified on December 1, 2026: the endpoint returned topic `D01.T001` with `success: true`. Pages builds from the GitHub `main` branch for production; other branches create previews.
- [x] Confirm the permanent app identifiers in `apps/mobile/app.json`: `com.learnaboutjainism.app` for both iOS and Android. Store identifiers are difficult or impossible to change after a record is created.
- [x] Use Expo account `djmehta-team` as the owner of the Expo project.
- [x] Save the listing name, support contact, and privacy page. The public Play support email is `raj.dmehta292@gmail.com`; the privacy policy URL is <https://learnaboutjainism.com/en/privacy>.
- [x] Deploy and open the privacy-policy page's `#delete-mobile-data` section. Verified on the production site on December 2, 2026; the page explains on-device deletion and Cloudflare request-log limits.
- [ ] Capture store screenshots from the app running on an iPhone or iOS Simulator and an Android phone or emulator.
- [ ] Review the article-status note and the App Store / Play listing text so draft content is not described as fully reviewed.
- [x] Review the privacy answers against the current build and hosting behavior; keep them consistent if either changes.

## iOS build 4: local upload to TestFlight

You told me to proceed with the existing iOS build 4. It was built and signed by EAS, then uploaded from this Windows computer with the local App Store Connect API key at your explicit direction. You explained that you are using the AI as your tool, like a local script, rather than retaining a separate app-publishing provider. Apple’s current Developer Program Agreement restricts a third-party Service Provider from submitting apps or using TestFlight on an owner's behalf (Section 2.9) and restricts transferring distribution certificates to a Service Provider (Section 5.1). Apple has not given a written interpretation of how those clauses apply to this owner-directed AI-assisted local workflow or to EAS's role in signing build 4. Your choice to proceed is recorded here; it is not Apple's written approval.

The uploader sent the signed IPA from this computer straight to Apple's App Store Connect Build Upload API. It did not send the `.p8` key to Expo, sign or change the app, or publish it publicly. It checked the exact build 4 artifact and showed the app/version/file details before the upload. Apple's API now reports upload state **COMPLETE** and build processing state **VALID**, which Apple defines as ready for testing. Uploading to TestFlight does not itself pass external TestFlight review or publish the app in the App Store.

Build 4 details: Expo build `3d8a976e-66fd-4e61-8d80-34e79d1fe1bd`; version `1.0.0`; build `4`; bundle ID `com.learnaboutjainism.app`; App Store Connect app ID `6841794856`. The IPA is stored outside Git at `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-4.ipa` (17,030,399 bytes; SHA-256 `8AB87E0920D065760D26B1E1B89B9BBA6D28F22574707BD82FFE84E36D2AADAB`). A local manifest is beside it.

Build 4 has already been uploaded and processed. Do not run this one-time uploader again. The script checks Apple's upload history first and stops if that version and build already exist.

```powershell
cd C:\Projects\learnaboutjainism-store-shipping
node .\scripts\apple-upload-build.mjs
```

The upload used Node.js 24.22.2. The API `.p8` stays at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8`. The script checks Apple's returned byte ranges before transfer and never prints signed upload URLs or the API token. It also checks the upload history so it will not start a duplicate upload for this same version and build.

The build was downloaded from Expo and uploaded to Apple on December 2, 2026. Apple's upload state is **COMPLETE**, its build state is **VALID**, and it is assigned to the internal **Family** TestFlight group. Raj's internal TestFlight entry is **INSTALLED**; open TestFlight on the iPhone signed into `raj.dmehta292@gmail.com` to launch it. The external **Family and Friends** group now has build 4 and the two requested tester records. Its beta review state is **Waiting for Review**. App Store Connect currently says **No Builds Available** for those external testers while Apple reviews the build; automatic tester notifications are enabled. Those testers can start when Apple approves the beta build and notifies them. Do not upload build 4 again or delete or revoke the EAS signing credentials. If you want Apple to clarify how the agreement applies to this workflow and the existing certificate/profile held by Expo, ask Apple Developer Support for a written interpretation.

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
| App Store Connect API key (`.p8` private key plus Apple key details) | Allows software to call permitted App Store Connect API operations. This is not a signing certificate, Apple Account password, or Expo login. | A local uploader can use it to authenticate directly with Apple after the build is signed. | **Created December 2, 2026:** Team key `Jainism Local Uploader`, Developer role. Key ID `366S8QRPY3`; issuer ID `b6d5da9b-7118-4e78-987a-edf9ef868bf8`. The `.p8` is at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8`, outside Git. It has not been given to Expo. It uploaded build 4; Apple's upload state is **COMPLETE** and the build is **VALID**. |
| TestFlight tester invitation | Lets a named person test an uploaded build. It does not give that person build-signing or upload credentials. | Internal testers can test a processed build. Apple reviews the first external build before external testers can access it. | Raj is installed as an internal tester. Two requested testers have been added to **Family and Friends**; its build is **Waiting for Review**, so App Store Connect currently reports **No Builds Available**. Automatic notifications are enabled. Tester email addresses are kept out of Git. |

There is no single Apple “master key.” The words **signing key** and **upload key** refer to different jobs. The distribution signing key is used to seal the app during the build. The App Store Connect API key is used afterward to upload it. On Android, “upload key” usually refers to the keystore that signs the Android App Bundle; Google Play's service-account JSON, if used, is a separate upload authorization. The app itself does not need any of these secrets to display public Jainism content.

### Which Apple account can connect to Expo?

Expo and Apple are separate services. The Expo project belongs to `djmehta-team`. The Apple App Store Connect team belongs to the account whose Account Holder is `raj.dmehta292@gmail.com`. Those email addresses do not have to match. Sending an Apple user invitation does not sign Expo in, create an API key, give Expo access, or upload a build. The API key created for this project is stored locally and has not been configured in Expo.

There are two Apple API-key choices:

- **Individual API key:** Apple ties it to one App Store Connect user and gives it that user's role and app access. Raj's primary account is already **Account Holder** and **Admin**, with access to **All Apps**, so an Individual key created from that account would be convenient but broad. The pending `rajdmehta09@gmail.com` invitation also currently says **All Apps**, so an Individual key for that user would also be broad unless the invitation is canceled and replaced with an app-limited one first. Apple describes an Individual key as an API-only key; it is not Raj's Apple Account password and cannot be used to sign into Apple's websites as Raj.
- **Team API key:** An Admin can assign a role to it. Apple's documentation says Team keys can reach all apps in the account, with their API actions limited by the role. This is also broader in app scope, so it is not the narrowest choice for this one app.

This answers the “is it just for this app?” question: **the key is not app-specific.** The created Team key can reach all apps in this Apple team, while its Developer role limits the kinds of actions it can perform. Apple lists Developer as a role that can upload app binaries. The local uploader will be configured for Learn About Jainism's app ID, but that does not change the key's wider team scope. The key can be revoked in App Store Connect if it is no longer needed. Apple documents key types and permissions in its [API-key guide](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api) and [role guide](https://developer.apple.com/help/app-store-connect/reference/account-management/role-permissions/).

### Important: Apple's terms affect hosted signing and submission

App Store Connect's Account Holder accepted the API access terms and Apple approved access on December 2, 2026. A Team API key named **Jainism Local Uploader** was created with the **Developer** role. It is team-wide in app scope, not limited to this app, but role-limited to Developer actions. Apple lists this role as able to upload app binaries. The secret `.p8` file is stored at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8` on the owner's computer; its folder and file permissions were restricted to the owner, Windows SYSTEM, and local administrators. The key was used to upload build 4 directly to Apple's Build Upload API. Apple's upload state is **COMPLETE** and the build is **VALID**.

The API key is not configured in Expo and should stay local. You chose to use the AI tool as a locally directed helper, like a script, and explicitly instructed the build 4 upload. Apple's agreement language and its application to this particular AI-assisted workflow have not been confirmed by Apple. The existing distribution certificate and profile remain stored in Expo; leave them in place. Apple reports the upload as **COMPLETE** and the build as **VALID**; public App Store review has not been submitted.

The local uploader at `scripts/apple-upload-build.mjs` used the `.p8` on this computer to create a short-lived token and send the IPA directly to Apple. It did not send the key to Expo or include it in the app. The command was executed only after the Account Holder explicitly told the tool to proceed. It now checks for an existing upload before starting a new one. Xcode Cloud remains an Apple-owned build/sign route if a new build is needed; its initial workflow requires Xcode on a Mac and a stable checked-in iOS project.

Apple also allows an Account Holder or Admin to invite an additional App Store Connect user. An invitation sent to `rajdmehta09@gmail.com` is a **user-access invitation**, not an API key and not an Expo invitation. It is currently pending. The App Store Connect Users page shows that user as **Developer** with **All Apps** access. That means the invitation is not currently limited to just Learn About Jainism; if another app is later added to this Apple account, “All Apps” would cover that app too. Apple says an individual-program account can add App Store Connect users without making them members of the Apple Developer Program team. If that email is accepted, its owner can use an existing Apple Account or create one during invitation activation. Apple invitations expire after three days.

Apple lists the **Developer** role as sufficient to upload builds. Apple defines a pending invitation as carrying its assigned role and app access. If you want the secondary account to be limited to Learn About Jainism, cancel this pending All Apps invitation and send a replacement with only that app selected; do not send a duplicate while this one is pending. The invite can be canceled, and Apple invitations expire after three days. We have not accepted, canceled, or edited it.

### What happens when a local uploader uses this API key?

The `.p8` file is the private part of this Team API key. Apple only makes it available to download once. The key ID and issuer ID are identifiers, not the private key. Think of the IDs as the account and key labels; the `.p8` is the proof that the uploader is allowed to act as that key. The local script creates a short-lived signed token and makes requests directly to Apple. It did not send the key to Expo and did not use it to sign the iPhone app. It uploaded build 4; Apple's upload state is **COMPLETE** and build state is **VALID**.

Apple can revoke the API key in Users and Access → Integrations. Revoking it stops future API calls made with that key; it does not delete an already-uploaded TestFlight build or remove an app from a device. The key is currently active and is not stored in Expo. If the separate invited Apple user is not wanted, its invitation/access is managed under Users and Access → People; that is separate from revoking any API key.

#### If the `.p8` file is lost or a key must be replaced

Apple gives you the `.p8` private file once when a key is created. Apple keeps the key ID and permission record, but not another downloadable copy of the private file. For this project, the key is local-only; it is not stored in Expo, and there is no need to upload it to Expo for the local Build Upload API route. Keep the file somewhere private and access-controlled. Do not put it in Git, a shared folder, or the app.

If the private file is lost and there is no usable secure backup, or if you think it was exposed, revoke this key in App Store Connect and create a replacement. A revoked key cannot be restored, and a replacement has a new `.p8` file and key ID. Team keys can have multiple active keys, though each Team key still spans all apps. A future API request using a revoked key will fail. Existing uploaded builds are not removed by revoking the credential. [Apple's API-key rules](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/) explain these rules.

The key was created from the Account Holder's App Store Connect team. Its Developer role is narrower than the Account Holder role, but its team app scope is still all apps. Apple has not given a written interpretation of the Service Provider clauses for this AI-assisted local workflow or the EAS-signed build. If Apple says a future build should use Xcode Cloud, the local key may not be needed for uploading because Xcode Cloud can send its build to TestFlight itself.

Expo can also manage the platform signing credentials:

- **iOS** uses an Apple distribution certificate and provisioning profile.
- **Android** uses an Android upload keystore. Google Play creates and manages the app-signing key after the first upload.
- **Play uploads** may require a restricted Google Play service-account JSON credential. If needed, store it through Expo's protected credential service and grant only the app-upload permissions the account needs.

Never commit `.p8`, `.jks`, `.keystore`, `GoogleService-Info.plist`, `google-services.json`, service-account JSON, `credentials.json`, or account passwords. The root `.gitignore` excludes common key files.

No Firebase, Google OAuth, push notification, location, camera, microphone, or contacts credential is currently required. Website Google login is not included in the mobile app.

### Upload access and TestFlight testers are different

An App Store Connect Developer user is an Apple account with store-management permissions; it is not a tester-only role. Do not give someone a Developer role just to let them try the app. An API key, if connected to an upload tool, is for that tool's authorized API actions; the uploader does not need to sign into Expo or the iPhone/iPad for testing. The current key is not connected to Expo.

The Account Holder's existing Apple Account can be added to an internal TestFlight group, then used in the TestFlight app on the owner's iPhone. External testers do not need App Store Connect accounts or developer permissions: add their email addresses to an external TestFlight group and they accept the invitation in TestFlight on their own device. Apple must review the first build before it can be shared with external testers. The owner can use the iPad's Apple Account as an external tester too; it does not need to match the upload account.

## Current release status (December 2, 2026)

- Expo has the Android upload key and the Apple distribution certificate and App Store provisioning profile. The Apple signing credentials are for `com.learnaboutjainism.app`, belong to team `UGTZZ4DQJW`, and expire December 1, 2027. Apple's agreement has restrictions about a Service Provider submitting an app or using TestFlight, and about transferring distribution certificates to a Service Provider. You explained that this is an AI-assisted action you direct as you would a local script. Build 4 was uploaded through a local script directly to Apple; Apple has not given a written interpretation of the agreement or its application to this workflow and EAS signing arrangement. Keep the existing credentials in place. A separate App Store Connect API key named **Jainism Local Uploader** was created with the **Developer** role. It can access all apps in the team, but only perform actions allowed to that role. Key ID `366S8QRPY3`; issuer ID `b6d5da9b-7118-4e78-987a-edf9ef868bf8`. Its `.p8` file is at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8`, outside Git, and has not been given to Expo. Apple reports build 4's upload as **COMPLETE** and the build as **VALID**. The primary Apple user `raj.dmehta292@gmail.com` is Account Holder and Admin with All Apps access. A separate invitation to `rajdmehta09@gmail.com` is pending with the Developer role and All Apps access; it is not an Expo invitation. Xcode Cloud has not been configured.
- The [Android production build](https://expo.dev/accounts/djmehta-team/projects/learn-about-jainism/builds/a1f2e186-e60a-40a4-b9de-caf7d8d689ac) succeeded: version 1.0.0, build 5. The Android App Bundle was downloaded and its bundled feedback link was checked.
- The [iOS production build](https://expo.dev/accounts/djmehta-team/projects/learn-about-jainism/builds/3d8a976e-66fd-4e61-8d80-34e79d1fe1bd) succeeded: version 1.0.0, build 4. The app bundle contains the website feedback link. Its IPA was downloaded to `%LOCALAPPDATA%\LearnAboutJainism\Builds\LearnAboutJainism-1.0.0-build-4.ipa` and uploaded to Apple on December 2, 2026. Apple's upload state is **COMPLETE**, its app-build state is **VALID**, and it is assigned to the internal TestFlight group **Family**. Raj's tester status is **INSTALLED**.
- The App Store Connect app record exists as app `6841794856`; Apple's general App Store Connect Terms of Service and API-access terms were accepted, and API access was approved. Its first iOS version remains in “Prepare for Submission.” The privacy policy and deletion-choice links are saved. The App Privacy draft lists linked Product Interaction and Coarse Location, used for App Functionality only, with no tracking; it is saved but not published. The App Review name, email, and phone are saved privately for Apple reviewers. Build 4's upload is **COMPLETE** and the build is **VALID**. TestFlight beta information is saved, and the external **Family and Friends** group has build 4 and two tester records. Build 4 is **Waiting for Review** for external testing. The group has automatic tester notifications enabled; App Store Connect shows **No Builds Available** while review is pending. The owner's Edge session is signed in to App Store Connect as the Account Holder. Apple has not given a written interpretation of the EAS signing arrangement; Xcode Cloud is a future option if a new Apple-side build is needed.
- The Google Play app record exists as app `4975828122651721183`. Its creation declarations were confirmed, the privacy-policy URL is saved, and the no-sign-in, no-ads, non-government, no-financial-features, and no-health-features answers are saved.
- Android build 5 is now the only App Bundle in the unpublished Google Play internal-testing draft; build 4 was removed from that draft. The release is named “Internal QA build 5 (1.0.0)” and includes test instructions. It has not been published, and Play says it will not reach users until testers are selected. Google Play's Data safety form is saved and its preview reports encrypted in-transit requests, no data sharing, approximate location and app interactions collected, and the live deletion URL. The Play dashboard shows 11 of 12 setup items complete; the default store listing still needs native screenshots. The Data safety form and store listing have not been sent for review. iOS build 4 is **VALID** and installed for the Account Holder's internal TestFlight testing; no store listing has been submitted for review. The Apple Team API key exists and remains local; no Google Play service-account key has been created.
- Apple has a saved English listing draft with the name, subtitle, description, keywords, promotional text, support and marketing URLs, Education and Reference categories, and a calculated 13+ age rating. The rating answers mark age controls, user content, ads, medical advice, sexual depictions, and gambling as absent; limited text references to mature or historical topics are marked infrequent.
- Google Play has a saved English listing text draft, the Education category, a target age of 13–15, 16–17, and 18+, and the public support email `raj.dmehta292@gmail.com`. The listing still needs at least two phone screenshots. The 512 × 512 app icon and 1024 × 500 feature graphic are saved in the listing and in `apps/mobile/assets/store/`.
- Store screenshots still need to be captured while the final builds run on iOS and Android devices. No Android emulator or connected-device tooling is configured on the development computer, and the app's browser preview is not a supported target because of its native SQLite dependency.
- Apple copyright is listed as `2026 Raj Dharmesh Mehta`, and the owner has confirmed that the app has rights to its content and images. The App Review contact name, email, and phone have been saved privately in App Store Connect. Google Play's IARC questionnaire was submitted on December 2, 2026 using the verified account email after the owner approved the IARC terms. The displayed ratings are Brazil All ages, North America Everyone 10+, Europe PEGI 3, Germany USK 6+, and IARC Generic 3+ (with country-specific ratings also shown in Play Console).
- Google Play's required setup now shows 11 of 12 items complete; the remaining item is the default store listing, which needs native Android screenshots. The app-level Trader declaration is saved to match the developer account's existing Trader status. The personal developer account is required to run a closed test with at least 12 continuously opted-in testers for 14 days before applying for production access; the console showed zero opted-in testers when checked. Production access and store review remain pending.

The Apple version page also displays two warnings for China mainland distribution: a security-assessment filing and an AI-generated-content services declaration. These requirements apply if the app is made available in mainland China. Do not claim either filing is complete; resolve availability or complete the filings before releasing there.

### Owner actions still needed before a public release

| Item | What is needed |
| --- | --- |
| Apple build and TestFlight path | Build 4 is **VALID** and assigned to the internal **Family** group; Raj's tester status is **INSTALLED**. Open TestFlight on the iPhone signed into `raj.dmehta292@gmail.com` to launch it. Do not upload build 4 again or remove the existing credentials from Expo. |
| External TestFlight beta | The **Family and Friends** external group is set up with beta information, build 4, and the two requested tester records. Build 4 is **Waiting for Review**. App Store Connect currently says **No Builds Available** for the testers until Apple approves the external beta. Automatic tester notifications are enabled. Check this group in TestFlight after review completes; the testers' email addresses are intentionally not recorded in Git. |
| Apple agreement question | Apple has not provided a written interpretation of how its Service Provider clauses apply to this AI-assisted local workflow and the EAS signing setup. Contact Apple Developer Support if you want Apple's interpretation before a future build or distribution step. |
| Apple EU trader status | Complete Apple's separate EU trader declaration and decide which contact details may be shown publicly. The phone saved for App Review is private and is not approved for public display. |
| Store screenshots | Capture the real app while it runs on an iPhone or Mac with iOS Simulator, plus an Android phone or emulator. Apple requires at least one screenshot for an iPhone with Dynamic Island and, because this app supports iPad, at least one screenshot from a 13-inch iPad. Google Play requires 2–8 Android phone screenshots. Upload them to each listing. See [Apple's screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) and [Google Play's screenshot requirements](https://support.google.com/googleplay/android-developer/answer/9866151). This Windows computer has no Android emulator configured, and no iPhone, iPad, or Mac is connected here. |
| Google Play closed test | Recruit at least 12 testers, add their Google Group or email list, and have all 12 opt in and remain opted in for 14 consecutive days before applying for production access. |
| China mainland availability | Decide whether to complete Apple's security-assessment and AI-generated-content filings or leave China mainland unavailable. |

The builds and listing drafts are ready for these final inputs. Uploading a build does not publish it; Apple and Google still review the completed listing and app separately.

## Build and test using Expo

1. Sign in to Expo from the app folder with `npx eas-cli@latest login`.
2. Create/link the Expo project once with `npx eas-cli@latest project:init` and verify the project belongs to `djmehta-team`.
3. Use Expo Go to preview the JavaScript app on a phone if desired; this does not create a store-signed iOS build.
4. Continue Android preview and production builds with Expo as documented below; the current Apple signing question does not affect Android.
5. Build 4 is available to the internal **Family** group, and Raj's tester status is **INSTALLED**. Open TestFlight on the iPhone signed into `raj.dmehta292@gmail.com` to launch it. The external **Family and Friends** group has two tester records and is waiting for Apple beta review; automatic notifications are enabled. Do not run the uploader again for this build or remove the existing Expo credentials.
6. If Apple approves the Expo workflow, use the EAS preview/production commands. If Apple says the third-party signing route is not permitted, use Xcode Cloud for iOS; the repository will need a stable generated iOS project and a first-time Xcode Cloud setup on a Mac.

Expo cloud builds work from Windows and do not require the owner to own a Mac. Build 4 has been uploaded and processed successfully. Internal iPhone testing is available; external testing is waiting for Apple's beta review. Testing on real iOS and Android devices is still needed before public release.

## Apple App Store

The Apple Developer Program membership is active. App Store Connect has a **Learn About Jainism** app record (`6841794856`) using bundle ID `com.learnaboutjainism.app`. The Account Holder accepted the App Store Connect API terms; Apple approved access and a Team key named **Jainism Local Uploader** was created with the **Developer** role. Its private file remains outside the repository at `%LOCALAPPDATA%\LearnAboutJainism\AppleKeys\AuthKey_366S8QRPY3.p8`, and has not been given to Expo. Build 4 was uploaded directly to Apple from this computer with the local script; Apple's upload state is **COMPLETE** and the app build is **VALID**. The first version is in “Prepare for Submission.” Its listing, age/category, copyright, content-rights answers, and privacy disclosures are saved. The App Privacy draft lists IP-derived coarse location and article requests as product interaction, linked to the reader, used for app functionality only, and not for tracking. The privacy policy and data-rights links are saved, and the deletion section is live at <https://learnaboutjainism.com/en/privacy#delete-mobile-data>. Store screenshots are still missing. The App Review contact name, email, and phone are saved privately for Apple reviewers. App Store Connect is signed in on the owner's Edge browser. Xcode Cloud remains a possible Apple-owned build-and-sign option for a future build.

The App Store Connect Apps page also warns that Apple trader status must be provided before distribution in the European Union. No Apple EU trader declaration or public trader-contact details have been submitted. The Play Console Trader choice and its public-contact approval apply to Google Play; Apple's EU declaration is separate. The phone number saved above is for Apple's private App Review contact and is not approved for public display. Resolve Apple's trader declaration and the app's country availability before submitting the version.

For TestFlight, the Test Information page has the beta description, feedback email, marketing URL, privacy-policy URL, and build-specific test instructions. The internal **Family** group remains available to Raj, whose tester state is **INSTALLED**. The external **Family and Friends** group has build 4 and the two requested tester records. Build 4 is **Waiting for Review** for external testing. App Store Connect shows **No Builds Available** while the beta review is pending; automatic notifications are enabled so Apple can notify the testers after approval. The testers' addresses are kept out of repository documentation.

### How the external testers install the app

The two people in the external group do not need App Store Connect accounts or developer permissions. They need an iPhone or iPad that can run iOS/iPadOS 16.4 or later and an Apple Account on the device. Apple says the invitation email address can be different from the Apple Account used on the device.

1. Wait for Apple's TestFlight App Review to approve build 4. Its current status is **Waiting for Review**; the testers currently see **No Builds Available**.
2. After approval, Apple will email the two invited testers because **Automatically notify testers** was selected when the build was submitted.
3. On each device, install **TestFlight** from the App Store if it is not already installed. Open the invitation email on that iPhone or iPad, tap **View in TestFlight** (or the invitation link), and accept the invitation.
4. In TestFlight, tap **Install** next to Learn About Jainism. After installation finishes, tap **Open** to launch the beta.
5. To send feedback, open the app's page in TestFlight and use **Send Beta Feedback**. Include the device model, iOS/iPadOS version, and what happened; do not include passwords or other private information.

If Apple approves the build but automatic notification does not arrive, open **App Store Connect → Learn About Jainism → TestFlight → iOS Builds**, find build 4, and choose **Notify Testers**. Apple says that sends the invitation notification to the testers. The invitation email can go to an address that is not the Apple Account signed into the device.

1. Open TestFlight on the iPhone signed into `raj.dmehta292@gmail.com`. Build 4 is valid, assigned to the internal group, and the Account Holder is installed as a tester.
2. Wait for Apple to finish beta review of build 4. Automatic notifications are enabled for the two testers added to **Family and Friends**; App Store Connect currently says the group has **No Builds Available**. Once approved, follow the [tester install steps](#how-the-external-testers-install-the-app) and confirm they can install it.
3. Test the build on the available iPhone and iPad; record issues before preparing another build.
4. If a new iOS build is needed later, ask Apple for written guidance about signing first. Xcode Cloud may be an Apple-owned alternative; its first workflow requires one-time access to a Mac with Xcode.
5. Review the saved app name, subtitle, description, category, support URL, privacy policy URL, copyright, age rating, and required screenshots.
6. Review the saved App Privacy draft against the final app and deployed privacy page, then publish the privacy label. Saved topics and reading progress stay on-device; sampled article request records are handled by Cloudflare.
7. Resolve Apple's separate EU trader-status declaration and country availability. Keep the private App Review contact separate from any public trader details.
8. Add screenshots captured from the app in use, submit the version for App Review, and choose the release option after Apple approves it.

An uploaded TestFlight build is not automatically public. App Store Connect requires complete metadata, a selected build, and a separate review submission.

### iPhone and iPad testing without buying a large iPad

This project uses Expo SDK 58, whose minimum iOS/iPadOS version is 16.4. The 2018 entry-level iPad is the iPad (6th generation); Apple says it supports iPadOS 17, and the current TestFlight app requires iPadOS 16.0 or later. So that iPad can install TestFlight and check this app if Settings > General > About confirms the 6th generation and Software Update shows iPadOS 16.4 or later. It is useful for testing the iPad layout, but it cannot test the iPhone-sized layout. The owner can test the iPhone app on an iPhone signed into the Account Holder's Apple Account; neither device needs to be a Mac.

Because `supportsTablet` is enabled in `apps/mobile/app.json`, Apple's current App Store screenshot rules require at least one 13-inch iPad screenshot before App Review. That is a store asset requirement, not a hardware purchase requirement. Expo Simulators can run a 13-inch iPad remotely, but this project's current Expo plan check reports that remote simulator access is unavailable. The repository is public, so a standard GitHub-hosted macOS runner is another route: it can run a 13-inch iPad Simulator and save the screenshot as a build artifact without a Mac purchase; standard GitHub-hosted runners are free for public repositories. That capture workflow still needs to be added. This screenshot is required for App Store review, not for the first TestFlight upload. The existing iPad can be used for real-device testing. Build 4 is now valid and ready for testing.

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

The app stores reading-list IDs and cached articles on the device and does not synchronize them to a reader account. It needs internet access to fetch articles. It does not ask for location, camera, microphone, contacts, or notification access and includes no advertising or analytics SDK. Cloudflare's default sampled traffic analytics are separate from an analytics SDK installed in the app.

### Store privacy answers: what is known and what still needs checking

Use this inventory before filling out App Store Connect's App Privacy or Google Play's Data safety form. These forms describe what the shipped app and its code actually do; the app owner is responsible for accurate answers.

- **Saved topics, reading progress, and cached article text:** stored only on the phone. The app does not upload or sync them. Data that stays on-device is not “collected” under Apple's or Google's published definitions.
- **Article requests:** the app fetches public articles from `learnaboutjainism.com` over HTTPS, using `/api/topics/{topic_id}` and an optional `/api/content/{topic_id}` request. The request path contains the topic identifier being opened. The mobile dependency tree has no advertising or analytics SDK. The Pages Function used for `/api/content/{topic_id}` does not add request headers to its own logs; Cloudflare's network analytics are a separate layer.
- **Cloudflare retention, checked December 1, 2026:** the domain is on Cloudflare's Free plan. In the signed-in dashboard, the HTTP Requests dataset showed sampled request records with source IP address, country, request path, timestamp, and response status. Cloudflare's current dataset guide says sampled HTTP requests are available on all plans and retained for **at least 31 days**; the records can omit individual requests, and available fields and exact retention depend on the plan. Cloudflare Pages Function logs are real-time only and are not stored. The separate legacy Logpull raw-log retention setting is off by default, but that does not disable the sampled HTTP request analytics visible in the dashboard. A Cloudflare API call to read that Logpull setting was not authorized, so no claim is made that raw Logpull logs are enabled. See [Cloudflare's dataset and retention table](https://developers.cloudflare.com/observability/logs/datasets/), [Pages Function logging limits](https://developers.cloudflare.com/pages/functions/debugging-and-logging/), and [Logpull retention setting](https://developers.cloudflare.com/logs/logpull/enabling-log-retention/).
- **Why Apple calls this App Functionality, not Analytics:** Apple's word “Analytics” is a defined purpose: using data to evaluate reader behavior, measure audience characteristics, or plan product features. The app has no analytics SDK, and the published privacy policy says Cloudflare request records are used to serve and protect the site and investigate service problems. Cloudflare's dashboard name “HTTP request analytics” does not by itself mean the app owner uses the data to study reader behavior. Therefore the saved Apple draft marks Coarse Location and Product Interaction as linked and used for App Functionality only. If the owner begins studying topic popularity or audience behavior from these logs, add Analytics to the Apple disclosure and update the policy.
- **Recommended store privacy declarations for this build:** do not select “no data collected.” For Apple, disclose IP-derived **Coarse Location** and the requested article as **Product Interaction**; mark both linked because retained request records contain an IP address and topic path. Do not mark Tracking: the app has no advertising identifier, ad network, cross-company profile, or data-broker sharing. Do not mark **Sensitive Info** for religious beliefs: this app records which public topic endpoint was requested, not a user-stated belief, and the request can be for study, teaching, or research. That is an interpretation of Apple's data-type definitions; treat the path as sensitive in practice and keep the retention disclosure clear. For Google Play, disclose **Approximate location** (Google explicitly includes location inferred from an IP address) and **App interactions** for article requests. Declare collection because the logs are retained beyond the time needed to answer the request. Do not declare sharing if Cloudflare is processing these requests as the site's hosting/service provider under its service terms; Google excludes service-provider transfers from “sharing.” Mark the requests as required for online article loading, encrypted in transit, and used for app functionality and security/troubleshooting. Do not claim reading progress or saved topics are collected: those remain only on the phone. See [Apple's privacy data types and IP guidance](https://developer.apple.com/app-store/app-privacy-details/) and [Google Play's Data safety definitions](https://support.google.com/googleplay/android-developer/answer/10787469).
- **Required links and forms:** Apple requires a public privacy-policy URL and privacy answers for the app. Google requires a Data safety form and privacy-policy link for apps on closed, open, or production tracks, even when the app collects no user data. An app released only on internal testing is exempt from Google's Data safety section.

For this app, the privacy-policy page is <https://learnaboutjainism.com/en/privacy>. The production page explains that Cloudflare receives the request IP and article path, displays sampled request analytics in the owner dashboard for at least 31 days, and may omit individual requests. It also has a `#delete-mobile-data` section explaining how to clear local app data and what can be requested about provider-held logs. The Apple App Privacy and Play Data safety disclosures were checked against this behavior and saved in their consoles. Revisit the policy and store answers if the hosting plan, logging configuration, app permissions, or data transfers change.

The app's privacy policy section is on the website's English privacy page, and its deletion instructions are live in production. If the app later adds account login, analytics, ads, push alerts, or another data-sharing service, update the app, privacy page, App Privacy answers, Play Data safety form, and this checklist before releasing the change.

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
