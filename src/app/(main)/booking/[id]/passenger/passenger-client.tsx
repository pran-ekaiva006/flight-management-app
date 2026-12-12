'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PassengerForm } from '@/features/booking/components/passenger-form';
import { createBookingAction } from '@/features/booking/actions/create-booking-action';
import type { PassengerInput } from '@/features/booking/schemas/passenger-schema';

export function PassengerPageClient({
  flightId,
  seatId,
  total,
}: {
  flightId: string;
  seatId: string;
  total: number;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function submit(data: PassengerInput) {
    setPending(true);
    setError('');
    try {
      const result = await createBookingAction({ flightId, seatId, ...data });
      if (result.bookingId) {
        router.push(`/booking/confirmation/${result.bookingId}`);
        return;
      }
      setError(result.error || 'Could not confirm this booking.');
    } catch {
      setError(
        'Check My Bookings before retrying. The confirmation could not be loaded.',
      );
    }
    setPending(false);
  }
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <PassengerForm onSubmit={submit} isSubmitting={pending} total={total} />
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
