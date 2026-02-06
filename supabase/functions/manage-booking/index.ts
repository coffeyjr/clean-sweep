import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const supabaseUrl = Deno.env.get('PROJECT_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? '';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

type RequestBody = {
  action: 'get' | 'update' | 'cancel';
  token: string;
  date?: string;
  time_window?: string;
  additional_notes?: string;
};

const isExpired = (expiresAt?: string | null) => {
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() < Date.now();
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
    const body = (await req.json()) as RequestBody;
    if (!body?.token || !body?.action) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing token or action' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const { data: booking, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('manage_token', body.token)
      .single();

    if (error || !booking) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid or expired link.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (isExpired(booking.manage_token_expires_at)) {
      return new Response(JSON.stringify({ ok: false, error: 'This link has expired.' }), {
        status: 410,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (body.action === 'get') {
      return new Response(
        JSON.stringify({
          ok: true,
          booking: {
            id: booking.id,
            full_name: booking.full_name,
            email: booking.email,
            phone: booking.phone,
            service_type: booking.service_type,
            date: booking.date,
            time_window: booking.time_window,
            notes: booking.notes,
            status: booking.status
          }
        }),
        { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    if (body.action === 'cancel') {
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', booking.id);

      if (updateError) {
        return new Response(JSON.stringify({ ok: false, error: updateError.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }

      return new Response(JSON.stringify({ ok: true, status: 'cancelled' }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (body.action === 'update') {
      if (!body.date || !body.time_window) {
        return new Response(JSON.stringify({ ok: false, error: 'Missing date or time window' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }

      const combinedNotes = body.additional_notes
        ? `${booking.notes ?? ''}${booking.notes ? '\n\n' : ''}Customer update (${new Date().toLocaleString()}): ${body.additional_notes}`
        : booking.notes;

      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          date: body.date,
          time_window: body.time_window,
          notes: combinedNotes
        })
        .eq('id', booking.id);

      if (updateError) {
        return new Response(JSON.stringify({ ok: false, error: updateError.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }

      return new Response(
        JSON.stringify({
          ok: true,
          booking: {
            id: booking.id,
            date: body.date,
            time_window: body.time_window,
            notes: combinedNotes,
            status: booking.status
          }
        }),
        { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    return new Response(JSON.stringify({ ok: false, error: 'Unsupported action' }), {
      status: 400,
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
