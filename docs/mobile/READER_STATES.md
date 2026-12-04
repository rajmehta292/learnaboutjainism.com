# What the app shows when something is loading or unavailable

This guide explains the messages a reader may see. “Offline” means there is no working internet connection; saved reading and personal choices are kept on the device.

## Screen-by-screen guide

| Place | What the reader may see | What it means and what to do |
| --- | --- | --- |
| **Study** | Reading paths and the Library link | The topic index and paths are included with the app. Browsing them does not require internet. |
| **Study** | Today’s reflection is absent | It is off by default. In Reflect, turn on “Show it on the Study screen” to display it. This choice is separate from notifications. |
| **Study** | A note that the reflection choice could not be read, with **Try again** and **Open Reflect** | The app could not confirm a saved on-device choice. It does not treat that failure as “off” or replace the saved value. Retry, or open Reflect to review the saved choice. |
| **Library** | No search results | The search worked but found no matching topic title or subject area. Try a Jain term, a shorter phrase, or a subject name. The bundled topic list itself works offline. |
| **Topic** | “Loading the article…” | The app is opening the topic. A previously saved copy can remain visible while it checks for newer public content. |
| **Topic** | A message that the saved copy is still available, with **Try again** | Refresh did not reach the public library. Continue reading the copy on screen or retry when ready. |
| **Topic** | The article loaded but its offline copy could not be updated | The article is readable now, but the next offline visit may have an older or missing copy. The screen stays open; a later visit can refresh it. |
| **Topic** | The article could not be loaded, with **Try again** | There is no usable copy on this device and the request failed. Check the connection and retry. The screen does not mark the article as read or saved. |
| **Topic / reading path** | “Not found” and a return link | The address is not in the current catalog. Return to the Library or Study screen and choose an available item. |
| **My study** | “Loading your reading list…” | Saved topics and progress are being read from this device. |
| **My study** | An empty list with **Find a topic** | Nothing has been saved yet. Open a topic and choose **Save topic**. Mark a topic complete after reading to add it to completed reading. |
| **My study / Topic** | A saved-data warning with **Reload** and **Open About for help** | The app cannot safely confirm the saved reading list. It pauses changes and does not replace the stored data. Reload before trying to save again. |
| **Reflect** | Reminder choices are loading | Saved reminder choices are being read. Editing remains unavailable until the result is known. |
| **Reflect** | “Checking your saved display choice…” | The app is reading whether the optional daily prompt appears on Study. That switch stays unavailable until the saved value is known. |
| **Reflect** | A saved-reminder warning with **Reload saved choices** | The app cannot confirm the current schedule. Reload first; it does not cancel or replace existing reminders while the choices are unreadable. |
| **Reflect** | A notification-permission message | Reminders are optional. If permission is off, the app explains how to open device Settings; the schedule is not activated until permission is granted and choices are saved. |
| **Reflect** | A save or schedule error | The message explains whether the previous schedule remains in place. Retry after the cause is resolved. A reminder is never scheduled just by opening Reflect or choosing themes. |
| **Journal** | “Opening your journal…” | Local entries are being read from the app on this device. This does not use the website or require a connection. |
| **Journal** | “Your saved entries will appear here.” | The journal opened and has no entries yet. Start writing if you want to keep one. |
| **Journal** | A save/delete/export message | The app reports whether the change completed and whether existing writing remains on this device. For export, retry if the temporary share file could not be prepared; a destination you choose may keep a separate copy. |

## Changes from the current audit

- A failed or malformed read of the Study-screen reflection choice is now distinct from a missing choice. A missing value still means “off” for a new install; an unreadable value displays a recovery message and is not overwritten.
- Reflect waits for the Study-screen display choice before enabling that switch. If the saved choice cannot be read, it shows a reload action and keeps the switch disabled.
- Study shows an explanation and recovery actions if its optional prompt or saved theme choices cannot be loaded. It does not silently make a failed read look like the reader turned the card off.
- Invalid topic and reading-path links now include a direct route back to the Library or Study screen.
- Failure to open a reflection’s external source is described as a source-link problem, not as failure to open the in-app reading page.

## What source checks cannot show

Automated checks can verify which message and recovery action the app is wired to show. They cannot prove that text is comfortably sized or that VoiceOver/TalkBack announces it in a useful order on every phone or tablet. The owner’s signed-build checklist remains the place to check those behaviors on real devices.
