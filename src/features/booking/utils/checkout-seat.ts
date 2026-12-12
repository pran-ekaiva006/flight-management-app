import { createClient } from '@/lib/supabase/server';

// Both the checkout page and server action resolve the price from the selected inventory.
export async function getCheckoutSeat(flightId: string, seatId: string) {
  const db = await createClient();
  const { data: seat } = await db
    .from('seats')
    .select(
      'seat_number, class, is_available, extra_fee, flights!inner(flight_no, origin, destination, departs_at, arrives_at, base_price)',
    )
    .eq('flight_id', flightId)
    .eq('id', seatId)
    .maybeSingle();
  if (!seat) return null;
  return { ...seat, total: seat.flights.base_price + seat.extra_fee };
}
