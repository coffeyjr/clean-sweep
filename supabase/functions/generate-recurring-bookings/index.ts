import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const supabaseUrl = Deno.env.get('PROJECT_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? '';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

const addMonths = (date: Date, months: number) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const target = new Date(year, month + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return target;
};

const formatDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const buildOccurrences = (pattern: string, start: Date, end: Date) => {
  const dates: string[] = [];
  let cursor = new Date(start);
  while (cursor <= end) {
    dates.push(formatDate(cursor));
    if (pattern === 'weekly') {
      cursor.setDate(cursor.getDate() + 7);
    } else if (pattern === 'biweekly') {
      cursor.setDate(cursor.getDate() + 14);
    } else if (pattern === 'monthly') {
      cursor = addMonths(cursor, 1);
    } else if (pattern === 'bimonthly') {
      cursor = addMonths(cursor, 2);
    } else if (pattern === 'quarterly') {
      cursor = addMonths(cursor, 3);
    } else {
      break;
    }
  }
  return dates;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  try {
    const today = new Date();
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 56); // 8 weeks

    const { data: recurring, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('is_recurring', true)
      .neq('status', 'cancelled');

    if (error) {
      return new Response(JSON.stringify({ ok: false, error: error.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    let created = 0;

    for (const booking of recurring ?? []) {
      const pattern = booking.recurrence_pattern as string | null;
      const seriesId = booking.recurrence_series_id as string | null;
      const anchorDate = new Date(`${booking.date}T00:00:00`);
      if (!pattern || !seriesId) continue;

      const occurrences = buildOccurrences(pattern, anchorDate, horizon);

      for (const date of occurrences) {
        if (date === booking.date) continue;
        if (new Date(`${date}T00:00:00`) < today) continue;
        if (booking.recurrence_end_date && date > booking.recurrence_end_date) continue;

        const { data: existing } = await supabase
          .from('bookings')
          .select('id')
          .eq('date', date)
          .eq('time_window', booking.time_window)
          .neq('status', 'cancelled')
          .limit(1);

        if (existing && existing.length > 0) continue;

        const { error: insertError } = await supabase.from('bookings').insert({
          full_name: booking.full_name,
          email: booking.email,
          phone: booking.phone,
          address: booking.address,
          square_feet: booking.square_feet,
          service_type: booking.service_type,
          bedrooms: booking.bedrooms,
          bathrooms: booking.bathrooms,
          date,
          time_window: booking.time_window,
          notes: booking.notes,
          status: 'new',
          agreement_accepted: booking.agreement_accepted,
          signature: booking.signature,
          signature_image: booking.signature_image,
          is_recurring: true,
          recurrence_pattern: pattern,
          recurrence_series_id: seriesId,
          recurrence_end_date: booking.recurrence_end_date ?? null
        });

        if (!insertError) {
          created += 1;
        }
      }
    }

    return new Response(JSON.stringify({ ok: true, created }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
});
