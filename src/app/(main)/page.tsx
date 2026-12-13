import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { HomeSearch } from '@/features/flights/components/flight-search-form';
import {
  getAirportName,
  ROUTE_DEFINITIONS,
} from '@/features/flights/utils/airport-codes';
import { searchUrl } from '@/features/flights/schemas/flight-search-schema';
import { addDays, today } from '@/features/flights/utils/calendar';
import { sampleDay } from '@/features/flights/services/demo-day';

const photos = { BOM: 'mumbai', GOI: 'goa', JAI: 'jaipur', DXB: 'dubai' };

export default async function HomePage() {
  const demoDate = await sampleDay();

  return (
    <div className="home">
      <div className="skyline">
        <picture>
          <source
            media="(max-width: 700px)"
            srcSet="/images/routes/wing-small.webp"
          />
          <Image
            loading="eager"
            unoptimized
            src="/images/routes/wing.webp"
            alt=""
            fill
          />
        </picture>
        <div className="shell">
          <h1>Find your next flight</h1>
        </div>
      </div>
      <div className="shell booking-area">
        <HomeSearch demoDate={demoDate} />
        <p className="demo-note">
          {demoDate ? 'Demo flights run from Delhi to Mumbai. ' : 'Demo only. '}
          Fares and availability are simulated.
        </p>
        <section aria-labelledby="explore" className="explore">
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2 id="explore">Explore from Delhi</h2>
            <Link href="/destinations" className="all-routes">
              All destinations <ArrowRight size={17} />
            </Link>
          </div>
          <div className="route-grid">
            {Object.entries(photos).map(([destination, photo]) => {
              const route = ROUTE_DEFINITIONS.find(
                (r) => r.origin === 'DEL' && r.destination === destination,
              );
              if (!route) return null;
              const href = searchUrl({
                origin: 'DEL',
                destination,
                departureDate: demoDate ?? addDays(today(), 1),
              });
              return (
                <Link href={href} key={destination} prefetch={false}>
                  <div className="route-photo">
                    <Image
                      unoptimized
                      fill
                      src={`/images/routes/${photo}.webp`}
                      alt=""
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3>{getAirportName(destination)}</h3>
                    <ArrowUpRight size={18} aria-hidden />
                  </div>
                  <p>
                    DEL → {destination} <span>·</span>{' '}
                    {route.distanceKm.toLocaleString('en-IN')} km
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
