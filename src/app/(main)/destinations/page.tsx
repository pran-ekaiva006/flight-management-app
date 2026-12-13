import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import {
  getAirportName,
  getRegionLabel,
  ROUTE_DEFINITIONS,
  type RouteDefinition,
} from '@/features/flights/utils/airport-codes';
import { addDays, formatDay, today } from '@/features/flights/utils/calendar';
import { searchUrl } from '@/features/flights/schemas/flight-search-schema';

import { sampleDay } from '@/features/flights/services/demo-day';

export const metadata = { title: 'Destinations' };

const regions: RouteDefinition['region'][] = [
  'domestic',
  'south-asia',
  'southeast-asia',
  'middle-east',
  'east-asia',
  'europe',
  'americas',
  'oceania',
  'africa',
];
const groups = regions
  .map((region) => ({
    region,
    routes: ROUTE_DEFINITIONS.filter((route) => route.region === region),
  }))
  .filter((group) => group.routes.length);

export default async function DestinationsPage() {
  const departureDate = (await sampleDay()) ?? addDays(today(), 1);
  return (
    <div className="space-y-8">
      <PageHeader
        title="Destinations"
        description={`Choose a route to search for ${formatDay(departureDate)}. You can change the date in search. Demo flights are limited to sample routes and dates.`}
      />
      <nav
        aria-label="Regions"
        className="flex flex-wrap gap-x-6 border-y border-border text-sm font-semibold text-[var(--link)]"
      >
        {groups.map(({ region }) => (
          <a
            className="py-3 hover:underline"
            key={region}
            href={`#region-${region}`}
          >
            {getRegionLabel(region)}
          </a>
        ))}
      </nav>
      {groups.map(({ region, routes }) => (
        <section key={region} id={`region-${region}`} className="scroll-mt-4">
          <h2 className="mb-3 text-xl font-bold">{getRegionLabel(region)}</h2>
          <ul className="grid gap-x-8 md:grid-cols-2 lg:grid-cols-3">
            {routes.map(({ origin, destination, distanceKm }) => (
              <li className="border-b border-border" key={origin + destination}>
                <Link
                  href={searchUrl({ origin, destination, departureDate })}
                  prefetch={false}
                  className="flex items-center justify-between gap-3 py-4 hover:text-[var(--link)]"
                >
                  <span className="font-semibold">
                    {getAirportName(origin)} → {getAirportName(destination)}
                    <span className="mt-1 block text-sm font-normal text-muted">
                      {origin} → {destination} ·{' '}
                      {distanceKm.toLocaleString('en-IN')} km
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    size={18}
                    className="shrink-0 text-[var(--link)]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link className="journey-action" href="/search">
        Search another route
      </Link>
    </div>
  );
}
