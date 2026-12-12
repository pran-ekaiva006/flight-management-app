# Design principles for SkyBooker

**Proposed Phase 2A direction.** Validate these decisions in the running product before treating them as implemented. Use the [product audit](product-audit.md) for the original evidence.

## Preserve the traveler's decision

Keep the blue aircraft mark, aligned schedule times, selected-seat total beside Continue and the receipt's prominent booking reference. These worked well in the seeded journey. Keep the primary action visually consistent as the traveler moves between steps.

| Screen | First decision | Proposed hierarchy |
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
