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
- **Review status:** Many entries are study drafts awaiting human editorial review. The app labels these entries and only presents sources when a complete review record exists.

## Apple App Store

- **Subtitle:** Explore Jain teachings
- **Promotional text:** Explore Jain ideas, texts, history, ethics, and living traditions at your own pace.
- **Description:**

  Learn About Jainism is an English-language study library for exploring Jain teachings, texts, ethics, history, practices, and living communities.

  **Find a place to begin**  
  Follow beginner-friendly reading paths, browse subject areas, or search for a Jain term or question.

  **Keep track of your reading**  
  Save topics for later, mark completed reading, and reopen articles you have already loaded when you are offline.

  **See the state of each article**  
  The library is still being reviewed. Entries that need editorial work are labeled as study drafts. Source lists appear only when an article has a complete review record.

  The app stores saved topics, reading progress, and cached articles on your device. It does not require an account and does not include ads or analytics. When you load or refresh an article, the app connects to learnaboutjainism.com. Read the privacy policy for more information.

  This app is a starting point for study, not religious instruction. For questions about practice or tradition, consult qualified Jain teachers and reliable sources.

- **Keywords:** Jainism, Jain, ahimsa, karma, philosophy, religion, texts, ethics, history, learning

## Google Play

- **Short description:** Explore Jain teachings, ethics, history, texts, and living traditions.
- **Full description:** Use the Apple description above, without the App Store-specific paragraphs about promotional text or keywords.

## Still needed for the store forms

- App Store screenshots from the final iOS build and Play screenshots from the final Android build.
- Google Play icon and feature graphic are uploaded to the saved listing draft. Their editable source and PNG exports are in `apps/mobile/assets/store/`.
- The Google Play listing text is saved as a draft. Apple name, subtitle, description, keywords, promotional text, URLs, categories, and age rating are also saved in App Store Connect.
- Screenshots from the final app running on the target platforms: Apple requires at least one iPhone screenshot for an iPhone with Dynamic Island and, because `supportsTablet` is enabled, at least one 13-inch iPad screenshot. Google Play requires at least two Android phone screenshots.
- Apple App Review contact name, email, and phone are saved privately in App Store Connect; they are not the public support contact.
- Google Play Data safety and Apple App Privacy disclosures are saved as drafts. Play Console marks Data safety complete; its form is ready to send for review after the remaining store-listing setup. Apple's draft marks the linked article request and IP-derived coarse location as used for App Functionality only, with no tracking; it has not been published. The privacy policy and deletion instructions are live. Cloudflare's sampled HTTP request records include an IP address, country, article path, timestamp, and response status and are retained for at least 31 days. See the researched answers and sources in [the release checklist](MOBILE_STORE_RELEASE.md#privacy-and-permissions).
- Google's IARC questionnaire has been submitted with the owner's approval of the Terms of Use. The resulting ratings appear in Play Console; see [the release checklist](MOBILE_STORE_RELEASE.md#current-release-status-december-2-2026).
- At least 12 testers willing to join Google's closed test for 14 continuous days. The Play Console displays this production-access gate for this account.
- The iOS production build 1.0.0 (4) has been uploaded directly from Windows using the local App Store Connect API key. Apple reports the upload **COMPLETE** and the build **VALID**. The `.p8` key remains outside the repository and is not stored in Expo.
- Build 4 is assigned to the internal **Family** TestFlight group, where the owner's tester status is **INSTALLED**. External TestFlight build review is **Waiting for Review**. Two external tester records are in the **Family and Friends** group; App Store Connect currently reports **No Builds Available** until Apple approves the build. Automatic tester notifications are enabled. The testers' email addresses are intentionally kept out of this repository.
