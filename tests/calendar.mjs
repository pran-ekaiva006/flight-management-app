import { expect } from '@playwright/test';

export async function chooseDate(page, day) {
  await page.getByRole('button', { name: /Departure date/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Choose departure date' });
  await expect(dialog).toBeVisible();
  const name = new Date(day + 'T00:00:00Z').toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const date = dialog.getByRole('button', { name, exact: true });
  // The seeded flight is within two weeks, possibly in the next month.
  if (!(await date.count()))
    await dialog.getByRole('button', { name: 'Next month' }).click();
  await date.click();
  await expect(dialog).toBeHidden();
}
