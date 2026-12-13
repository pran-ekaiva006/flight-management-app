# Design principles for SkyBooker

The homepage, route directory, navigation and search controls use the foundation below. The [product audit](product-audit.md) records the earlier experience. The hierarchy for later booking steps is guidance for future work.

## Search and navigation

- Place the route and departure day first. Keep one way and one traveler as fixed facts. The local shortcut uses SB-101’s actual departure day. Other routes may have no local flights. Discovery links use route definitions and distances without promising inventory or prices.
- Use Inter for body copy and controls. Use Plus Jakarta Sans for the wordmark and headings. The photographic title scales from 30 to 52 px, section headings from 18 to 26 px and destination headings from 17 to 19 px. Use 16 px inputs, 13 px labels, 14 px airport codes and tabular digits for times and fares.
- [Global tokens](../src/app/globals.css) pair navy text and muted labels with neutral surfaces. Use action blue for submission, link blue for navigation, selected for highlighted options and focus for outlines. Emphasize control borders. Error text explains how to recover. Disabled days, today and the selected day have distinct styles. Use the overlay behind modal dialogs. Dark mode changes surface, border and text contrast independently of the action fill.
- [Layout rules](../src/app/%28main%29/travel.css) use a 1160 px maximum width with 32, 24 and 16 px gutters. Space related controls by 8–12 px, use 16–24 px panel padding and 24–36 px between sections. Use 10 px control corners, 12 px photos and 16 px panels. Keep shadows for the search surface, swap control and overlays.
- The 72 px header becomes a 60 px mobile bar below 768 px. Search wraps at 1100 px, then stacks at 640 px. Fields shrink from 76 to 64 px and the stacked search action stays 52 px high. Keep navigation and swap targets at least 44 px high. Use a compact layout on mobile results to keep the first fare and Select together.
- Target WCAG 2.2 AA. Pair persistent labels with announced validation errors. Keep focus on the combobox as the active suggestion changes. Arrow keys move within the calendar, Page Up and Page Down change months, Shift changes years and Escape returns focus. Respect reduced motion and check both themes at high zoom.

### Photography

The bundled WebP photos are served locally under the [Unsplash License](https://unsplash.com/license). Original photographs show an [aircraft wing](https://images.unsplash.com/photo-1436491865332-7a61a109cc05), [Mumbai](https://images.unsplash.com/photo-1570168007204-dfb528c6958f), [Goa](https://images.unsplash.com/photo-1512343879784-a960bf40e7f2), [Jaipur](https://images.unsplash.com/photo-1477587458883-47145ed94245) and [Dubai](https://images.unsplash.com/photo-1512453979798-5ea266f8880c). Adjacent text names each destination, so the photographs have empty alternative text to avoid repeating the link name.

## Preserve the traveler's decision

Keep the blue aircraft mark, aligned schedule times, selected-seat total beside Continue and the receipt's prominent booking reference. These worked well in the seeded journey. Keep the primary action visually consistent as the traveler moves between steps.

| Screen | First decision | Decision hierarchy |
|---|---|---|
| Search | Where and when? | From, To, departure date and one-traveler summary. Keep Search visible before promotional content. |
| Results | Which flight fits? | Airport codes over local times, duration between them, date change beside arrival. Name the cabin behind “From”. Keep fare and Select together. |
| Seat map | What is free and what will it cost? | Distinguish available, occupied, selected and focused states using shape, text and contrast. Show seat, surcharge and total before continuing. |
| Passenger | Are the trip and document details correct? | Keep route, selected seat and fare visible. Use permanent field labels, specific hints and one clear confirmation action. |
| Receipt and trips | What did I book and what can I do? | Give status, booking reference, date, seat and total priority. Show the replacement and net fare difference before confirming changes. |

## Interaction and visual rules

- Use plain travel terms. Introduce “Booking reference (PNR)” once. Distinguish demo schedules, estimates, selected seats and confirmed reservations.
- Use existing font and spacing tokens. Align numeric times and amounts with tabular digits. Group related information using spacing before adding borders.
- Avoid oversized slogans, repeated cards for simple labels, ornamental icons, glass panels and decorative gradients that compete with trip information.
- Use visible keyboard focus, meaningful button names and text equivalents for icons. Keep selection distinguishable from focus without color. Support Enter and Space on native controls.
- Place validation beside its field, focus the first actionable error and announce updates. Keep valid entries where safe. Never persist passenger documents for convenience.
- In dialogs, move focus inside, contain Tab, support Escape where safe and restore focus on close. Confirm cancellation with trip identity and consequences.
- Distinguish loading, empty inventory, service failure, expired session and a seat taken elsewhere. Offer a relevant recovery action. Never promise seat holds, saved tickets or successful payment without supporting behavior.

## Review before shipping

Compare the same route, day and account before and after at 390 × 844 and 1440 × 900. Check clipping, zoom, horizontal overflow, fixed navigation, action visibility, keyboard-only use, refresh, Back and a second time zone. Keep screenshots in `artifacts/screenshots/`. Use the [verification guide](testing.md) to distinguish automated coverage from manual checks.
