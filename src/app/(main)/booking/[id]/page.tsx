import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { PageHeader } from '@/components/shared/page-header';
import { fetchSeatsForFlight } from '@/features/seats/services/fetch-seats';
import {
  supportsTravelerCount,
  travelerMessage,
} from '@/features/flights/schemas/flight-search-schema';
import { BookingClient } from './booking-client';

export const metadata: Metadata = {
  title: 'Select Your Seat',
  description: 'Choose your preferred seat for your flight.',
};

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

interface BookingPageProps {
  params: { id: string };
  searchParams: { passengers?: string };
}

export default async function BookingPage({
  params,
  searchParams,
}: BookingPageProps) {
  if (!supportsTravelerCount(searchParams.passengers))
    return <p role="alert">{travelerMessage}</p>;

  const supabase = await createClient();

  let flight = null;
  let flightId = decodeURIComponent(params.id);

  // Just-in-time persistence for dynamic AirLabs and generated search results
  if (flightId.startsWith('airlabs__') || flightId.startsWith('generated__')) {
    const parts = flightId.split('__');
    const flight_no = parts[1];
    const origin = parts[2];
    const destination = parts[3];
    const departs_at = parts[4];
    const arrives_at = parts[5];
    const base_price_str = parts[6];
    const external_ref = parts[7] || null;

    if (
      !flight_no ||
      !origin ||
      !destination ||
      !departs_at ||
      !arrives_at ||
      !base_price_str
    ) {
      throw new Error(
        `Missing required flight properties in the URL. Parsed: ${JSON.stringify({ flight_no, origin, destination, departs_at, arrives_at, base_price_str })}`,
      );
    }

    const base_price = parseFloat(base_price_str) || 5000;

    const admin = createAdminClient();

    // Deduplicate: check if this flight was already persisted
    // Deduplicate: check if this flight was already persisted
    const { data: existing, error: existingError } = await admin
      .from('flights')
      .select('*')
      .eq('flight_no', flight_no)
      .eq('departs_at', departs_at)
      .maybeSingle();

    if (existingError) {
      return (
        <div className="p-8 bg-red-50 text-red-900 rounded-xl border border-red-200 m-8">
          <h2 className="text-xl font-bold mb-4">Database Query Error</h2>
          <pre className="p-4 bg-red-100 rounded text-sm overflow-auto">
            {JSON.stringify(existingError, null, 2)}
          </pre>
        </div>
      );
    } else if (existing) {
      flight = existing;
      flightId = existing.id;
    } else {
      // Insert flight on the fly
      const { data: inserted, error: insertError } = await admin
        .from('flights')
        .insert({
          flight_no,
          origin,
          destination,
          departs_at,
          arrives_at,
          aircraft_type: 'Unknown Aircraft',
          base_price,
          source: 'airlabs', // Use 'airlabs' to satisfy DB constraint flights_source_check
          external_ref,
        })
        .select('*')
        .single();

      if (insertError || !inserted) {
        console.error(
          '[BookingPage] Failed to insert flight just-in-time:',
          insertError,
        );
        return (
          <div className="p-8 bg-red-50 text-red-900 rounded-xl border border-red-200 m-8">
            <h2 className="text-xl font-bold mb-4">Database Insert Error</h2>
            <p className="mb-2">
              We could not save the flight to the database. Please show this
              error to the developer:
            </p>
            <pre className="p-4 bg-red-100 rounded text-sm overflow-auto">
              {JSON.stringify(insertError, null, 2)}
            </pre>
            <p className="mt-4 font-mono text-xs">
              Payload:{' '}
              {JSON.stringify({
                flight_no,
                origin,
                destination,
                departs_at,
                arrives_at,
                base_price,
                source: 'airlabs',
              })}
            </p>
          </div>
        );
      }

      // Generate seat map for the inserted flight
      const { error: seatMapError } = await admin.rpc('generate_seat_map', {
        p_flight_id: inserted.id,
      });

      if (seatMapError) {
        console.warn(
          '[BookingPage] Failed to generate seat map just-in-time:',
          seatMapError,
        );
      }

      flight = inserted;
      flightId = inserted.id;
    }
  } else {
    // Normal database query for pre-existing flights
    const { data, error } = await supabase
      .from('flights')
      .select('*')
      .eq('id', flightId)
      .single();

    if (error || !data) {
      notFound();
    }
    flight = data;
  }

  // Fetch all seats for this flight
  let seats = await fetchSeatsForFlight(flightId);

  // Self-healing: if the flight exists but has no seats (e.g. from a manual insert), generate them now
  if (seats.length === 0) {
    const admin = createAdminClient();
    await admin.rpc('generate_seat_map', { p_flight_id: flightId });
    seats = await fetchSeatsForFlight(flightId);
  }

  const departsAt = new Date(flight.departs_at);
  const arrivesAt = new Date(flight.arrives_at);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="Select your seat"
        description={`${flight.flight_no} · ${formatDate(departsAt)} · 1 traveler`}
      />
      <section
        aria-label="Flight schedule"
        className="flex items-center gap-5 rounded-xl border border-border bg-card p-4 sm:p-5"
      >
        <div>
          <p className="text-sm font-medium text-muted">{flight.origin}</p>
          <p className="text-2xl font-semibold tabular-nums">
            {formatTime(departsAt)}
          </p>
        </div>
        <div className="flex-1 text-center text-xs text-muted">
          <p>{flight.aircraft_type}</p>
          <hr className="my-1 border-border" />
          Direct
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-muted">{flight.destination}</p>
          <p className="text-2xl font-semibold tabular-nums">
            {formatTime(arrivesAt)}
          </p>
        </div>
      </section>

      {/* Interactive seat map (client component) */}
      <BookingClient
        flightId={flightId}
        initialSeats={seats}
        basePrice={flight.base_price}
      />
    </div>
  );
}
