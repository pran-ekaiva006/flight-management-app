// The demo uses one business day in India. UTC is only a coordinate
// for calendar arithmetic, never a conversion to a flight instant.
const businessDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Kolkata',
});
export const today = (now = new Date()) => businessDate.format(now);
const asDate = (day: string) => new Date(day + 'T00:00:00Z');
const iso = (date: Date) => date.toISOString().slice(0, 10);
export function validDay(day: string) {
  return (
    /^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(asDate(day).getTime()) &&
    iso(asDate(day)) === day
  );
}
export function formatDay(
  day: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  },
) {
  return asDate(day).toLocaleDateString('en-GB', {
    ...options,
    timeZone: 'UTC',
  });
}
export function addDays(day: string, amount: number) {
  const d = asDate(day);
  d.setUTCDate(d.getUTCDate() + amount);
  return iso(d);
}
export function shiftMonth(day: string, offset: number) {
  const d = asDate(day);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset + 1, 0),
  );
  last.setUTCDate(Math.min(last.getUTCDate(), d.getUTCDate()));
  return iso(last);
}
export function monthDays(day: string) {
  const first = asDate(day);
  first.setUTCDate(1);
  const days: number = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return {
    offset: (first.getUTCDay() + 6) % 7,
    dates: Array.from({ length: days }, (_, i) => addDays(iso(first), i)),
  };
}
