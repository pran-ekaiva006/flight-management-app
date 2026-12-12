import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import pg from 'pg';

const mode = process.argv[2];
function cli(args) {
  execFileSync('supabase', args, { stdio: 'inherit' });
}

if (['setup', 'check'].includes(mode)) {
  cli(['start', '-x', 'imgproxy,postgres-meta,logflare,vector,supavisor']);
  if (mode === 'check') cli(['db', 'reset', '--local', '--no-seed']);
  else cli(['migration', 'up', '--local']);
}

// Read only this project's running CLI stack. Ignore any hosted .env.local.
const local = JSON.parse(
  execFileSync('supabase', ['status', '-o', 'json'], { encoding: 'utf8' }),
);
assert.equal(new URL(local.API_URL).origin, 'http://127.0.0.1:55321');
assert.equal(new URL(local.DB_URL).host, '127.0.0.1:55322');

if (['setup', 'seed', 'check'].includes(mode)) {
  const db = new pg.Client({ connectionString: local.DB_URL });
  await db.connect();
  try {
    const seed = readFileSync(
      new URL('../supabase/seed.sql', import.meta.url),
      'utf8',
    );
    await db.query(seed);
    if (mode === 'check') {
      const counts = async () =>
        (
          await db.query(`
        SELECT (SELECT count(*)::int FROM auth.users) users,
               (SELECT count(*)::int FROM auth.identities) identities,
               (SELECT count(*)::int FROM flights) flights,
               (SELECT count(*)::int FROM seats) seats,
               (SELECT count(*)::int FROM bookings) bookings,
               (SELECT count(*)::int FROM passengers) passengers,
               (SELECT array_agg(s.seat_number ORDER BY s.seat_number)
                  FROM seats s JOIN flights f ON f.id = s.flight_id
                 WHERE f.flight_no = 'SB-101' AND s.is_available) remaining,
               (SELECT count(*)::int FROM seats s WHERE s.is_available = EXISTS (
                 SELECT FROM bookings b WHERE b.seat_id = s.id AND b.status = 'confirmed'
               )) inconsistent
      `)
        ).rows[0];
      const first = await counts();
      assert.deepEqual(first, {
        users: 2,
        identities: 2,
        flights: 2,
        seats: 56,
        bookings: 1,
        passengers: 1,
        remaining: ['12B'],
        inconsistent: 0,
      });
      await db.query(seed);
      assert.deepEqual(await counts(), first);
      console.log('Both seed runs passed:', first);
    }
    const { rows } = await db.query(
      "SELECT to_char(departs_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day FROM flights WHERE flight_no = 'SB-101'",
    );
    console.log('Search DEL → BOM on', rows[0].day, 'and choose SB-101.');
  } finally {
    await db.end();
  }
} else if (mode === 'run') {
  const [command, ...args] = process.argv.slice(3);
  const child = spawn(command, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: local.API_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: local.ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY: local.SERVICE_ROLE_KEY,
      NEXT_PUBLIC_APP_URL: 'http://127.0.0.1:3000',
      SKYBOOKER_LOCAL_DEMO: '1',
      SKYBOOKER_TEST_DB: local.DB_URL,
      AIRLABS_API_KEY: '',
      TZ: 'Asia/Kolkata',
    },
  });
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.on(signal, () => child.kill(signal));
  child.on('exit', (code) => {
    process.exitCode = code ?? 1;
  });
} else {
  throw new Error('Expected setup, seed, check, or run');
}
