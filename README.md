# SkyBooker

SkyBooker is a flight reservation demo for one traveler. Compare departures, select a seat, enter fictional passenger details, confirm a booking and manage it by its reference. Try the last available seat on a morning flight and watch it become available again after cancellation.

Built with Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Supabase Auth and PostgreSQL, Zod and Zustand. Server Components read flights and bookings. Server actions call transactional database functions for reservations and trip changes. Playwright checks the browser journey against the resulting database records.

**Demo scope.** No payment is taken or ticket issued by an airline. The local demo uses seeded inventory. The regular app can mix stored flights, generated schedules and optional AirLabs data with simulated fares and availability. Password recovery, offline access and management of changed bookings have known limitations. See [product context](docs/product-context.md).

## Run the local demo

Use Node.js 22, npm and a running Docker Engine or Docker Desktop with Linux containers. Allow time for the first Supabase image download. Run from the directory containing `package.json`.

```sh
npm ci
npm run demo:setup
npm run demo:dev
```

Open [SkyBooker locally](http://127.0.0.1:3000). Setup starts the dedicated local Supabase stack, applies pending migrations and seeds fictional accounts and trips. It prints the search date. No hosted credentials, AirLabs key or environment file is needed.

1. Open [Sign in](http://127.0.0.1:3000/login) and choose **Continue as Demo User** for Ari Vale.
2. Search **DEL → BOM** on the date printed by setup, 14 calendar days after the initial seed in India.
3. Choose **SB-101 at 09:10**. Mira Lane already has 12A. Select **12B**, enter fictional details and confirm **₹4,750**.
4. Check the reference in **My Bookings**, cancel, then reopen the map to verify 12B is available. SB-203 at 15:40 is the alternative for testing trip changes.

See [testing and fixtures](docs/testing.md) for the second account, reseeding, local reset and troubleshooting. Stop the app and run `npx supabase stop` when done.

## Development and verification

- `npm run verify` runs repository checks, tooling format checks, type checking and lint without Docker.
- Install Chromium once with `npx playwright install chromium`. With Docker running and the dev server stopped, `npm run verify:local` also prepares the demo, builds it and runs the booking journey.
- [CI](.github/workflows/phase-0.yml) additionally starts with a fresh local database and checks two seed runs. Browser reports, screenshots and traces go under ignored `artifacts/`.
- For regular development, copy [.env.example](.env.example) to `.env.local` only if absent. Supply values for your own development Supabase instance. Keep the service role server-side. AirLabs is optional. Use `npm run dev` or `npm run build` followed by `npm run start`. These commands use the configured environment.

## Project guide

| Start here | What it covers |
|---|---|
| [Product context](docs/product-context.md) | User journeys, business rules and boundaries |
| [Architecture](docs/architecture.md) | Routes, data sources, state and booking transactions |
| [Testing](docs/testing.md) | Commands, prerequisites, fixtures and evidence |
| [Design principles](docs/design-principles.md) | Proposed interaction and accessibility direction |
| [Product audit](docs/product-audit.md) | Baseline findings and backlog. The 82 local evidence images stay outside Git. |
| [Agent instructions](AGENTS.md) | Coding conventions, project tools and verification expectations |

### Earlier interface gallery

These original screenshots show the project's evolution. Use the running demo for current behavior.

[Home](docs/screenshots/landing.png) · [Search](docs/screenshots/search-flights.png) · [Seat map](docs/screenshots/select-seat.png) · [Passenger details](docs/screenshots/passenger-details.png) · [Confirmation](docs/screenshots/booking-confirmed.png)

Built by Pranjal Kumar Verma.
