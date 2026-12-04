# Accessibility checks for the mobile app

This guide says what the app checks in source code, and what still needs a person to try it on an iPhone, iPad, or Android device.

## What changed in the current source

- Main screen and section titles are marked as headings. VoiceOver and TalkBack can use headings to move through a long screen.
- Navigation controls are announced as links, and actions such as **Save**, **Reload**, and **Delete** are announced as buttons.
- Custom text inputs and switches have a spoken name. Controls that have a selected or checked state expose that state to the screen reader.
- The custom controls listed in the automated audit provide at least 48 points or density-independent units in the direction a person taps. This is a shared minimum chosen to meet Android's 48 dp recommendation and exceed Apple's 44 pt recommendation; it does not automatically prove every control's complete 48 × 48 hit area.
- Text keeps React Native's default setting that respects the larger text size selected in the phone's accessibility settings. No screen deliberately turns that off.
- Decorative arrows are hidden from screen readers when the nearby link already explains where it goes.

These changes are in the current source branch. They are **not** in TestFlight build 11. The owner should use the next signed iOS build that includes these source changes for device checks.

## What the automated checks prove

The mobile test suite checks that:

- every custom `Pressable` has a supported role, and a pressable used as a link is announced as a link;
- every text field and switch has a screen-reader label;
- page and section heading styles carry the heading role;
- audited custom controls meet the shared 48-unit touch size; and
- no control opts out of system text scaling.

These are checks of the app's source and style values. They cannot tell whether a screen reader speaks an item in a useful order, whether a 48-unit control is comfortable to tap on a particular device, or whether the page still reads well at the largest text setting.

## iPhone and iPad check

Use the next signed TestFlight build that includes Cycle 4. Write down the device model, iOS/iPadOS version, and build number. Do not record private journal writing or account details.

1. In **Settings → Accessibility → Display & Text Size → Larger Text**, enable larger accessibility sizes and move the slider near the top.
2. Open **Study**. Use the screen reader's heading navigation to find the page title and reading-path section. Follow **Browse the library** and confirm it opens Library.
3. In **Library**, move the screen reader over Search, Clear search (after entering text), a subject disclosure, and a topic. Confirm each is named once and the subject says whether its topics are expanded.
4. Open a topic. Check the back control, **Save topic**, **Mark complete**, any retry action, and source links. Turn the screen and confirm long topic titles wrap instead of being cut off.
5. In **Reflect**, move through the theme choices, Study-screen switch, reminder switch, time controls, weekdays, practice choice, and save action. Check that checked/on states are announced.
6. In **Journal**, move through title/body fields, labels, Save, Export, Open, Delete, and Load older entries. Check that text remains visible at larger sizes and that destructive actions are distinguishable.
7. Rotate iPad to landscape and return to portrait. Confirm the page scrolls vertically, there is no clipped action, and the system tab bar remains reachable.
8. Repeat key tasks once with VoiceOver off, using your finger. The shared target is a minimum source measurement, not a guarantee that every control feels easy on every device.

To turn VoiceOver on or off, open **Settings → Accessibility → VoiceOver**. On many iPhones and iPads, the Accessibility Shortcut can also toggle it after you enable the shortcut in Settings. Restore text size and screen-reader settings after the check if you changed them.

## Android check

On a physical phone or a Google Play-enabled emulator:

1. Open **Settings → Accessibility → TalkBack** and turn it on.
2. Repeat the Study, Library, Topic, Reflect, and Journal checks above. Check that links, buttons, expanded state, checked state, and spoken labels are clear.
3. Turn on the largest font and display size in Android's **Display size and text** settings. Confirm the screen still scrolls and actions do not overlap.
4. Check that subject rows, weekdays, reminder time controls, and Journal actions are comfortable to tap and still remain separate from neighboring controls.
5. Restore text size and TalkBack after testing.

There is currently no Android device or emulator connected to this project, so Android screen-reader behavior has not been observed.

## Design references

- [React Native accessibility](https://reactnative.dev/docs/accessibility) explains screen-reader roles, labels, and states. React Native's [Text reference](https://reactnative.dev/docs/Text) says text scaling is enabled by default.
- [Apple's accessibility guidance](https://developer.apple.com/design/human-interface-guidelines/accessibility) recommends a 44 × 44 point default control size for iPhone and iPad.
- [Android's accessibility guidance](https://developer.android.com/guide/topics/ui/accessibility/apps) recommends at least a 48 × 48 dp focusable/touch area.

## Record results

Copy this small checklist into the release tracker after using the device. Mark **Not checked** until you have actually tried it.

| Device / OS / build | Large text and layout | VoiceOver or TalkBack | Links and controls | Result or issue |
| --- | --- | --- | --- | --- |
| Not checked | Not checked | Not checked | Not checked | Waiting for owner device review |
