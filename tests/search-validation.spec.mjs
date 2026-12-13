import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {
  airportFor,
  suggestions,
} = require('../src/features/flights/utils/airports.ts');
const {
  parseSearch,
  searchUrl,
} = require('../src/features/flights/schemas/flight-search-schema.ts');
const {
  addDays,
  shiftMonth,
  validDay,
  monthDays,
  today,
  formatDay,
} = require('../src/features/flights/utils/calendar.ts');

const route = {
  origin: 'DEL',
  destination: 'BOM',
  departureDate: '2028-02-29',
};

test('airport index prioritizes codes, aliases and exact cities before partial matches', () => {
  for (const term of [
    '  dEL ',
    'new  delhi',
    'Delhi',
    'Indira Gandhi International Airport',
  ]) {
    expect(airportFor(term)?.code).toBe('DEL');
    expect(suggestions(term)[0].code).toBe('DEL');
  }
  expect(suggestions('gandhi')[0].code).toBe('DEL');
  expect(suggestions('bom')[0].code).toBe('BOM');
  expect(airportFor('Bombay').code).toBe('BOM');
  expect(airportFor('bengaluru').code).toBe('BLR');
  expect(suggestions('not an airport')).toEqual([]);
});

test('same airport, duplicate inputs, unsupported counts and unknown codes fail closed', () => {
  for (const patch of [
    { destination: ' New Delhi ' },
    { origin: 'ZZZ' },
    { origin: 'constructor' },
    { origin: ['DEL', 'BOM'] },
    { destination: ' ' },
    ...['0', '', '2', '01', 1, ['1', '1'], null].map((passengers) => ({
      passengers,
    })),
  ]) {
    expect(parseSearch({ ...route, ...patch }, '2028-02-28').ok).toBe(false);
  }
  for (const passengers of [undefined, '1']) {
    const parsed = parseSearch(
      { ...route, origin: ' Delhi ', destination: 'MuMbAi', passengers },
      route.departureDate,
    );
    expect(parsed).toEqual({ ok: true, data: route });
    expect(searchUrl(parsed.data)).toBe(
      '/search?origin=DEL&destination=BOM&departureDate=2028-02-29&passengers=1',
    );
  }
});

test('calendar days stay stable at midnight, month ends, New Year and leap day', () => {
  for (const day of [
    '2027-02-29',
    '2028-02-30',
    '2027-04-31',
    '2027-1-01',
    '2028-12-01Z',
    'garbage',
    '',
  ])
    expect(validDay(day)).toBe(false);
  expect(parseSearch(route, '2028-03-01').ok).toBe(false);
  expect(today(new Date('2027-12-31T18:29:59Z'))).toBe('2027-12-31');
  expect(today(new Date('2027-12-31T18:30:00Z'))).toBe('2028-01-01');
  expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
  expect(shiftMonth('2028-01-31', 1)).toBe('2028-02-29');
  expect(shiftMonth('2028-02-29', 12)).toBe('2029-02-28');
  expect(monthDays('2028-02-01').dates).toHaveLength(29);
  expect(formatDay('2028-02-29')).toBe('Tue, 29 Feb 2028');
});
