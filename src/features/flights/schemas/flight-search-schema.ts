import { z } from 'zod';

export const travelerMessage =
  'SkyBooker supports 1 traveler per booking. Search for one traveler to continue.';

export function supportsTravelerCount(value: string | string[] | undefined) {
  return value === undefined || value === '1';
}

/**
 * ─── Flight Search Schema ──────────────────────────────
 * Validates the flight search form input before querying.
 */
export const flightSearchSchema = z.object({
  origin: z
    .string()
    .min(2, 'Origin must be at least 2 characters')
    .max(100, 'Origin must be under 100 characters')
    .trim(),
  destination: z
    .string()
    .min(2, 'Destination must be at least 2 characters')
    .max(100, 'Destination must be under 100 characters')
    .trim(),
  departureDate: z
    .string()
    .min(1, 'Please select a departure date')
    .refine(
      (val) => {
        const date = new Date(val);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
      },
      { message: 'Departure date cannot be in the past' },
    ),
  passengers: z.literal(1, { message: travelerMessage }),
});

export type FlightSearchFormData = z.infer<typeof flightSearchSchema>;
