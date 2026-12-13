import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SearchX } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { FlightSearchForm } from '@/features/flights/components/flight-search-form';
import { FlightResultCard } from '@/features/flights/components/flight-result-card';
import { FlightResultsSkeleton } from '@/features/flights/components/flight-results-skeleton';
import { FlightSortControls } from '@/features/flights/components/flight-sort-controls';
import { searchFlights } from '@/features/flights/services/search-flights';
import {
  SORT_LABELS,
  type FlightSortOption,
} from '@/features/flights/types/flight';
import {
  parseSearch,
  searchFields,
  searchUrl,
  type RouteFields,
} from '@/features/flights/schemas/flight-search-schema';
import { formatDay } from '@/features/flights/utils/calendar';

export const metadata: Metadata = {
  title: 'Search flights',
  description: 'Search one-way demo flights for one traveler.',
};

async function FlightResults({
  route,
  sort,
}: {
  route: RouteFields;
  sort: FlightSortOption;
}) {
  const flights = await searchFlights({ ...route, sort }).catch(() => null);
  if (!flights)
    return (
      <p role="alert" className="field-error">
        Flight search is temporarily unavailable.{' '}
        <a className="underline" href={searchUrl(route)}>
          Try again
        </a>
      </p>
    );
  if (!flights.length)
    return (
      <EmptyState
        icon={<SearchX className="h-8 w-8" />}
        title="No flights found"
        description={`No demo flights from ${route.origin} to ${route.destination} on ${formatDay(route.departureDate)}. Try a different date or route.`}
      />
    );
  return (
    <div className="space-y-4">
      {flights.map((flight) => (
        <FlightResultCard key={flight.id} flight={flight} />
      ))}
    </div>
  );
}

function isSort(value: unknown): value is FlightSortOption {
  return typeof value === 'string' && Object.hasOwn(SORT_LABELS, value);
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const submitted = [
    'origin',
    'destination',
    'departureDate',
    'passengers',
  ].some((key) => searchParams[key] !== undefined);
  const parsed = submitted ? parseSearch(searchParams) : null;
  const route = parsed?.ok ? parsed.data : null;
  const sort = isSort(searchParams.sort) ? searchParams.sort : 'price_asc';
  return (
    <div className="space-y-3 sm:space-y-5">
      <div className={route ? 'sr-only sm:not-sr-only' : undefined}>
        <PageHeader title="Search flights" />
      </div>
      <FlightSearchForm
        key={JSON.stringify(searchParams)}
        defaultValues={route ?? searchFields(searchParams)}
        initialErrors={parsed && !parsed.ok ? parsed.errors : undefined}
      />
      <p className="text-sm text-muted">
        Demo schedules, fares and seats are simulated.
      </p>
      {route && (
        <section className="space-y-2 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">
                Flights from {route.origin} to {route.destination}
              </h2>
              <p className="text-sm text-muted">
                {formatDay(route.departureDate)} · 1 traveler
              </p>
            </div>
            <FlightSortControls />
          </div>
          <Suspense
            key={searchUrl(route) + sort}
            fallback={
              <>
                <p role="status">Finding flights…</p>
                <FlightResultsSkeleton />
              </>
            }
          >
            <FlightResults route={route} sort={sort} />
          </Suspense>
        </section>
      )}
    </div>
  );
}
