# Product context

SkyBooker lets a traveler rehearse a one-way reservation and manage it afterward. The local demo also gives developers and reviewers a reproducible trip without an airline contract, payments or a hosted database.

## What works today

| Traveler | Goal | Current path |
|---|---|---|
| Guest | Find a departure | Search from Home or `/search`, compare times and starting fares, sort or browse `/destinations` |
| Account holder | Reserve one seat | Sign in, select a flight, choose a seat, enter one passenger, confirm and view a booking reference |
| Returning traveler | Manage a trip | Open My Bookings, view or print details, cancel an eligible booking or move to a saved same-route departure |

Sign in before choosing a flight. Guest login can lose the original selection. Password recovery is a placeholder. Use fictional document details throughout.

## Booking lifecycle

- Selection is provisional. No hold starts on the map. The server rechecks availability at submission.
- The database stores one booking, passenger and occupied seat. The price is base fare plus the selected seat surcharge. A PNR identifies the reservation.
- Confirmed bookings more than two hours from departure show both management actions. The database rejects cancellations within two hours. Test the exact boundary when changing this rule.
- Cancellation marks the record cancelled and releases the seat. No refund system exists.
- Rescheduling moves the same booking and PNR, releases the old seat, allocates the new one and records a change. The status becomes `rescheduled`. The current dashboard and actions treat it inconsistently.

## Simulation boundaries

The [demo](testing.md) uses two database fixtures with relative departure dates. Outside demo mode, the app combines stored trips with deterministic generated flights and optional AirLabs schedules. Generated and provider-based fares and cabin counts are estimates. A local confirmation never constitutes an airline-issued ticket.

The [audit](product-audit.md) documents duplicate generated departures, inconsistent time zones, selection recovery, change-fee wording and offline limitations. It describes the inspected build. Check current behavior against the [architecture](architecture.md) and code before deciding a fix.

## Direction

Phase 0 established the local journey. Phase 1 captured the baseline. Phase 1.5 organizes tooling and engineering context. The proposed Phase 2A starting point is reliable search inputs, identifiable offers, consistent selectable inventory and airport-local times. Follow-up work includes trip management and account recovery. Confirm scope with the next brief.

Seat holds, connecting itineraries, payment collection, disruption handling and operator tools remain future work.
