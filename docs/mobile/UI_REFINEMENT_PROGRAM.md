# Mobile UI refinement program

This is the workspace-specific plan for the new mobile improvement pass. It resumes the existing Expo app and its completed 15-cycle engineering program; it does not restart or overwrite that history.

## Goal

Make the Learn About Jainism app calmer to scan, easier to use with larger text, and more consistent across iPhone, iPad, and Android. Start with the new Build 9 screenshots, then inspect the rest of the app for related issues that a single screenshot would not reveal. Keep the product local-first and Jain-informed: explain differences without presenting one community's practice as universal, and do not add streak pressure or unnecessary data collection.

## Confirmed product and architecture

- Expo SDK 58, React Native 0.88, and Expo Router provide one native app codebase for iOS/iPadOS and Android.
- `apps/mobile/src/app` contains Study, Library, My study, Reflect, About, Topic, Path, Journal, and not-found screens. `Page`, `TopicRow`, and `SectionHeading` are shared UI components.
- Website `src/data/ontology.json` and `src/data/learningPaths.json` remain canonical. The mobile app reads a generated local projection, checked by CI and the EAS pre-install hook.
- Build 9 was the initial feedback artifact. Build 13 was valid in internal Family and its December 9 screenshot feedback prompted the Study redesign. iOS build 14 now contains that redesign and the Journal update; EAS finished and Apple reports VALID in internal Family. UI16 is the exact-build iPhone/iPad verification step; Family and Friends still requires owner review and beta approval. UI01–UI15 were source refinements; no public App Store release is implied.
- Existing website/account backend, local journal, saved-state, reminder, offline article, and privacy boundaries must remain intact.

## Phase 0 findings

### Evidence from Build 9

On December 4, 2026, a read-only App Store Connect pull found one new Build 9 screenshot-feedback report with two images. It says expanded Library rows feel cramped, chevrons appear on the wrong line, subject areas need brief descriptions, and the reading-path sequence still looks boxed in. Both screenshots confirm the misaligned list rows and the heavy border around the path sequence. A privacy-safe summary is in [the feedback log](FEEDBACK_LOG.md); screenshots remain in local app data and are not stored in Git. The same pull found no crash reports.

### Evidence from build 13

On December 9, 2026, the read-only feedback pull found one new screenshot report for the Study home; 13 screenshot reports now span builds 4, 5, 9, 10, and 13, with no crash reports. The screenshot shows a repeated path title, competing labels/actions, an “Or open one topic” label with no visible topic rows, and large path cards that all have similar visual weight. The generated first path contains five topic IDs that resolve in the current catalog, so the empty preview in the signed build is a rendering/build discrepancy rather than missing canonical topics. Keep the screenshot in local user data; see the privacy-safe [feedback log](FEEDBACK_LOG.md).

### Code-level causes and issues to check

1. `TopicRow` has a horizontal row style, but the actual Build 9 screenshot still places the symbol below each title. The icon needs its own fixed trailing layout slot, and regression work must account for text wrapping and larger accessibility fonts. Source/layout checks cannot prove native rendering, so hardware evidence remains a release gate.
2. The reading-path detail screen still puts every topic row in one rounded, bordered wrapper. Its step number is absolutely positioned outside the row's layout, so long or enlarged text can collide with it. The home screen already uses open rows; the detail screen needs the same visual language and an in-flow step number.
3. Each canonical ontology domain has a `purpose` string (149 characters on average, 168 maximum), but these values are not generally reader copy. Forty-eight use planning boilerplate about source-aware coverage and review requirements; D06 is still phrased as an editorial task; only D01 reads like a user-facing orientation. Exposing the strings would leak workflow language into the app. UI02's initial projection of `purpose` must be removed before any screen displays it.
4. Library search caps rendered rows at 80 and displays `80+` whenever the visible count equals 80, even if exactly 80 topics match. The match count and rendered-row limit should be separate and truthful.
5. `Page` uses phone-sized horizontal margins but no reading-width limit. On a wide iPad window, long text lines may become difficult to follow. Adapt to available width instead of device name or orientation.
6. `app.json` forces `userInterfaceStyle` to `light`; the palette is a single fixed set of light values. Dark appearance needs an intentional semantic palette across surfaces, text, controls, errors, and navigation, not a partial background swap.
7. Layouts use text scaling by default, but there is no systematic proof that trailing icons, compact controls, tabs, or card rows remain usable at the largest settings. Tab labels and meaningful icons need special review.
8. Current regression coverage has 37 mobile unit tests, but no native visual-test harness or available iOS simulator on this Windows workstation. The screenshots are device evidence for the old build, not validation of future source.

### Competitive and platform design baseline

The earlier [engineering strategy report](../ENGINEERING_STRATEGY_REPORT.md) already compares Jain eBooks, Jain eLibrary, Jainism World, Jain Sadhana, Sefaria, YouVersion, and SuttaCentral using published product descriptions; it does not claim hands-on testing. For this pass, the useful category standard is a readable, clearly grouped learning list with predictable navigation and honest source context. Learn About Jainism can distinguish itself with concise Jain-specific subject orientation, transparent review status, and user-controlled study tools without copying devotional or streak mechanics.

Implementation decisions follow current first-party guidance: Apple's [layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout) recommends hierarchy, alignment, grouping, and progressive disclosure; its [typography guidance](https://developer.apple.com/design/human-interface-guidelines/typography) says layouts should remain legible at larger Dynamic Type settings. Category references support clear discovery choices: [Khan Academy groups courses by subject in Explore](https://support.khanacademy.org/hc/en-us/articles/39586522176909-Update-New-and-improved-Explore-menu), while [Sefaria presents library and topic destinations](https://www.sefaria.org/app). These are product-published patterns, not hands-on usability findings. Expo Router's [SDK 58 Link reference](https://docs.expo.dev/versions/v58.0.0/sdk/router/link/) confirms that `Link asChild` forwards navigation props to its first child; the redesign keeps the existing Expo Router pattern. These sources guided the hierarchy and link affordances; exact native rendering still needs a device check.

## Ranked 20-item backlog

Scores use `(user/competitive leverage × architecture impact) / implementation risk`, each input scored 1–5. Scores guide selection; a genuine dependency or evidence-driven cancellation can reorder an item.

| Rank | Item | Pillar | Leverage | Architecture | Risk | Score |
| ---: | --- | :---: | ---: | ---: | ---: | ---: |
| 1 | Keep topic chevrons at the trailing edge when titles wrap or text is enlarged | E | 5 | 4 | 2 | 10.0 |
| 2 | Remove the reading-path outline and place step numbers inside each row | E | 5 | 3 | 2 | 7.5 |
| 3 | Keep editorial purpose out of mobile UI; define a reader-safe subject preview contract | C | 5 | 4 | 3 | 6.7 |
| 4 | Improve Journal keyboard flow, editor layout, and action grouping | E | 5 | 3 | 2 | 7.5 |
| 5 | Validate color contrast for both palettes and disabled/status states | C | 5 | 3 | 2 | 7.5 |
| 6 | Add a complete semantic light/dark palette across the app | B | 5 | 4 | 3 | 6.7 |
| 7 | Apply dark colors to every screen and system/navigation surface | E | 5 | 4 | 3 | 6.7 |
| 8 | Make Library search counts truthful while keeping result rendering bounded | D | 4 | 3 | 2 | 6.0 |
| 9 | Constrain reading width responsively for iPad and resizable windows | D | 4 | 3 | 2 | 6.0 |
| 10 | Rework Study-path hierarchy and action feedback to match the open list style | A | 4 | 3 | 2 | 6.0 |
| 11 | Audit Topic loading, offline, error, and source sections for scanability | E | 4 | 3 | 2 | 6.0 |
| 12 | Align Saved/My study empty, populated, and storage-error states | C | 4 | 3 | 2 | 6.0 |
| 13 | Audit notification status/empty/error copy for gentle, actionable recovery | C | 4 | 3 | 2 | 6.0 |
| 14 | Test Reduce Motion and focus/announcement behavior after Library expansion | C | 4 | 3 | 2 | 6.0 |
| 15 | Make large-text layout behavior intentional across navigation and forms | E | 4 | 4 | 3 | 5.3 |
| 16 | Verify accessible tap targets, expanded state, labels, and icon/text contrast | C | 5 | 3 | 3 | 5.0 |
| 17 | Measure largest category expansion/search cost before considering virtualization | D | 3 | 3 | 2 | 4.5 |
| 18 | Establish design tokens for spacing, row shape, separators, and typography | B | 4 | 3 | 3 | 4.0 |
| 19 | Create repeatable UI evidence and plain-language release notes for each fix | E | 4 | 2 | 2 | 4.0 |
| 20 | Improve Reflect controls and optional-reminder explanations at narrow widths | A | 3 | 3 | 3 | 3.0 |

## Current ranked open backlog after UI15

Completed work is excluded below. Scores were reassessed after notification recovery and accessibility source checks. The next highest-value work now depends on installing a new native candidate and collecting real-device evidence; source-only work cannot prove the remaining behaviors.

| Rank | Remaining work | Pillar | Leverage | Architecture | Risk | Score | Planned cycle |
| ---: | --- | :---: | ---: | ---: | ---: | ---: | :---: |
| 1 | Verify the redesigned Study home and Journal migration on the next current-source iOS candidate | C | 5 | 4 | 3 | 6.7 | UI16; source fix is ready, build/device evidence pending |
| 2 | Make large-text layout behavior intentional across navigation and forms | E | 4 | 4 | 3 | 5.3 | UI18; use UI16 findings |
| 3 | Measure largest category expansion/search cost before considering virtualization | D | 3 | 3 | 2 | 4.5 | UI18; needs phone performance evidence |
| 4 | Establish design tokens for spacing, row shape, separators, and typography | B | 4 | 3 | 3 | 4.0 | UI19; consolidate only repeated patterns |
| 5 | Improve Reflect controls and optional-reminder explanations at narrow widths | A | 3 | 3 | 3 | 3.0 | UI21; check iPhone SE-class width and iPad first |

## Recommended roadmap: UI16–UI31

These are proposed follow-on cycles, not completed work. The order begins with tests that need a new signed build and real devices. Do not mark those checks complete from source inspection or an Expo JavaScript export. Each cycle should keep its scope small, preserve the app's local-first and Jain-informed boundaries, and add evidence before making performance or release claims.

| Cycle | Pillar | Focus and exit evidence |
| ---: | :---: | --- |
| UI16 | C | **Owner device check pending:** signed build 14 contains the Study fix and is VALID in internal Family. Have the owner check Study and Journal migration on iPhone; check iPad after authorized access. Record exact build/device/OS, VoiceOver, TalkBack, Reduce Motion, dark appearance, large text, safe areas, navigation, and screenshots. |
| UI17 | E | **Included in signed build 14; VALID in internal Family:** address the build 13 Study-home report with one guided-start group, visible topic links, a no-empty-preview fallback, an explicit library route, and compact secondary path rows. Lint, typecheck, catalog consistency, and iOS/Android/web export pass; exact native rendering is part of UI16. |
| UI18 | E | Use UI16 findings to fix Dynamic Type and Android font-scale layout across tabs, forms, settings, and long topic text; verify at the largest practical system sizes. |
| UI19 | A | Review phone/tablet window widths, keyboard insets, orientation/resizing, and focus order for Library, Reflect, and Journal; fix only observed layout defects. |
| UI20 | D | Benchmark Library search and the largest subject expansion on a lower-end target phone. Keep the current bounded rendering unless measurements justify changing it; record time and memory evidence before selecting virtualization. |
| UI21 | B | Consolidate only repeated spacing, type, row, and control values into tokens; preserve the semantic palettes and minimum targets. |
| UI22 | C | Test notification opt-in/denial, system-settings revocation, failed scheduling, cancellation recovery, reboot, channel changes, time zones, and daylight-saving transitions on iOS and Android. Keep copy honest about approximate delivery and avoid exact-alarm access. |
| UI23 | C | Review upgrade, backup/restore, reinstall, and malformed-storage behavior for reading progress, reminders, and journal. Document which local records can be recovered and avoid destructive automatic repair. |
| UI24 | D | Exercise offline article reads, stale copies, request timeout, retry, and reconnect on devices with controlled network conditions; preserve valid readable content through refresh failures. |
| UI25 | C | Re-audit mobile data flows, operating-system permissions, notification payloads, backup/export behavior, and App Store/Play disclosures against the exact candidate and current provider configuration. |
| UI26 | A | Conduct structured review of reflection prompts and source presentation with Jain readers from more than one community; log disagreements and revise copy without flattening tradition-specific practice. |
| UI27 | E | Decide whether to localize the mobile app beyond English. Add Hindi or Gujarati only with human-reviewed translations and parity checks for labels, accessibility names, empty/error states, and source terminology. |
| UI28 | C | Recheck contrast, disabled states, touch targets, focus/announcement order, and native platform conventions after UI18–UI27 changes; record VoiceOver/TalkBack outcomes. |
| UI29 | D | Measure cold start, memory, catalog size, article response, and journal export on representative devices. Set budgets only from measured baselines; avoid speculative dependencies or caching layers. |
| UI30 | B | Build repeatable visual evidence for key screen states and appearance/size variants; choose a stable native screenshot workflow before introducing snapshot tooling. Keep device/build metadata with each evidence set. |
| UI31 | C | Run a release-candidate audit across product behavior, content/source review, accessibility, privacy labels, permissions, backup/export, offline recovery, store assets, and support instructions. Submit only after owner review of the exact signed build. |

## 15-cycle workspace-specific sequence

Use cycle IDs `UI01`–`UI15` so this program remains distinct from the completed engineering cycles 1–15. Rotate pillars, record an exact rationale and blast radius before each change, add regression coverage where practical, run relevant checks, update `.agent-cycles.md`, and commit focused changes. Before closing each cycle, perform and record ten separate refinement checks covering user evidence, layout, large text, accessibility, state/error behavior, data/privacy boundaries, and claims supported by actual verification. Do not repeat store submission or production deployment as part of source-level UI work.

**Progress:** UI01–UI15 source cycles are complete. UI17 has fixed the newest Study-home feedback in source; mobile lint, typecheck, and catalog consistency pass. UI16 now requires Apple to finish processing build 14 and the owner to confirm the Study screenshot and Journal migration on that exact build. UI04 is a corrective safety and content-boundary cycle for UI02: no screen had displayed purpose, and the generated projection now excludes it again. UI11 improved the Journal editor and keyboard flow. UI12 enables automatic appearance across source screens. UI13 protects unreadable/uncertain local reading state. UI14 makes cached/refresh/error states explicit and keeps valid network content readable when cache storage fails. UI15 prevents unreadable reminder settings from being treated as a new empty schedule, protects existing scheduled notifications until a reload succeeds, prevents concurrent save taps, and fails closed while Reduce Motion is being read. iPad evidence still needs approved TestFlight access; Android needs a current build and an Android device. Wider Dynamic Type, device performance, notification delivery, and native-device accessibility evidence remain.

| Cycle | Pillar | Focus |
| ---: | :---: | --- |
| UI01 | E | Stabilize topic row title/icon layout and row rhythm; test wrapped titles. |
| UI02 | B | Add validated domain descriptions to the generated mobile catalog without changing canonical source. |
| UI03 | D | Redesign reading-path topic sequence as open, numbered rows with clear separators. |
| UI04 | C | Restore the mobile catalog's reader-facing allowlist and prevent editorial purpose text from leaking into the app. **Complete.** |
| UI05 | A | Add a compact, clearly labeled subject preview derived from visible topic titles/counts; do not invent doctrinal copy. **Complete.** |
| UI06 | E | Improve Library spacing, expansion state, and visual scan order. **Complete.** |
| UI07 | D | Correct search counts, bounded results, clear-search behavior, and empty-result guidance. **Complete.** |
| UI08 | B | Add responsive maximum reading width to the shared page shell. **Complete.** |
| UI09 | A | Align Study home path choices and first-topic section with the same calm list hierarchy. **Complete.** |
| UI10 | C | Define tested semantic light/dark tokens, SDK-matched system-UI support, and contrast rules; keep runtime light until integration is complete. **Complete.** |
| UI11 | E | Improve Journal keyboard flow, editor layout, and action grouping from the current highest-scoring open backlog item. **Complete.** |
| UI12 | E | Apply palette tokens throughout screens/navigation and enable system appearance in one release-safe change; this directly completes UI10. **Complete.** |
| UI13 | C | Preserve malformed or uncertain local reading state, lock writes until a successful reload, and make recovery clear. **Complete.** |
| UI14 | E | Improve Topic loading/offline/source scanability; keep text wrapping and offline-cache outcomes honest. **Complete.** |
| UI15 | C | Preserve reminder schedules when settings cannot be read; prevent concurrent saves; audit Reduce Motion, focus, accessibility state, and 44-point reminder targets. **Complete.** |
| UI17 | E | Redesign Study home after build 13 feedback: show visible topic links and a clear guided path, with an intentional fallback and compact secondary paths. **Complete in source; device check pending.** |

## Hard constraints

- Keep website ontology/path files canonical; never display the ontology's editorial `purpose` as reader copy. Until dedicated human-reviewed summaries exist, any preview must be clearly navigational and derived only from visible topic titles/counts; do not imply a doctrinal summary.
- Keep local journal entries, reminder choices, and reading state on-device. Do not add analytics, push services, accounts, or new permissions to solve visual problems.
- Do not change religious guidance or imply a universal Jain practice. Optional language and reader choice remain explicit.
- Do not claim device verification based on TypeScript, web export, screenshots from an older build, or source inspection.
- UI01–UI15 were source-only. UI16 produced iOS build 10 for internal device evidence; do not claim device behavior or public release until the relevant checks and review are complete.
- UI01–UI15 complete the current 15-cycle source refinement program; the recommended UI16–UI30 roadmap is evidence-led and calls for a fresh signed build, representative devices, and human Jain-reader review where indicated.
