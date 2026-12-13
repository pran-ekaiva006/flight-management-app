import { test, expect } from '@playwright/test';
import pg from 'pg';
import { chooseDate } from './calendar.mjs';

const field = (page, name) => page.getByRole('combobox', { name, exact: true });
const button = (page, name) => page.getByRole('button', { name });
const search = (page) => button(page, 'Search flights');
let day;
test.beforeAll(async () => {
  const connectionString = process.env.SKYBOOKER_TEST_DB;
  expect(new URL(connectionString).host).toBe('127.0.0.1:55322');
  const db = new pg.Client({ connectionString });
  await db.connect();
  try {
    const result = await db.query(
      "SELECT to_char(departs_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD') AS day FROM flights WHERE flight_no='SB-101'",
    );
    day = result.rows[0].day;
  } finally {
    await db.end();
  }
});
const url = () =>
  `/search?origin=DEL&destination=BOM&departureDate=${day}&passengers=1`;
async function results(page) {
  await expect(page).toHaveURL(url());
  await expect(
    page.getByRole('heading', { name: 'Flights from DEL to BOM' }),
  ).toBeVisible();
  await expect(page.getByRole('article', { name: 'SB-101' })).toBeVisible();
  await expect(field(page, 'From')).toHaveValue('Delhi');
  await expect(field(page, 'To')).toHaveValue('Mumbai');
}
async function enter(page, origin, destination) {
  await field(page, 'From').fill(origin);
  await field(page, 'To').fill(destination);
  await page.keyboard.press('Escape');
}
async function sample(page) {
  await page.goto('/');
  await button(page, /Try DEL/).click();
}

test('standard flight search restores the route across Back and Forward', async ({
  page,
}) => {
  await page.goto('/');
  await enter(page, 'DEL', 'BOM');
  await chooseDate(page, day);
  await search(page).click();
  await results(page);
  await page.goBack();
  await expect(
    page.getByRole('heading', { name: 'Find your next flight' }),
  ).toBeVisible();
  await expect(field(page, 'From')).toHaveValue('Delhi');
  await expect(field(page, 'To')).toHaveValue('Mumbai');
  await expect(page.locator('input[name=departureDate]')).toHaveValue(day);
  await page.goForward();
  await results(page);
});

test('typed city names submit canonical airport codes', async ({ page }) => {
  await page.goto('/');
  await enter(page, '  delhi ', 'mUMbai');
  await chooseDate(page, day);
  await search(page).click();
  await results(page);
});

test('identical endpoints and unknown airports keep input and focus the error', async ({
  page,
}) => {
  await sample(page);
  await field(page, 'To').fill('New Delhi');
  await search(page).click();
  await expect(field(page, 'To')).toBeFocused();
  await expect(
    page
      .getByText('Choose a different arrival airport.', { exact: true })
      .first(),
  ).toBeVisible();
  await field(page, 'From').fill('ZZZ');
  await expect(page.getByText(/No matching airports. Try/)).toBeVisible();
  await search(page).click();
  await expect(field(page, 'From')).toBeFocused();
  await expect(field(page, 'From')).toHaveValue('ZZZ');
  await expect(field(page, 'From')).toHaveAttribute('aria-invalid', 'true');
  await expect(page).toHaveURL('/');
  await enter(page, 'Delhi', 'Mumbai');
  await search(page).click();
  await results(page);
});

test('swapping both endpoints changes the submitted route and has an empty state', async ({
  page,
}) => {
  await sample(page);
  await button(page, 'Swap airports').press('Space');
  await expect(field(page, 'From')).toHaveValue('Mumbai');
  await expect(field(page, 'To')).toHaveValue('Delhi');
  await search(page).click();
  await expect(page).toHaveURL(
    `/search?origin=BOM&destination=DEL&departureDate=${day}&passengers=1`,
  );
  await expect(page.getByText('No flights found')).toBeVisible();
});

test('direct links reject past or impossible dates, repeated values and invalid airports', async ({
  page,
}) => {
  for (const [target, message] of [
    [url().replace(day, '2001-01-01'), /today or a future date/],
    [url().replace(day, '2031-02-29'), /valid departure date/],
    [url().replace('DEL', 'Bombay'), /different arrival airport/],
    [url().replace('BOM', 'XYZ'), /arrival city/],
    [url() + '&passengers=1', /supports 1 traveler/],
    [url() + '&origin=DEL', /departure city/],
  ]) {
    await page.goto(target);
    await expect(
      page.getByRole('alert').filter({ hasText: message }),
    ).toBeAttached();
    await expect(page.getByRole('article')).toHaveCount(0);
  }
});

test('direct city links without a count survive reload in a western time zone', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    timezoneId: 'America/Los_Angeles',
  });
  try {
    await page.goto(
      `/search?origin=Delhi&destination=bom&departureDate=${day}`,
    );
    await page.reload();
    await expect(field(page, 'To')).toHaveValue('Mumbai');
    await expect(page.locator('input[name=departureDate]')).toHaveValue(day);
    await expect(page.getByRole('article', { name: 'SB-101' })).toBeVisible();
  } finally {
    await page.close();
  }
});

test('keyboard search supports active options, calendar movement, Escape and focus return', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(button(page, /Try DEL/)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(field(page, 'From')).toBeFocused();
  const press = (key) => page.keyboard.press(key);
  await page.keyboard.type('new d');
  await press('ArrowDown');
  await expect(page.getByRole('option', { selected: true })).toContainText(
    'DEL',
  );
  await press('Enter');
  await press('Tab');
  await page.keyboard.type('bom');
  await press('ArrowUp');
  await press('Enter');
  await press('Tab');
  await press('Tab');
  const date = button(page, /Departure date/);
  await expect(date).toBeFocused();
  await press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[aria-current=date]')).toBeFocused();
  await expect(button(page, 'Previous month')).toBeDisabled();
  await press('PageDown');
  await expect(button(page, 'Previous month')).toBeEnabled();
  await press('Escape');
  await expect(date).toBeFocused();
  await press('Enter');
  await press('ArrowRight');
  await press('Enter');
  await expect(date).toBeFocused();
  await press('Tab');
  await press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Flights from DEL to BOM' }),
  ).toBeVisible();
});

test('mobile touch search and theme controls', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    colorScheme: 'light',
  });
  try {
    await page.goto('/');
    await button(page, 'Toggle theme').tap();
    await expect(page.locator('html')).toHaveClass(/dark/);
    const nav = button(page, 'Navigation');
    await nav.tap();
    await page.keyboard.press('Escape');
    await expect(nav).toBeFocused();
    for (const [name, term, code] of [
      ['From', 'gandhi', 'DEL'],
      ['To', 'shivaji', 'BOM'],
    ]) {
      await field(page, name).fill(term);
      await page.getByRole('option', { name: new RegExp(code) }).tap();
    }
    await button(page, 'Swap airports').tap();
    await expect(field(page, 'From')).toHaveValue('Mumbai');
    await button(page, 'Swap airports').tap();
    await chooseDate(page, day);
    await search(page).tap();
    await results(page);
    await button(page, 'Toggle theme').tap();
    await expect(page.locator('html')).toHaveClass(/light/);
  } finally {
    await page.close();
  }
});

test('guest and signed-in navigation, dismissal and sign out', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByLabel('Email', { exact: true }).fill('demo@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Demo@1234');
  await button(page, /^Sign in$/i).click();
  await expect(page).toHaveURL('/');
  const menu = button(page, 'Account and navigation');
  await menu.click();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await menu.click();
  await page.getByRole('link', { name: 'My Bookings', exact: true }).click();
  await expect(page).toHaveURL('/bookings');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await button(page, 'Sign out').click();
  await expect(
    page
      .getByRole('link', { name: 'Sign in' })
      .or(page.getByRole('heading', { name: /welcome back/i }))
      .first(),
  ).toBeVisible();
});

test('slow search locks the form and sends a single action', async ({
  page,
}) => {
  await sample(page);
  let count = 0;
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route('**/*', async (route) => {
    if (route.request().method() === 'POST') {
      count++;
      await gate;
    }
    await route.continue();
  });
  await search(page).click();
  try {
    await expect(button(page, 'Searching…')).toBeDisabled();
    await page.keyboard.press('Enter');
    await expect.poll(() => count).toBe(1);
  } finally {
    release();
  }
  await results(page);
  expect(count).toBe(1);
});

test('a failed search retains input and can be retried', async ({ page }) => {
  await sample(page);
  await page.route('**/*', async (route) => {
    if (route.request().method() === 'POST') await route.abort();
    else await route.continue();
  });
  await search(page).click();
  await expect(
    page.getByRole('alert').filter({ hasText: /connection/ }),
  ).toBeVisible();
  await expect(field(page, 'To')).toHaveValue('Mumbai');
  await page.unrouteAll();
  await button(page, 'Try again').click();
  await results(page);
});
