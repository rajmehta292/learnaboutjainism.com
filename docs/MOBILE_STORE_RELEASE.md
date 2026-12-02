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

## What keys does this app need?

The app fetches public content over HTTPS and does not need an API key. Do not add a private key to `EXPO_PUBLIC_*`; anything included in an app build can be read from the app.

Expo can manage the signing credentials needed to install and distribute the app:

- **iOS** uses an Apple distribution certificate and provisioning profile.
- **Android** uses an Android upload keystore. Google Play creates and manages the app-signing key after the first upload.
- **Play uploads** may require a restricted Google Play service-account JSON credential. If needed, store it through Expo's protected credential service and grant only the app-upload permissions the account needs.
- **App Store Connect uploads** can use an API key through Expo Submit. Team keys can access all apps. Individual keys are supported for uploads, but inherit the user's role and app access; Apple does not restrict an individual key to one app. The signed-in Apple user is the Account Holder with all-app access, so a key for this user would carry broad App Store Connect access. The safer setup is an individual key belonging to a separate Developer user whose access is limited to this app. No upload key has been created. Do not generate or upload a key for the Account Holder unless the owner explicitly approves that exact access at the time. Store an approved `.p8` private key only in Expo's encrypted credential storage and revoke it when it is no longer needed.

Never commit `.p8`, `.jks`, `.keystore`, `GoogleService-Info.plist`, `google-services.json`, service-account JSON, `credentials.json`, or account passwords. The root `.gitignore` excludes common key files.

No Firebase, Google OAuth, push notification, location, camera, microphone, or contacts credential is currently required. Website Google login is not included in the mobile app.

## Current release status (December 2, 2026)

- Expo has the Android upload key and the Apple distribution certificate and App Store provisioning profile. The Apple credentials are for `com.learnaboutjainism.app`, belong to team `UGTZZ4DQJW`, and expire December 1, 2027. No App Store Connect API key was created. The currently signed-in Apple account is the Account Holder with access to all apps; an individual key for that account would have broad account access, so its creation and transfer to Expo needs explicit approval.
- The [Android production build](https://expo.dev/accounts/djmehta-team/projects/learn-about-jainism/builds/a1f2e186-e60a-40a4-b9de-caf7d8d689ac) succeeded: version 1.0.0, build 5. The Android App Bundle was downloaded and its bundled feedback link was checked.
- The [iOS production build](https://expo.dev/accounts/djmehta-team/projects/learn-about-jainism/builds/3d8a976e-66fd-4e61-8d80-34e79d1fe1bd) succeeded: version 1.0.0, build 4. The app bundle contains the website feedback link.
- The App Store Connect app record exists as app `6841794856`; Apple’s Terms of Service were accepted. Its first iOS version remains in “Prepare for Submission.” The privacy policy and deletion-choice links are saved. The App Privacy draft lists linked Product Interaction and Coarse Location, used for App Functionality only, with no tracking; it is saved but not published. The owner has signed in to App Store Connect in Edge and the App Review name, email, and phone are saved privately for Apple reviewers. The iOS build still needs an App Store Connect upload credential before it can be sent to TestFlight.
- The Google Play app record exists as app `4975828122651721183`. Its creation declarations were confirmed, the privacy-policy URL is saved, and the no-sign-in, no-ads, non-government, no-financial-features, and no-health-features answers are saved.
- Android build 5 is now the only App Bundle in the unpublished Google Play internal-testing draft; build 4 was removed from that draft. The release is named “Internal QA build 5 (1.0.0)” and includes test instructions. It has not been published, and Play says it will not reach users until testers are selected. Google Play's Data safety form is saved and its preview reports encrypted in-transit requests, no data sharing, approximate location and app interactions collected, and the live deletion URL. The Play dashboard shows 11 of 12 setup items complete; the default store listing still needs native screenshots. The Data safety form and store listing have not been sent for review. No iOS build has been uploaded to App Store Connect, and neither store listing has been submitted for review. Neither an App Store Connect API key nor a Google Play service-account key has been created.
- Apple has a saved English listing draft with the name, subtitle, description, keywords, promotional text, support and marketing URLs, Education and Reference categories, and a calculated 13+ age rating. The rating answers mark age controls, user content, ads, medical advice, sexual depictions, and gambling as absent; limited text references to mature or historical topics are marked infrequent.
- Google Play has a saved English listing text draft, the Education category, a target age of 13–15, 16–17, and 18+, and the public support email `raj.dmehta292@gmail.com`. The listing still needs at least two phone screenshots. The 512 × 512 app icon and 1024 × 500 feature graphic are saved in the listing and in `apps/mobile/assets/store/`.
- Store screenshots still need to be captured while the final builds run on iOS and Android devices. No Android emulator or connected-device tooling is configured on the development computer, and the app's browser preview is not a supported target because of its native SQLite dependency.
- Apple copyright is listed as `2026 Raj Dharmesh Mehta`, and the owner has confirmed that the app has rights to its content and images. The App Review contact name, email, and phone have been saved privately in App Store Connect. Google Play's IARC questionnaire was submitted on December 2, 2026 using the verified account email after the owner approved the IARC terms. The displayed ratings are Brazil All ages, North America Everyone 10+, Europe PEGI 3, Germany USK 6+, and IARC Generic 3+ (with country-specific ratings also shown in Play Console).
- Google Play's required setup now shows 11 of 12 items complete; the remaining item is the default store listing, which needs native Android screenshots. The app-level Trader declaration is saved to match the developer account's existing Trader status. The personal developer account is required to run a closed test with at least 12 continuously opted-in testers for 14 days before applying for production access; the console showed zero opted-in testers when checked. Production access and store review remain pending.

The Apple version page also displays two warnings for China mainland distribution: a security-assessment filing and an AI-generated-content services declaration. These requirements apply if the app is made available in mainland China. Do not claim either filing is complete; resolve availability or complete the filings before releasing there.

### Owner actions still needed before a public release

| Item | What is needed |
| --- | --- |
| Apple upload access | Approve an upload key for the current Account Holder, or add a separate App Store Connect Developer user limited to this app and use that user's individual key. The current Account Holder key would access all apps. |
| Apple EU trader status | Complete Apple's separate EU trader declaration and decide which contact details may be shown publicly. The phone saved for App Review is private and is not approved for public display. |
| Store screenshots | Capture the real app while it runs on an iPhone or Mac with iOS Simulator, plus an Android phone or emulator. Apple requires at least one screenshot for an iPhone with Dynamic Island and, because this app supports iPad, at least one screenshot from a 13-inch iPad. Google Play requires 2–8 Android phone screenshots. Upload them to each listing. See [Apple's screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) and [Google Play's screenshot requirements](https://support.google.com/googleplay/android-developer/answer/9866151). This Windows computer has no Android emulator configured, and no iPhone, iPad, or Mac is connected here. |
| Google Play closed test | Recruit at least 12 testers, add their Google Group or email list, and have all 12 opt in and remain opted in for 14 consecutive days before applying for production access. |
| China mainland availability | Decide whether to complete Apple's security-assessment and AI-generated-content filings or leave China mainland unavailable. |

The builds and listing drafts are ready for these final inputs. Uploading a build does not publish it; Apple and Google still review the completed listing and app separately.

## Build and test using Expo

1. Sign in to Expo from the app folder with `npx eas-cli@latest login`.
2. Create/link the Expo project once with `npx eas-cli@latest project:init` and verify the project belongs to `djmehta-team`.
3. Let Expo create or connect the iOS and Android signing credentials. Keep them in Expo's secure credential storage.
4. Create a preview build with `npx eas-cli@latest build --platform all --profile preview`.
5. Install the iOS preview through TestFlight or an internal build, and install the Android preview through Play's internal testing track. Confirm article loading, offline cache, reading-list persistence, and display on small and large screens.
6. Make any corrections, then build the production binaries with `npm run mobile:build:ios` and `npm run mobile:build:android`.

Cloud builds work from Windows; a local Mac is not required for Expo's cloud iOS build. Testing on real iOS and Android devices is still needed before release.

## Apple App Store

The Apple Developer Program membership is active. App Store Connect has a **Learn About Jainism** app record (`6841794856`) using bundle ID `com.learnaboutjainism.app`. Apple’s account Terms of Service were accepted. The first version is in “Prepare for Submission.” Its listing, age/category, copyright, content-rights answers, and privacy disclosures are saved. The App Privacy draft lists IP-derived coarse location and article requests as product interaction, linked to the reader, used for app functionality only, and not for tracking. The privacy policy and data-rights links are saved, and the deletion section is live at <https://learnaboutjainism.com/en/privacy#delete-mobile-data>. iOS build 4 is ready but has not been uploaded; screenshots are also missing. The App Review contact name, email, and phone are saved privately for Apple reviewers. App Store Connect is signed in on the owner's Edge browser. The iOS submission profile is configured with the existing App Store Connect app ID; uploading still requires a secure App Store Connect API credential.

The App Store Connect Apps page also warns that Apple trader status must be provided before distribution in the European Union. No Apple EU trader declaration or public trader-contact details have been submitted. The Play Console Trader choice and its public-contact approval apply to Google Play; Apple's EU declaration is separate. The phone number saved above is for Apple's private App Review contact and is not approved for public display. Resolve Apple's trader declaration and the app's country availability before submitting the version.

1. Review the saved app name, subtitle, description, category, support URL, privacy policy URL, copyright, age rating, and required screenshots.
2. Review the saved App Privacy draft against the final app and deployed privacy page, then publish the privacy label. Saved topics and reading progress stay on-device; sampled article request records are handled by Cloudflare.
3. Resolve Apple's separate EU trader-status declaration and country availability. Keep the private App Review contact separate from any public trader details.
4. The App Review contact details are already saved privately in App Store Connect. They are for Apple's reviewers and are separate from the public support email.
5. Set up an App Store Connect upload credential in Expo's secure credential storage, then upload the iOS production build (version 1.0.0, build 4). It will first appear in TestFlight after Apple processes it.
6. Install and review it on an iPhone or iPad, or run it in Apple's iOS Simulator on a Mac. Add screenshots captured from the app in use, then submit the version for App Review.
7. Choose the release option and make the app available after approval.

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
- [Expo environment variables](https://docs.expo.dev/eas/environment-variables/)
- [Apple: app privacy details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple: manage app privacy in App Store Connect](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)
- [Apple: App Store Connect API key types and permissions](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/)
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
