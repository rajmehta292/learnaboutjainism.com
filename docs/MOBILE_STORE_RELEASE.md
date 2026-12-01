# Mobile app: build and store release

This checklist is written for a project owner who is new to app publishing. It covers the steps an app developer needs to prepare; Apple and Google make the final store decisions.

## Before publishing

- [ ] Read [the mobile app guide](../apps/mobile/README.md).
- [x] Deploy the website's `/api/topics/{topic_id}` static route to the Cloudflare Pages production branch and verify `https://learnaboutjainism.com/api/topics/D01.T001` returns JSON. Verified on December 1, 2026: the endpoint returned topic `D01.T001` with `success: true`. Pages builds from the GitHub `main` branch for production; other branches create previews.
- [ ] Confirm the permanent app identifiers in `apps/mobile/app.json`: `com.learnaboutjainism.app` for both iOS and Android. Store identifiers are difficult or impossible to change after a record is created.
- [ ] Use Expo account `djmehta-team` as the owner of the Expo project.
- [ ] Confirm the listing name, support contact, privacy page, and public screenshots. The privacy policy URL is <https://learnaboutjainism.com/en/privacy>.
- [ ] Review the article-status note and the App Store / Play listing text so draft content is not described as fully reviewed.
- [ ] Confirm the privacy answers against the final build and its hosting behavior.

## What keys does this app need?

The app fetches public content over HTTPS and does not need an API key. Do not add a private key to `EXPO_PUBLIC_*`; anything included in an app build can be read from the app.

Expo can manage the signing credentials needed to install and distribute the app:

- **iOS** uses an Apple distribution certificate and provisioning profile.
- **Android** uses an Android upload keystore. Google Play creates and manages the app-signing key after the first upload.
- **Play uploads** may require a restricted Google Play service-account JSON credential. If needed, store it through Expo's protected credential service and grant only the app-upload permissions the account needs.
- **App Store Connect API key** setup can be managed through Expo's submission flow if needed. Keep the key in Expo's credential storage and grant only app-management permissions.

Never commit `.p8`, `.jks`, `.keystore`, `GoogleService-Info.plist`, `google-services.json`, service-account JSON, `credentials.json`, or account passwords. The root `.gitignore` excludes common key files.

No Firebase, Google OAuth, push notification, location, camera, microphone, or contacts credential is currently required. Website Google login is not included in the mobile app.

## Build and test using Expo

1. Sign in to Expo from the app folder with `npx eas-cli@latest login`.
2. Create/link the Expo project once with `npx eas-cli@latest project:init` and verify the project belongs to `djmehta-team`.
3. Let Expo create or connect the iOS and Android signing credentials. Keep them in Expo's secure credential storage.
4. Create a preview build with `npx eas-cli@latest build --platform all --profile preview`.
5. Install the iOS preview through TestFlight or an internal build, and install the Android preview through Play's internal testing track. Confirm article loading, offline cache, reading-list persistence, and display on small and large screens.
6. Make any corrections, then build the production binaries with `npm run mobile:build:ios` and `npm run mobile:build:android`.

Cloud builds work from Windows; a local Mac is not required for Expo's cloud iOS build. Testing on real iOS and Android devices is still needed before release.

## Apple App Store

The Apple Developer Program membership is active. No App Store Connect app record was present when accounts were checked on December 1, 2026.

1. Create the App Store Connect app record with the exact iOS bundle ID from `app.json`.
2. Add an app icon, description, category, support URL, privacy policy URL, age rating, and required screenshots.
3. Complete the App Privacy answers for this exact app build. Saved topics and reading progress are stored on-device; article requests go to the website. Include any handling by integrated libraries and the hosting provider in the decision.
4. Upload an iOS production build. It will first appear in TestFlight after Apple's processing.
5. Install it, review the listing, add the required device screenshots, then submit the version for App Review.
6. Choose the release option and make the app available after approval.

An uploaded TestFlight build is not automatically public. App Store Connect requires complete metadata, a selected build, and a separate review submission.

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

The signed-in Play Console account is a **personal** developer account. No app record was present when accounts were checked on December 1, 2026. Check the account's creation date before planning a public release. Google requires personal accounts created after November 13, 2023 to run a closed test with at least 12 testers opted in continuously for 14 days, then apply for production access.

1. Create the Play app using the exact Android package name from `app.json`.
2. Complete the listing, app access, ads, target audience, content rating, data safety, and privacy policy sections.
3. Upload the first Android App Bundle to internal testing. The configured Expo submit profile targets this track as a draft.
4. Install and review the app on Android devices. Fix issues and upload a new version if needed.
5. If the personal-account testing rule applies, recruit at least 12 testers and keep them opted in to the closed test for 14 continuous days. After that, answer Google's production-access questions.
6. Promote the approved build to production and submit it for Play review.

The internal and closed testing tracks are not public distribution. Public availability begins only after production access and Play review.

## Privacy and permissions

The app stores reading-list IDs and cached articles on the device and does not synchronize them to a reader account. The app needs internet access to fetch articles. It does not ask for location, camera, microphone, contacts, or notification access and includes no advertising or analytics SDK.

### Store privacy answers: what is known and what still needs checking

Use this inventory before filling out App Store Connect's App Privacy or Google Play's Data safety form. These forms describe what the shipped app and its code actually do; the app owner is responsible for accurate answers.

- **Saved topics, reading progress, and cached article text:** stored only on the phone. The app does not upload or sync them. Data that stays on-device is not “collected” under Apple's or Google's published definitions.
- **Article requests:** the app sends HTTPS requests to `learnaboutjainism.com` for public article content. A network request necessarily exposes connection information such as an IP address to the hosting network. The Cloudflare Pages project has no Cloudflare Web Analytics tag configured, and the mobile app has no analytics SDK. That does not by itself establish how Cloudflare processes or retains ordinary network and security metadata.
- **Before answering the forms:** check Cloudflare's current log, security, and retention settings and review the final dependency list. If a provider only uses request information transiently to serve the request, Apple's and Google's rules treat that differently from retaining it in accessible logs. Google also says ephemeral processing must be included in the form response even when it is not shown in the public Data safety section; transfers to a service provider acting on your instructions are not reported as “sharing.” Do not mark “no data collected” until this check is complete.
- **Required links and forms:** Apple requires a public privacy-policy URL and privacy answers for the app. Google requires a Data safety form and privacy-policy link for apps on closed, open, or production tracks, even when the app collects no user data. An app released only on internal testing is exempt from Google's Data safety section.

For this app, the privacy-policy page is <https://learnaboutjainism.com/en/privacy>. It explains on-device reading data and that the hosting provider may process ordinary technical request information. Revisit the policy and store answers if the app adds accounts, synchronization, analytics, advertising, or other data transfer.

The app's privacy policy section is on the website's English privacy page. If the app later adds account login, analytics, ads, push alerts, or another data-sharing service, update the app, privacy page, App Privacy answers, Play Data safety form, and this checklist before releasing the change.

## Official publishing references

- [Expo project creation](https://docs.expo.dev/get-started/create-a-project/)
- [Expo monorepos](https://docs.expo.dev/guides/monorepos/)
- [Build apps for app stores](https://docs.expo.dev/deploy/build-project/)
- [Submit apps to the stores](https://docs.expo.dev/deploy/submit-to-app-stores/)
- [Expo environment variables](https://docs.expo.dev/eas/environment-variables/)
- [Apple: app privacy details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple: manage app privacy in App Store Connect](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)
- [Apple: submit an app for review](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app)
- [Google Play: testing requirement for personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google Play: Data safety form requirements](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Cloudflare: GDPR and end-user request data](https://www.cloudflare.com/trust-hub/gdpr/)
