import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
const supabaseUrl = Deno.env.get('PROJECT_URL') ?? '';
const supabaseServiceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? '';
const ownerEmail = Deno.env.get('OWNER_EMAIL') ?? '';
const fromEmail = Deno.env.get('FROM_EMAIL') ?? 'onboarding@resend.dev';
const siteUrl = Deno.env.get('SITE_URL') ?? '';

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
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;color:#6b7280;">Service</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.service_type}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Date</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.date} (${booking.time_window})</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Address</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.address}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Bedrooms</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.bedrooms ?? 'N/A'}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Bathrooms</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.bathrooms ?? 'N/A'}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Square feet</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.square_feet ?? 'N/A'}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Recurring</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.is_recurring ? booking.recurrence_pattern : 'One-time'}</td></tr>
        <tr><td style="padding:6px 0;color:#6b7280;">Notes</td><td style="padding:6px 0;font-weight:600;color:#0b1f17;">${booking.notes ?? 'None'}</td></tr>
      </table>
    `;

    const manageLink = booking.manage_token && siteUrl ? `${siteUrl}/manage?token=${booking.manage_token}` : '';

    const emailShell = (title: string, body: string) => `
      <div style="background:#f3f6f9;padding:24px 0;font-family:Arial,Helvetica,sans-serif;color:#0b1f17;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
          <div style="padding:20px 24px;background:#013662;color:#ffffff;">
            <div style="font-size:18px;font-weight:700;letter-spacing:0.4px;">Clean Sweep</div>
            <div style="font-size:13px;color:#dbe7f1;">Dust Bunnies Don&apos;t Have A Prayer</div>
          </div>
          <div style="padding:24px;">
            <h2 style="margin:0 0 12px;font-size:20px;color:#013662;">${title}</h2>
            ${body}
            ${manageLink ? `<p style="margin-top:18px;"><a href="${manageLink}" style="display:inline-block;background:#013662;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-size:13px;">Manage your booking</a></p>` : ''}
          </div>
          <div style="padding:16px 24px;background:#f8fafc;font-size:12px;color:#6b7280;">
            Clean Sweep • (423) 470-1429 • sgosnell81317@gmail.com
          </div>
        </div>
      </div>
    `;

    if (eventType === 'INSERT') {
      const subject = 'We received your booking request';
      const html = emailShell(
        'Thanks for booking with Clean Sweep',
        `
          <p style="margin:0 0 16px;color:#374151;font-size:14px;">We received your request and will confirm availability shortly.</p>
          ${baseDetails}
          <div style="margin-top:16px;padding:12px 16px;background:#eef5f1;border-radius:12px;color:#1f2937;font-size:13px;">
            <strong>Booking ID:</strong> ${booking.id}
          </div>
        `
      );

      await sendEmail({ to: booking.email, subject, html });

      if (ownerEmail) {
        await sendEmail({
          to: ownerEmail,
          subject: `New booking request • ${booking.full_name}`,
          html: emailShell(
            'New booking request',
            `
              <p style="margin:0 0 10px;color:#374151;font-size:14px;"><strong>Customer:</strong> ${booking.full_name}</p>
              <p style="margin:0 0 16px;color:#374151;font-size:14px;"><strong>Contact:</strong> ${booking.email} • ${booking.phone}</p>
              ${baseDetails}
              <p style="margin-top:16px;font-size:14px;color:#374151;"><strong>Status:</strong> ${booking.status}</p>
            `
          )
        });
      }
    }

    if (eventType === 'UPDATE') {
      const previous =
        (payload.old_record?.status as string | undefined) ??
        (payload.old_status as string | undefined);
      const current = booking.status as string;

      if (previous && previous !== current) {
        const subject = current === 'confirmed' ? 'Your cleaning is confirmed' : `Your booking is now ${current}`;
        const statusMessage =
          current === 'confirmed'
            ? 'Great news — your appointment is confirmed! We’ll see you soon.'
            : `Your booking status changed from <strong>${previous}</strong> to <strong>${current}</strong>.`;
        await sendEmail({
          to: booking.email,
          subject,
          html: emailShell(
            'Booking status updated',
            `
              <p style="margin:0 0 16px;color:#374151;font-size:14px;">${statusMessage}</p>
              ${baseDetails}
              <div style="margin-top:16px;padding:12px 16px;background:#eef5f1;border-radius:12px;color:#1f2937;font-size:13px;">
                <strong>Booking ID:</strong> ${booking.id}
              </div>
            `
          )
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
