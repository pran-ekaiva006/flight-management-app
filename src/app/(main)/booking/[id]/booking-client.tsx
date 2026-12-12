'use client';

import { useState, useCallback } from 'react';
import { SeatMap } from '@/features/seats/components/seat-map';
import type { SeatData } from '@/features/seats/services/fetch-seats';
import { useFlightStore } from '@/store/flight-store';

interface BookingClientProps {
  flightId: string;
  initialSeats: SeatData[];
  basePrice: number;
}

export function BookingClient({
  flightId,
  initialSeats,
  basePrice,
}: BookingClientProps) {
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const { selectSeat } = useFlightStore();

  const handleSeatSelect = useCallback(
    (seat: SeatData) => {
      const newId = selectedSeatId === seat.id ? null : seat.id;
      setSelectedSeatId(newId);

      if (newId) {
        selectSeat({
          id: seat.id,
          seatNumber: seat.seat_number,
          class: seat.class,
          extraFee: seat.extra_fee,
          totalPrice: basePrice + seat.extra_fee,
        });
      }
    },
    [selectedSeatId, selectSeat, basePrice],
  );

  return (
    <SeatMap
      flightId={flightId}
      initialSeats={initialSeats}
      basePrice={basePrice}
      selectedSeatId={selectedSeatId}
      onSeatSelect={handleSeatSelect}
    />
  );
}
