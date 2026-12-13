import { test, expect } from '@playwright/test';
import pg from 'pg';
import { chooseDate } from './calendar.mjs';

async function review(page, name, info) {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.evaluate(() => window.scrollTo(0, 0));
    const actionName = {
      results: 'Select SB-101',
      seat: 'Continue to passenger details',
      passenger: 'Confirm booking',
    }[name];
    if (actionName) {
      const action = page.getByRole(name === 'passenger' ? 'button' : 'link', {
        name: actionName,
        exact: true,
      });
      expect(
        await action.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(
              box.x + box.width / 2,
              box.y + box.height / 2,
            ),
          );
        }),
      ).toBe(true);
    }
    const path = `artifacts/screenshots/booking/${name}-${width}.png`;
    await page.screenshot({
      path,
      fullPage: width === 1440,
      animations: 'disabled',
    });
    await info.attach(`${name}-${width}`, { path, contentType: 'image/png' });
  }
}

test('a traveler books and cancels the last seat', async ({ page }, info) => {
  const connectionString = process.env.SKYBOOKER_TEST_DB;
  expect(new URL(connectionString).host).toBe('127.0.0.1:55322');
  const db = new pg.Client({ connectionString });
  await db.connect();
  try {
    const {
      rows: [flight],
    } = await db.query(`
      SELECT id, to_char(departs_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day
      FROM flights WHERE flight_no = 'SB-101'`);
    const travelerBookings = async () =>
      (
        await db.query(
          `
      SELECT b.id, b.pnr_code, b.status, b.total_price::int AS fare, s.seat_number, s.is_available,
             p.full_name, p.passport_no, p.nationality, to_char(p.dob, 'YYYY-MM-DD') dob
      FROM bookings b JOIN auth.users u ON u.id = b.user_id JOIN seats s ON s.id = b.seat_id
      LEFT JOIN passengers p ON p.booking_id = b.id
      WHERE u.email = 'demo@example.com' AND b.flight_id = $1 ORDER BY b.booked_at`,
          [flight.id],
        )
      ).rows;
    const before = await travelerBookings();
    await page.goto('/login');
    await review(page, 'login', info);
    await page.getByLabel('Email', { exact: true }).fill('demo@example.com');
    await page.getByLabel('Password', { exact: true }).fill('Demo@1234');
    await page
      .getByRole('button', { name: 'Sign In', exact: true })
      .press('Enter');
    await expect(page).toHaveURL('/');
    await page.goto('/search');
    await review(page, 'search', info);
    await page.getByLabel('From', { exact: true }).fill('DEL');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('To', { exact: true })).toBeFocused();
    await page.keyboard.type('BOM');
    await page.keyboard.press('Escape');
    await chooseDate(page, flight.day);
    await page.getByRole('button', { name: 'Search flights' }).press('Enter');
    await expect(page.getByRole('article')).toHaveCount(2);
    const option = page.getByRole('article', { name: 'SB-101' });
    await expect(option).toContainText('Last seat available');
    await expect(option).toContainText('₹4,750');
    await review(page, 'results', info);
    await option.getByRole('link', { name: 'Select SB-101' }).press('Enter');
    const seat = page.getByRole('button', { name: /Seat 12B,/ });
    await expect(
      page.getByRole('button', { name: 'Seat 12A is occupied' }),
    ).toBeDisabled();
    await seat.press('Space');
    await expect(seat).toHaveAttribute('aria-pressed', 'true');
    await review(page, 'seat', info);
    await page
      .getByRole('link', { name: 'Continue to passenger details' })
      .press('Enter');
    await expect(
      page.getByRole('heading', { name: 'Passenger details' }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByText('₹4,750', { exact: true })).toBeVisible();
    await page.getByLabel('Full Name').fill('Ari Vale');
    await page.getByLabel('Passport Number').fill('TEST00002');
    await page.getByLabel('Nationality').fill('Indian');
    await page.getByLabel('Date of Birth').fill('1995-08-21');
    await review(page, 'passenger', info);
    await page.getByRole('button', { name: 'Confirm booking' }).press('Enter');
    await expect(
      page.getByRole('heading', { name: 'Booking confirmed' }),
    ).toBeVisible();
    const rows = await travelerBookings();
    expect(rows).toHaveLength(before.length + 1);
    const booking = rows.at(-1);
    expect(booking).toMatchObject({
      status: 'confirmed',
      fare: 4750,
      seat_number: '12B',
      is_available: false,
      full_name: 'Ari Vale',
      passport_no: 'TEST00002',
      nationality: 'Indian',
      dob: '1995-08-21',
    });
    expect(booking.pnr_code).toMatch(/^SK[A-Z0-9]{4}$/);
    await expect(
      page.getByText(booking.pnr_code, { exact: true }),
    ).toBeVisible();
    await review(page, 'confirmation', info);
    await page.getByRole('link', { name: 'View My Bookings' }).press('Enter');
    const entry = page.getByRole('article', {
      name: `Booking ${booking.pnr_code}`,
    });
    await expect(entry.getByText('Confirmed', { exact: true })).toBeVisible();
    await review(page, 'my-bookings', info);
    await entry.getByRole('button', { name: /cancel/i }).press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await review(page, 'cancel-dialog', info);
    await expect(
      dialog.getByRole('button', { name: 'Keep Booking' }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      dialog.getByRole('button', { name: 'Yes, Cancel Booking' }),
    ).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(
      entry.getByText('Cancelled', { exact: true }).first(),
    ).toBeVisible();
    const cancelled = await travelerBookings();
    expect(cancelled).toHaveLength(rows.length);
    expect(cancelled.at(-1)).toMatchObject({
      id: booking.id,
      status: 'cancelled',
      is_available: true,
    });
    await page.reload();
    await expect(entry.getByText('Cancelled', { exact: true })).toBeVisible();
    await review(page, 'cancelled', info);
    for (const url of [
      `/search?origin=DEL&destination=BOM&departureDate=${flight.day}&passengers=0`,
      `/booking/${flight.id}?passengers=2`,
      `/booking/${flight.id}/passenger?passengers=invalid`,
    ]) {
      await page.goto(url);
      await expect(
        page.getByRole('alert').filter({ hasText: 'supports 1 traveler' }),
      ).toBeVisible();
    }
    // Exercise server-side form validation independently of bookmarked URLs.
    await page.goto('/search');
    await page.getByLabel('From', { exact: true }).fill('DEL');
    await page.getByLabel('To', { exact: true }).fill('BOM');
    await page.keyboard.press('Escape');
    await chooseDate(page, flight.day);
    await page.locator('input[name=passengers]').evaluate((input) => {
      input.value = '2';
    });
    await page.getByRole('button', { name: 'Search flights' }).press('Enter');
    await expect(
      page.getByRole('alert').filter({ hasText: 'supports 1 traveler' }),
    ).toBeVisible();
  } finally {
    await db.end();
  }
});
