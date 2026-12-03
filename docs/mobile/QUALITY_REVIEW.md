# Ten-pass quality review

This is ten refinement passes over the current release work, with evidence separated from planned work. A “pass” can identify and fix an issue, or record a check that is still needed; it does not mean the entire mobile product is finished.

| Pass | Area | Refinement / result | Remaining proof |
| --- | --- | --- | --- |
| 1 | Feedback intake | Refreshed Apple's feedback API; found five screenshot reports across builds 4 and 5, including three missing build 5 reports; no crash reports. | Re-run `npm run mobile:feedback` before the next release. |
| 2 | Navigation | Article back returns to previous route when available, otherwise to library. | Deep-link and repeated navigation test. |
| 3 | Accessibility | Expansion control announces label, hint, and expanded state. | VoiceOver and TalkBack run-through. |
| 4 | Motion | Expansion respects the device's Reduce Motion setting and Android layout animation support. | Verify on physical iOS and Android devices, including Android New Architecture behavior. |
| 5 | iOS layout | Tab bar height includes safe-area inset. | Physical iPhone with home indicator; landscape and iPad. |
| 6 | Android layout | Platform icon set and safe-area padding are configured. | Gesture and three-button navigation on device. |
| 7 | Customer language | Removed internal editorial-status language from key home/article/about/path screens and public listing draft. | Search all localizations and inspect rendered screens. |
| 8 | Website clarity | Added translated mobile Coming Soon section with feature intent. Production build passed; static audit passed; all three localized exports contain the section. | Inspect the rendered layout at phone/tablet widths and after deployment. |
| 9 | Privacy | Build 8's reminder schedule is local-first, opt-in, and generic on the lock screen; journaling remains a future feature. | Device-level notification and privacy-form checks before external testing. |
| 10 | Release safety | Added Apple audit, feedback log, product plan, feedback-refresh command, local status snapshot command, and this evidence table. Apple reports build 8 VALID and internally available; build 4 is still in beta review, and the Developer-role API key cannot assign external groups. | External Beta App Review, screenshots, Apple/Google declarations and public release review remain. |

## Ten refinement passes: visual feedback from builds 4 and 5

| Pass | Refinement | Result in current source | Remaining proof |
| --- | --- | --- | --- |
| 1 | Feedback completeness | Pulled all five screenshot reports from App Store Connect and confirmed no crash-feedback reports; three build 5 reports had been missed in the older log. | Refresh the feedback source before each release. |
| 2 | Home hierarchy | Removed the outlined panel around the app name; the headline, supporting sentence, and library action now sit directly on the page. | Check on iPhone and iPad with larger text. |
| 3 | Consistent surfaces | Changed reading-path cards from isolated outlined panels to open rows with dividers. | Verify visual rhythm on the full home screen. |
| 4 | Library scanning | Changed category cards to a simple list with subtle separators. | Confirm contrast, focus, and pressed states on iOS and Android; the app currently uses a light interface. |
| 5 | Expanded subjects | Removed the box around the expanded topic collection and the repeated subject label under every topic. | Verify the open/close state remains obvious to assistive technology. |
| 6 | Arrow alignment | Replaced text arrows with platform symbols at the trailing edge; title text can shrink and wrap without moving the symbol to a new line. | Confirm long-title wrapping on physical iPhone and iPad. |
| 7 | Touch targets | Category rows remain at least 68 points high; topic rows remain at least 68 points high. | Device check with one-handed use and larger display text. |
| 8 | Accessibility | Decorative chevrons are hidden from assistive technology; the parent topic link remains the announced action. | VoiceOver and TalkBack run-through. |
| 9 | Motion and navigation | Kept inline expansion, Reduce Motion handling, Android Back collapse, and article return behavior from the prior feedback fix. | Test transitions and scroll retention on the same iPhone build. |
| 10 | Release boundary | EAS build 8 was created after the three build 5 reports were pulled; Apple marked its signed IPA `VALID` on December 3. It includes the visual changes and local reflection reminders. | Install the exact build and complete device checks before external review. |

## Ten refinement passes: optional reflection reminders

The reminder feature is included in valid iOS build 8. This review checks design and code boundaries; it does not claim physical-device, religious-scholar, or store approval.

| Pass | Refinement question | Current decision / result | Proof still needed |
| --- | --- | --- | --- |
| 1. Religious humility | Could prompts sound like universal Jain rules? | Prompts are framed as optional questions and acknowledge differences across communities. | Jain readers from more than one community review every prompt and linked article. |
| 2. Consent | Can a notification appear just by opening the feature? | No; reminders default off and permission is requested only after a person opts in and saves. | Fresh-install iOS and Android permission-flow test. |
| 3. Least privilege | Does this need remote push or exact-alarm access? | No; Expo remote notification entitlement is disabled; code uses calendar repeats and no exact-alarm permission. | Inspect signed iOS entitlements and Android merged manifest. |
| 4. Lock-screen privacy | Does a private theme or journal text appear outside the app? | Reminder title/body are generic; theme is not in notification data; journal does not exist yet. | Inspect actual delivered notification and payload on devices. |
| 5. Data minimization | Are settings sent to a server? | Settings and IDs are stored in the on-device key-value store; code has no reminder network call. | Verify runtime network traffic and privacy declarations; article fetches remain separate. |
| 6. Scheduling correctness | Does every day selection cause the intended repeats? | Seven days use one daily trigger; fewer days use selected weekly triggers. | Test weekday boundaries, daylight saving, timezone change, and no duplicates. |
| 7. Recovery and idempotence | Can a failed replacement create a gap or leave stale schedules? | New schedule is created before old IDs are cancelled; failed cancellations are saved for a retry. | Simulate schedule/storage/cancel failures and Android reboot. |
| 8. Accessibility | Can assistive technology understand choices and save feedback? | Controls expose labels/checked states and the result uses a status role. | VoiceOver, TalkBack, large text, focus order, and high-contrast checks. |
| 9. Platform limits | Does web ask for a browser permission or promise exact time? | Web disables the switch; UI explains device support and delivery limits. | Test web build and both platform channels/settings. |
| 10. Release honesty | Could the site or store imply this is already shipped? | The website labels mobile features as coming soon. Build 8 is valid but has not been tested on a physical device. | Install the exact build, complete device and religious-content review, then update store material to match proven behavior. |

## Current code checks

Checked December 2–3, 2026: `npm run mobile:typecheck`, `npm run mobile:lint`, `npm run lint`, `npm run build`, and `npm run site:audit` passed. The audit checked 10,221 exported files, 1,468 HTML pages, 75,084 internal links, and 1,430 static API JSON files. English, Hindi, and Gujarati home exports each contain the Coming Soon section. EAS build 8 completed, Apple marked it `VALID`, and it is assigned to the internal Family group. Its build log uses the iOS 27.1 SDK. On December 3, a narrow root override pinned only Expo's build-time fingerprint tool to patched `minimatch` 11.0.8; full `npm audit` reports zero vulnerabilities, and local iOS fingerprint generation, mobile lint/typecheck, and Expo SDK dependency checks pass. This is outside Expo's declared 10.x range, so verify it in the next EAS build and remove the override when Expo publishes a patched supported version. Physical-device, accessibility, and tablet checks remain unverified. See [the release tracker](RELEASE_TRACKER.csv) and [dependency note](../../apps/mobile/README.md#dependency-security-note-december-3-2026).
