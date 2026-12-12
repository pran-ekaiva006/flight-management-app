import Link from 'next/link';
import type { FlightSearchResult } from '../types/flight';
import { startingFare } from '../types/flight';

export function FlightResultCard({ flight }: { flight: FlightSearchResult }) {
  const time = (value: string) =>
    new Date(value).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  const seats = flight.totalAvailableSeats;
  return (
    <article
      aria-label={flight.flight_no}
      className="grid items-center gap-4 rounded-xl border border-border bg-card p-4 sm:p-5 lg:grid-cols-[1fr_1.5fr_1fr]"
    >
      <div>
        <h3 className="font-semibold">{flight.flight_no}</h3>
        <p className="text-sm text-muted">{flight.aircraft_type}</p>
        <p className="mt-1 text-sm font-medium">
          {seats === 1 ? 'Last seat available' : `${seats} seats available`}
        </p>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div>
          <p className="text-sm font-medium text-muted">{flight.origin}</p>
          <time className="text-2xl font-semibold tabular-nums">
            {time(flight.departs_at)}
          </time>
        </div>
        <div className="text-center text-xs text-muted">
          <p>
            {Math.floor(flight.durationMinutes / 60)}h{' '}
            {flight.durationMinutes % 60}m
          </p>
          <hr className="my-1 border-border" />
          Direct
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-muted">{flight.destination}</p>
          <time className="text-2xl font-semibold tabular-nums">
            {time(flight.arrives_at)}
          </time>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-border pt-3 lg:justify-end lg:border-0 lg:pt-0">
        <div>
          <p className="text-xs text-muted">From</p>
          <p className="text-xl font-semibold tabular-nums">
            ₹{startingFare(flight).toLocaleString('en-IN')}
          </p>
        </div>
        <Link
          className="journey-action"
          prefetch={false}
          aria-label={`Select ${flight.flight_no}`}
          href={`/booking/${flight.id}?passengers=1`}
        >
          Select
        </Link>
      </div>
    </article>
  );
}
