# Working on SkyBooker

## Project overview

SkyBooker is a one-way reservation demo for a single traveler.
Guests search and compare flights. Signed-in travelers select one seat,
submit a fictional passenger, view a reference, cancel or change a trip.
Local data is synthetic. No money moves and no airline issues a ticket.
Provider schedules can also carry simulated dates, prices and seat counts.
Never infer a hold, live fare or verified airline availability from the UI.

The [lockfile](package-lock.json) pins Next.js 14.2.35, React 18.3.1,
TypeScript 5.9.3, Tailwind 3.4.19, Supabase JS 2.106.0, SSR 0.10.3,
Zod 4.4.3, Zustand 5.0.13 and Playwright Test 1.58.2. Use Node 22 and npm.
Check [product context](docs/product-context.md) for boundaries and open issues.
Treat the [audit](docs/product-audit.md) as a dated baseline. Reproduce findings before editing.

## Repository architecture

- Start in [the route tree](src/app/). Server Components read session and inventory.
- Use Client Components for interactive forms, browser APIs and live updates.
- Keep layout primitives and genuinely shared UI in [components](src/components/).
- [Feature modules](src/features/) own domain components, schemas, services and actions.
- Search starts in `flights`. Inspect its service before changing card values or sorting.
- `seats` owns seat display and subscriptions. `booking` owns checkout and mutations.
- Keep provider adapters and Supabase clients in [lib](src/lib/).
- Use the session-aware server client for user data. Keep admin access server-only.
- [Browser stores](src/store/) are transient UI state. Recheck inventory on the server.
- [SQL migrations](supabase/migrations/) define durable records, policies and RPCs.
- [Seed](supabase/seed.sql), [local runner](scripts/local-demo.mjs) and [tests](tests/) work together.
- See [architecture](docs/architecture.md) for transaction and auth paths.

## Development commands

Run commands from the Git root containing `package.json`. Use the existing lockfile.

| Command | Purpose |
|---|---|
| `npm ci` | Install locked dependencies |
| `npm run demo:setup` | Start local Supabase, apply pending migrations and seed |
| `npm run demo:dev` | Serve the demo at `127.0.0.1:3000` |
| `npm run db:migrate` | Apply pending migrations to the running local stack |
| `npm run db:seed` | Reapply synthetic fixtures while keeping original dates |
| `npm run typecheck` and `npm run lint` | TypeScript and Next.js lint |
| `npm run format:check` | Check tooling and test formatting |
| `npm test` | Check Git rules, local documentation links and script references |
| `npm run verify` | Run all fast checks without database services |
| `npm run demo:build` | Build against running local Supabase |
| `npx playwright install chromium` | Install the browser for Playwright Test |
| `npm run test:journey` | Run the browser and SQL regression after demo build |
| `npm run verify:local` | Fast checks, local setup, demo build and journey |
| `npm run test:setup` | **Resets local demo data** and checks migrations and two seeds |

`npm run dev`, `npm run build` and `npm run start` use normal environment settings.
Prefer the demo commands for local work. Stop dev before building in the same checkout.
See [testing](docs/testing.md) for prerequisites, fixture state and failure diagnosis.

## Engineering principles

- Inspect the current implementation, callers, schema and tests before introducing code.
- Reuse domain types, validation and components. Keep TypeScript strict.
- Keep modules small. Add dependencies only when an existing tool cannot do the job.
- Validate all trusted operations server-side, including direct URL entry.
- Keep business rules with authoritative services and SQL transactions.
- Preserve public links and behavior outside the requested change.
- Avoid unrelated formatting and directory reshuffles.

## Database rules

- Read applicable migrations in order. Later RPC definitions supersede earlier ones.
- Add a new migration for schema changes. Preserve applied migration history.
- Check ownership and RLS, including for privileged RPCs and server clients.
- Couple seat allocation, booking and passenger writes in a transaction.
- Confirm release on cancellation and both seat transitions on a trip change.
- Test fresh migration and existing data paths with disposable local fixtures.
- Never reset a hosted database. Keep credentials and passenger data out of logs.
- Keep generated inventory distinct from provider schedules. Verify origin and fare.

## Frontend and design

- Read [design principles](docs/design-principles.md) before significant visual work.
- Inspect the running page before and after changes at 390px and 1440px.
- Prioritize airports, dates, times, seat, total fare and the next useful action.
- Preserve visible focus, labels, keyboard flow and mobile action reachability.
- Reuse typography and spacing. Avoid decorative panels and unsupported claims.
- Verify loading, empty, invalid, stale and recovery states in context.

## Verification

- Documentation or configuration changes need link, script and config checks.
- UI changes need fast checks, a production build and relevant browser interactions.
- Server changes need invalid-input, authorization and integration regressions.
- Database changes need compatibility checks and transaction assertions.
- For critical booking changes run the complete local journey and verify SQL outcomes.
- Distinguish pre-existing warnings from regressions. Report any checks blocked or skipped.

## Git hygiene

- Inspect staged, unstaged and untracked changes before editing and again after tests.
- Preserve unrelated work. Keep any requested commits focused.
- Never commit secrets, browser profiles, generated reports or raw screenshots.
- Write local evidence under `artifacts/`. Leave historical audit evidence intact.
- Update existing guidance instead of accumulating task reports or chat transcripts.
- Never rewrite history, commit, push, deploy or publish without explicit authorization.

## AI agent behavior

- Read relevant linked context and inspect live code before choosing a fix.
- Use Playwright MCP for UI work when available. Fall back to local Playwright.
- Use DevTools for runtime issues and Context7 for version-specific library details.
- Keep integrations scoped. Avoid sending credentials or private data to external tools.
- Verify changes through the normal user entry point, including refresh and Back.
- Complete authorized edits and checks autonomously. Report real outcomes and limits.
