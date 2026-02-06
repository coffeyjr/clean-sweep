import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
const supabaseUrl = Deno.env.get('PROJECT_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? '';
const ownerEmail = Deno.env.get('OWNER_EMAIL') ?? '';
const fromEmail = Deno.env.get('FROM_EMAIL') ?? 'onboarding@resend.dev';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

const sendEmail = async (payload: {
  to: string | string[];
  subject: string;
  html: string;
}) => {
  if (!resendKey) {
    throw new Error('Missing RESEND_API_KEY');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: payload.to,
      subject: payload.subject,
      html: payload.html
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Resend error: ${response.status} ${text}`);
  }
};

type WebhookPayload = {
  type?: 'INSERT' | 'UPDATE' | 'DELETE';
  table?: string;
  schema?: string;
  record?: Record<string, unknown> | null;
  old_record?: Record<string, unknown> | null;
  event?: 'INSERT' | 'UPDATE';
  id?: string;
  old_status?: string;
};

serve(async (req) => {
  try {
    const payload = (await req.json()) as WebhookPayload;
    const record = payload.record ?? {};
    const bookingId = (record.id as string | undefined) ?? payload.id;
    const eventType = payload.type ?? payload.event ?? 'INSERT';

    if (!bookingId) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing booking id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { data: booking, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .single();

    if (error || !booking) {
      return new Response(JSON.stringify({ ok: false, error: error?.message ?? 'Booking not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const baseDetails = `
      <p><strong>Service:</strong> ${booking.service_type}</p>
      <p><strong>Date:</strong> ${booking.date} (${booking.time_window})</p>
      <p><strong>Address:</strong> ${booking.address}</p>
      <p><strong>Bedrooms:</strong> ${booking.bedrooms ?? 'N/A'}</p>
      <p><strong>Bathrooms:</strong> ${booking.bathrooms ?? 'N/A'}</p>
      <p><strong>Square feet:</strong> ${booking.square_feet ?? 'N/A'}</p>
      <p><strong>Notes:</strong> ${booking.notes ?? 'None'}</p>
    `;

    if (eventType === 'INSERT') {
      const subject = 'We received your booking request';
      const html = `
        <h2>Thanks for booking with Clean Sweep</h2>
        <p>We have received your request and will confirm availability shortly.</p>
        ${baseDetails}
        <p><strong>Booking ID:</strong> ${booking.id}</p>
      `;

      await sendEmail({ to: booking.email, subject, html });

      if (ownerEmail) {
        await sendEmail({
          to: ownerEmail,
          subject: `New booking request • ${booking.full_name}`,
          html: `
            <h2>New booking request</h2>
            <p><strong>Customer:</strong> ${booking.full_name}</p>
            <p><strong>Contact:</strong> ${booking.email} • ${booking.phone}</p>
            ${baseDetails}
            <p><strong>Status:</strong> ${booking.status}</p>
          `
        });
      }
    }

    if (eventType === 'UPDATE') {
      const previous =
        (payload.old_record?.status as string | undefined) ??
        (payload.old_status as string | undefined);
      const current = booking.status as string;

      if (previous && previous !== current) {
        await sendEmail({
          to: booking.email,
          subject: `Your booking is now ${current}`,
          html: `
            <h2>Booking status updated</h2>
            <p>Your booking status changed from <strong>${previous}</strong> to <strong>${current}</strong>.</p>
            ${baseDetails}
            <p><strong>Booking ID:</strong> ${booking.id}</p>
          `
        });
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
