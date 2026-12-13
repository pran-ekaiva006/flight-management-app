# Testing SkyBooker

## Local environment

Start with the [demo instructions](../README.md). The repository uses Node 22, npm, Supabase CLI 2.75.0, Docker with Linux containers, PostgreSQL 15 in the CLI stack and Playwright Test 1.58.2. The CLI is installed with `npm ci`. Run from the Git root. The demo scripts obtain local credentials from the running CLI, check loopback addresses, clear the AirLabs key for the app and leave `.env.local` intact.

| Command | Scope and prerequisites |
|---|---|
| `npm test` | Node tests for Git rules, tracked output, documentation links and npm script references. No services. |
| `npm run format:check` | Prettier on scripts, tests, Playwright configuration and package manifest. Application formatting is also checked by Next lint. |
| `npm run check` | `npm run typecheck` and `npm run lint` |
| `npm run verify` | All three checks above. No database or browser. |
| `npm run demo:setup` | Start the local stack, apply pending migrations and seed. Keeps existing local bookings. |
| `npm run db:migrate` / `npm run db:seed` | Apply pending local migrations or reapply the seed to the running demo. |
| `npm run test:setup` | **Destructive to the local demo only.** Recreate the local database, apply all migrations, run the seed twice and compare expected fixture state. |
| `npm run demo:build` | Production build against running demo services. Stop dev first. |
| `npm run test:journey` or `npm run test:e2e` | Run the built local booking journey with Chromium. Starts a production server on port 3101. |
| `npm run verify:local` | Fast checks, demo setup, demo build and journey. Reuses local fixtures. No automatic database reset. |

Install the browser with `npx playwright install chromium`. Linux CI uses `npx playwright install --with-deps chromium`. To reproduce CI from a fresh checkout with Docker running, run the following sequence. The setup test removes existing bookings in the **local** `skybooker-demo` stack.

```sh
npm ci
npm run verify
npm run test:setup
npm run demo:build
npx playwright install chromium
npm run test:journey
```

## Fixtures and assertions

[Seed SQL](../supabase/seed.sql) defines both fictional accounts. Use Continue as Demo User for Ari Vale. For a separate session as Mira Lane use the second synthetic login defined in the seed. Never use a real passport or paste credentials into reports.

- The [local runner](../scripts/local-demo.mjs) checks two users and identities, two flights, 56 seats, one initial booking and passenger, and only 12B free on SB-101. The seed keeps its original dates on repeated runs.
- The same journey command runs [search unit cases](../tests/search-validation.spec.mjs) and [browser coverage](../tests/search.spec.mjs). To run only these after the demo build, use `npm run test:journey -- tests/search`. They cover canonical routes, dates, single-traveler links, keyboard and touch, theme, browser history, auth navigation and delayed or failed submissions. The browser tests read the seeded date and simulate network problems in the browser.
- The [browser test](../tests/booking.spec.mjs) reads the departure day from the database, uses the login form, searches DEL → BOM, validates the one-traveler boundary, selects the last seat and refreshes checkout. It checks one additional joined booking and passenger with the expected PNR, ₹4,750 total and occupied seat. It cancels from My Bookings and verifies the same record is cancelled and the seat available after release.
- For schema changes also apply the new migration over populated local data and compare ownership and availability before and after. For every active reservation check that the seat belongs to the same flight and is unavailable. Include rescheduled records in manual checks. The fresh-seed check only covers the initial confirmed booking.
- For a stale checkout, open the same passenger link in two tabs before submitting. Confirm one, then submit the second. Verify a single success and no duplicate records. For changes, move a new booking to SB-203 seat 2B. Check the PNR, original seat release, new occupancy and ₹13,250 replacement total. These are manual scenarios. Provider responses, email delivery, OAuth, offline recovery and Realtime push are outside the automated journey.

## Browser tools and artifacts

Open the repository root in Codex. The [project config](../.codex/config.toml) uses the locked Playwright MCP package with an isolated headless Google Chrome profile. Install Chrome for MCP. The test runner uses its own Chromium installation. After reviewing and trusting the project, reopen the workspace, then check `codex mcp get playwright` and try a snapshot of the running local app. The expected server command is `npm run --silent mcp:playwright`. A configuration listing alone does not verify connection. See [Codex MCP configuration](https://developers.openai.com/codex/mcp/).

| Ignored path | Use |
|---|---|
| `artifacts/screenshots/booking/` | Latest browser journey captures at 1440 and 390. Use separate before/after names under `artifacts/screenshots/` for manual work. |
| `artifacts/reports/playwright/` | HTML report. Open with `npx playwright show-report artifacts/reports/playwright`. |
| `artifacts/traces/booking/` | Playwright test output and failure traces |
| `artifacts/temporary/` | Scratch files, temporary reports and Playwright MCP output |

CI retains browser evidence for seven days. Treat traces as sensitive. Never upload real sessions. Historical Phase 0 and audit PNGs remain local under `docs/screenshots/phase-0/` and `docs/audit-screenshots/`. The [audit](product-audit.md) is readable without them. The link test validates those paths whenever the audit evidence directory exists. On a clean checkout it explicitly skips local-only evidence.

## Troubleshooting

- Docker daemon unavailable or initial pull fails — start Docker, check connectivity and disk space, then rerun setup. Static verification remains available.
- Wrong project or port collision — check [local configuration](../supabase/config.toml). API 55321 and database 55322 must be local. Keep 3000 for development and 3101 free for the journey. Never point tests at a hosted instance.
- No results or last seat missing — use the printed India date. Cancel an outstanding demo reservation or explicitly reset disposable fixtures with the setup test. Reseeding alone preserves the old date and occupancy.
- Browser executable missing — install the matching Chromium after each Playwright Test change. If a report is stale, check the last run's exit code and timestamps.
- A regular build can contain other public settings. Rebuild with `npm run demo:build` before testing. Stop local services with `npx supabase stop`.
