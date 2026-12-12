import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { getCheckoutSeat } from '@/features/booking/utils/checkout-seat';
import {
  supportsTravelerCount,
  travelerMessage,
} from '@/features/flights/schemas/flight-search-schema';
import { PassengerPageClient } from './passenger-client';

export const metadata = { title: 'Passenger details' };

export default async function PassengerPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { seat?: string; passengers?: string };
}) {
  if (!supportsTravelerCount(searchParams.passengers))
    return <p role="alert">{travelerMessage}</p>;
  const seat =
    searchParams.seat && (await getCheckoutSeat(params.id, searchParams.seat));
  if (!seat || !seat.is_available)
    return (
      <div className="space-y-4">
        <p role="alert">Choose an available seat to continue.</p>
        <Link href={`/booking/${params.id}`} className="journey-action">
          Choose seat
        </Link>
      </div>
    );
  const flight = seat.flights;
  const time = (value: string) =>
    new Date(value).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader
        title="Passenger details"
        description="Enter the name and details from your travel document."
      />
      <section className="rounded-xl border border-border bg-card p-5">
        <p className="text-sm text-muted">
          {flight.flight_no} ·{' '}
          {new Date(flight.departs_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}{' '}
          · 1 traveler
        </p>
        <h2 className="mt-1 text-xl font-semibold">
          {flight.origin} {time(flight.departs_at)} → {flight.destination}{' '}
          {time(flight.arrives_at)}
        </h2>
        <p className="mt-3 text-sm">
          Seat <strong>{seat.seat_number}</strong> ·{' '}
          <span className="capitalize">{seat.class}</span>
        </p>
      </section>
      <PassengerPageClient
        flightId={params.id}
        seatId={searchParams.seat!}
        total={seat.total}
      />
    </div>
  );
}
