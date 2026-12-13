# Architecture

SkyBooker uses Next.js App Router and Supabase. The route tree composes feature modules. Business rules span server actions and PostgreSQL functions, so inspect both ends of a change.

```mermaid
flowchart LR
  Browser --> Routes[App Router]
  Routes --> Search[Flight search service]
  Search --> DB[(Supabase Postgres)]
  Search --> Generator[Schedule generator]
  Search --> Provider[Optional AirLabs]
  Browser --> Actions[Server actions]
  Actions --> Auth[Supabase Auth]
  Actions --> RPC[Booking functions]
  RPC --> DB
  DB -. seat updates .-> Browser
```

## Routes and security

[Middleware](../src/lib/supabase/middleware.ts) refreshes the Supabase session, redirects guests away from booking routes and sends authenticated visitors away from login and signup. [Auth actions](../src/features/auth/actions/auth-actions.ts) use password or Google flows. The [callback](../src/app/api/auth/callback/route.ts) exchanges a code for a session. Successful password login currently returns home. Local signup uses automatic confirmation and the action signs out before requesting login.

[Supabase clients](../src/lib/supabase/) separate browser access, cookie-aware server access and privileged server operations. Server Components load data. Client Components handle interaction and subscriptions. Actions recheck the user before mutations. RLS policies cover booking-related reads. Definer functions run with elevated privileges, so inspect caller identity, grants and ownership separately. Avoid logging auth responses.

## Search and inventory

1. [Search form action](../src/features/flights/actions/search-flights-action.ts) returns a canonical search URL or field errors. The form, action and results page share the [same parser](../src/features/flights/schemas/flight-search-schema.ts). The homepage stores the submitted route in its browser history entry for Back. Departure dates are calendar days with today evaluated in India. Phase 2C still needs airport-local schedule boundaries.
2. [Search service](../src/features/flights/services/search-flights.ts) resolves airports, reads matching flights and available seats, groups by cabin and computes the minimum surcharge. Sorting and the card use `startingFare`.
3. Outside the local runner, the [generator](../src/features/flights/services/generate-flights.ts) can supplement database rows. [AirLabs](../src/lib/airlabs/) uses a server key when configured. Normalization can shift dates and synthesize prices. The demo runner clears the key and disables generation.
4. The map route at `src/app/(main)/booking/[id]/page.tsx` fetches a UUID or persists a dynamic result using a privileged client. Encoded offer fields, raw timestamp keys and a fixed 54-seat template can produce mismatches. The stored source constraint accepts manual and AirLabs. Generated selections currently lose their provenance.

## Reservation writes

| Operation | Application | Database |
|---|---|---|
| Reserve | [Checkout lookup](../src/features/booking/utils/checkout-seat.ts) resolves the flight and seat together. [Create action](../src/features/booking/actions/create-booking-action.ts) validates passenger fields and sends price, PNR and IDs. | [00003](../supabase/migrations/00003_enhanced_seat_locking_rpc.sql) checks status and departure, locks the seat, marks it unavailable and inserts booking and passenger together. The RPC accepts the supplied total. |
| Cancel | [Cancel action](../src/features/booking/actions/cancel-booking-action.ts) calls `cancel_booking` and refreshes list and details. | 00003 checks ownership, status and the two-hour window, then frees the seat. [00001](../supabase/migrations/00001_create_core_schema.sql) also installs a cancellation trigger. |
| Change | [Reschedule action](../src/features/booking/actions/reschedule-booking-action.ts) lists saved future alternatives and seats. | [00004](../supabase/migrations/00004_reschedule_booking_rpc.sql) updates the original reservation and both seats. New total is base plus seat. The change log records the positive base difference separately. |

Review [all migrations](../supabase/migrations/) in order. The initial schema alone does not describe the running functions. The [product audit](product-audit.md) records differences between UI and SQL eligibility.

## State and freshness

- URL parameters retain search, sort and selected checkout seat across refreshes. The booking reference page reloads persisted data using a booking UUID.
- [Flight store](../src/store/flight-store.ts) persists a subset of Zustand state in local storage. Passenger fields are excluded. An old selection can survive logout while the map itself initializes with no selection.
- [Realtime hook](../src/features/seats/hooks/use-realtime-seats.ts) listens for seat updates for one flight. The write transaction remains decisive even if the subscription is unavailable.
- [PWA config](../next.config.js) enables the service worker in production. Search, booking routes and POST requests use network-only handling. The offline page is not a reliable ticket cache.
