# Mobile store listing draft

This copy describes the current English-language app. Review it against the final build before using it in either store.

## Shared listing details

- **Name:** Learn About Jainism
- **Category:** Education
- **Privacy policy:** <https://learnaboutjainism.com/en/privacy>
- **Support URL:** <https://learnaboutjainism.com/en/feedback> (reports are added to the site's public GitHub issue tracker and review list)
- **Google Play support email:** `raj.dmehta292@gmail.com` (the account owner approved it for public display).
- **Categories:** Education on both stores; Apple also has Reference as a secondary category.
- **Audience:** Apple currently calculates a 13+ age rating from the answers below. Google Play's target age is set to 13–15, 16–17, and 18+.
- **App does not require an account.**
- **Content status:** The library is growing. Article depth and references vary by topic; use each article as a starting point and continue with reliable sources or a trusted Jain teacher.

## Apple App Store

- **Subtitle:** Explore Jain teachings
- **Promotional text:** Explore Jain ideas, texts, history, ethics, and living traditions at your own pace.
- **Description:**

  Learn About Jainism is a free English-language app for exploring Jain teachings, texts, ethics, history, practices, and living communities.

  **Find a place to begin**

  Choose a reading path, browse subject areas, or search for a Jain term or question.

  **Make learning your own**

  Save topics, mark reading complete, and reopen articles you have already loaded when offline.

  **Read with perspective**

  Jain communities include diverse traditions and viewpoints. Article depth and references vary by topic. Use each topic as a starting point and continue with reliable sources or a teacher you trust.

  Saved topics, reading progress, and cached articles are stored on this device. No account is required. When you open or refresh an article, the app connects to learnaboutjainism.com. Read the privacy policy for details.

- **Keywords:** Jainism, Jain, ahimsa, karma, philosophy, religion, texts, ethics, history, learning

## Google Play

- **Short description:** Explore Jain teachings, ethics, history, texts, and living traditions.
- **Full description:** Use the Apple description above, without the App Store-specific paragraphs about promotional text or keywords.

## App Review notes

The saved App Review notes explain that no account is needed and give Apple a short path through Study, Library expansion, saved/completed topics, offline reading, and the privacy link. These are reviewer instructions, not store-page copy.

## Still needed for the store forms

- App Store screenshots from the final iOS build and Play screenshots from the final Android build.
- Google Play icon and feature graphic are uploaded to the saved listing draft. Their editable source and PNG exports are in `apps/mobile/assets/store/`.
- The Google Play listing text is saved as a draft. Apple name, subtitle, description, keywords, promotional text, URLs, categories, and age rating are also saved in App Store Connect.
- Screenshots from the final app running on the target platforms: Apple requires at least one iPhone screenshot for an iPhone with Dynamic Island and, because `supportsTablet` is enabled, at least one 13-inch iPad screenshot. Google Play requires at least two Android phone screenshots.
- Apple App Review contact name, email, and phone are saved privately in App Store Connect; they are not the public support contact.
- Google Play Data safety and Apple App Privacy disclosures are saved as drafts. Play Console status was last checked December 2, 2026 and needs a fresh look before submission. Apple's draft marks the linked article request and IP-derived coarse location as used for App Functionality only, with no tracking; it has not been published. The production privacy policy is live, but its updated explanation of local reminders and Cloudflare Pages log behavior is only in the current branch. Cloudflare's sampled HTTP request records include IP/request metadata and are retained for at least 31 days on the verified plan. Reconcile the exact build and provider data before publishing final forms; see [the release checklist](MOBILE_STORE_RELEASE.md#privacy-and-permissions).
- Google's IARC questionnaire has been submitted with the owner's approval of the Terms of Use. The resulting ratings appear in Play Console; see [the release checklist](MOBILE_STORE_RELEASE.md#current-release-status-december-2-2026).
- At least 12 testers willing to join Google's closed test for 14 continuous days. The Play Console displays this production-access gate for this account.
- iOS build 1.0.0 (8) was uploaded directly from Windows using the local App Store Connect API key. Apple marked it **VALID** and assigned it to internal **Family** at 09:00 UTC on December 3, 2026. The `.p8` key remains outside the repository and is not stored in Expo.
- Build 8 is not assigned to external testing. Build 4 remains in the external **Family and Friends** review queue; its latest reported status is **Waiting for Review**, and the group has two tester records. Because Apple permits only one build per app version in beta review at a time, wait for build 4's review to finish before submitting the current valid and device-checked build. Automatic tester notifications are configured. Keep tester email addresses out of this repository.
