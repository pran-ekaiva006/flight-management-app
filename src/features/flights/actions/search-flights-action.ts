'use server';

import { parseSearch, searchUrl } from '../schemas/flight-search-schema';

export async function searchFlightsAction(form: FormData) {
  function single(field: string) {
    const values = form.getAll(field);
    return values.length === 1 ? values[0] : null;
  }
  const result = parseSearch({
    origin: single('origin'),
    destination: single('destination'),
    departureDate: single('departureDate'),
    passengers: single('passengers'),
  });
  if (!result.ok) return { errors: result.errors };
  return { url: searchUrl(result.data) };
}
