import { airportFor } from '../utils/airports';
import { today, validDay } from '../utils/calendar';

export const travelerMessage =
  'SkyBooker supports 1 traveler per booking. Search for one traveler to continue.';

export function supportsTravelerCount(value: unknown) {
  return value === undefined || value === '1';
}

export type RouteFields = {
  origin: string;
  destination: string;
  departureDate: string;
};
export type SearchErrors = Partial<
  Record<keyof RouteFields | 'passengers', string>
>;
type Query = Partial<Record<keyof SearchErrors, unknown>>;
type Result =
  | { ok: true; data: RouteFields }
  | { ok: false; errors: SearchErrors };
const text = (value: unknown) => (typeof value === 'string' ? value : '');

export function searchFields(query: Query): RouteFields {
  return {
    origin: text(query.origin),
    destination: text(query.destination),
    departureDate: text(query.departureDate),
  };
}

// Shared by the form, its server action and bookmarked searches. Arrays
// (duplicate parameters), files and unsupported counts must fail closed.
export function parseSearch(query: Query, minimum = today()): Result {
  const fields = searchFields(query);
  const origin = airportFor(fields.origin)?.code;
  const destination = airportFor(fields.destination)?.code;
  const { departureDate } = fields;
  const errors: SearchErrors = {};
  if (!origin)
    errors.origin = 'Enter a departure city or airport code, such as DEL.';
  if (!destination)
    errors.destination = 'Enter an arrival city or airport code, such as BOM.';
  else if (origin === destination)
    errors.destination = 'Choose a different arrival airport.';
  if (!validDay(departureDate))
    errors.departureDate = 'Choose a valid departure date.';
  else if (departureDate < minimum)
    errors.departureDate = 'Choose today or a future date.';
  if (!supportsTravelerCount(query.passengers))
    errors.passengers = travelerMessage;
  if (!origin || !destination || Object.keys(errors).length)
    return { ok: false, errors };
  return { ok: true, data: { origin, destination, departureDate } };
}

export function searchUrl({ origin, destination, departureDate }: RouteFields) {
  const params = new URLSearchParams({
    origin,
    destination,
    departureDate,
    passengers: '1',
  });
  return `/search?${params}` as const;
}
