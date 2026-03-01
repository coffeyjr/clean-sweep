import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const supabaseUrl = Deno.env.get('PROJECT_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? '';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

type RequestBody = {
  action: 'get' | 'update' | 'cancel' | 'approve';
  token: string;
  date?: string;
  time_window?: string;
  additional_notes?: string;
  signature_image?: string;
  cancel_reason?: string;
  cancel_details?: string;
};

const validActions = new Set<RequestBody['action']>(['get', 'update', 'cancel', 'approve']);
const uuidLikePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isExpired = (booking: { status?: string | null; manage_token_expires_at?: string | null }) => {
  if (booking.status !== 'completed') return false;
  if (!booking.manage_token_expires_at) return true;
  return new Date(booking.manage_token_expires_at).getTime() < Date.now();
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  try {
    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(JSON.stringify({ ok: false, error: 'Server configuration error: missing PROJECT_URL or SERVICE_ROLE_KEY.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const body = (await req.json()) as RequestBody;
    if (!body?.token || !body?.action) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing token or action' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (!validActions.has(body.action)) {
      return new Response(JSON.stringify({ ok: false, error: 'Unsupported action' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (!uuidLikePattern.test(body.token)) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid token' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const { data: booking, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('manage_token', body.token)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid or expired link.' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }
      return new Response(JSON.stringify({ ok: false, error: 'Database lookup failed.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (!booking) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid or expired link.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (isExpired(booking)) {
      return new Response(JSON.stringify({ ok: false, error: 'This link has expired.' }), {
        status: 410,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (body.action === 'get') {
      let onsiteEvalRequired = booking.onsite_eval_required;
      if (onsiteEvalRequired === null || onsiteEvalRequired === undefined) {
        if (booking.is_recurring) {
          onsiteEvalRequired = false;
        } else {
          const { count } = await supabase
            .from('bookings')
            .select('id', { count: 'exact', head: true })
            .eq('email', booking.email)
            .neq('id', booking.id);
          onsiteEvalRequired = (count ?? 0) === 0;
        }
      }

      return new Response(
        JSON.stringify({
          ok: true,
          booking: {
            id: booking.id,
            full_name: booking.full_name,
            email: booking.email,
            phone: booking.phone,
            address: booking.address,
            city: booking.city,
            state: booking.state,
            zip: booking.zip,
            service_type: booking.service_type,
            date: booking.date,
            time_window: booking.time_window,
            notes: booking.notes,
            status: booking.status,
            estimated_price: booking.estimated_price,
            final_price: booking.final_price,
            final_price_approved: booking.final_price_approved,
            final_price_approved_at: booking.final_price_approved_at,
            agreement_accepted: booking.agreement_accepted,
            signature_image: booking.signature_image,
            approval_requested_at: booking.approval_requested_at,
            onsite_eval_date: booking.onsite_eval_date,
            onsite_eval_time_window: booking.onsite_eval_time_window,
            onsite_eval_required: onsiteEvalRequired
          }
        }),
        { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    if (body.action === 'cancel') {
      const reason = body.cancel_reason?.trim();
      const details = body.cancel_details?.trim();
      const reasonText = reason ? `Reason: ${reason}` : '';
      const detailsText = details ? `Details: ${details}` : '';
      const cancellationNote = [reasonText, detailsText].filter(Boolean).join(' | ');
      const combinedNotes = cancellationNote
        ? `${booking.notes ?? ''}${booking.notes ? '\n\n' : ''}Customer cancellation (${new Date().toLocaleString()}): ${cancellationNote}`
        : booking.notes;

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled', notes: combinedNotes })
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
      if (booking.final_price_approved || booking.final_price_approved_at) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: 'Rescheduling is locked after final approval. Please contact us for changes.'
          }),
          {
            status: 409,
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
          }
        );
      }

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

    if (body.action === 'approve') {
      if (!booking.final_price) {
        return new Response(JSON.stringify({ ok: false, error: 'Final service total is not set yet.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }
      if (!body.signature_image) {
        return new Response(JSON.stringify({ ok: false, error: 'Signature required.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }

      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          status: 'confirmed',
          agreement_accepted: true,
          signature: null,
          signature_image: body.signature_image,
          final_price_approved: true,
          final_price_approved_at: new Date().toISOString()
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
            status: 'confirmed',
            final_price: booking.final_price,
            final_price_approved: true,
            final_price_approved_at: new Date().toISOString()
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
