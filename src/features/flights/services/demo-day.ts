import { createClient } from '@/lib/supabase/server';
import { today } from '../utils/calendar';

export async function sampleDay() {
  if (process.env.SKYBOOKER_LOCAL_DEMO !== '1') return;
  const db = await createClient();
  const { data } = await db
    .from('flights')
    .select('departs_at')
    .eq('flight_no', 'SB-101')
    .gte('departs_at', new Date().toISOString())
    .maybeSingle();
  if (data) return today(new Date(data.departs_at));
}
