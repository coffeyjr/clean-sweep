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
  action?: 'request-approval';
  booking_id?: string;
};

serve(async (req) => {
  try {
    const payload = (await req.json()) as WebhookPayload;
    const record = payload.record ?? {};
    const bookingId =
      (payload.booking_id as string | undefined) ??
      (record.id as string | undefined) ??
      payload.id;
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

    const petsLabel =
      booking.has_pets === null || booking.has_pets === undefined
        ? '—'
        : booking.has_pets
        ? [
            booking.pet_dogs ? `Dogs: ${booking.pet_dogs}` : null,
            booking.pet_cats ? `Cats: ${booking.pet_cats}` : null,
            booking.pet_other
              ? `Other: ${booking.pet_other}${booking.pet_other_details ? ` (${booking.pet_other_details})` : ''}`
              : null
          ]
            .filter(Boolean)
            .join(', ')
        : 'No';

    const baseDetails = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0;">
        <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:12px;">
          <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">Appointment</div>
          <div style="margin-top:6px;font-size:14px;color:#0b1f17;font-weight:600;">${booking.date} at ${booking.time_window}</div>
          <div style="margin-top:4px;font-size:12px;color:#6b7280;">${booking.is_recurring ? `Recurring: ${booking.recurrence_pattern}` : 'One-time cleaning'}</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:12px;">
          <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">Service</div>
          <div style="margin-top:6px;font-size:14px;color:#0b1f17;font-weight:600;">${booking.service_type}</div>
          <div style="margin-top:4px;font-size:12px;color:#6b7280;">Beds: ${booking.bedrooms ?? '—'} | Baths: ${booking.bathrooms ?? '—'} | Sq ft: ${booking.square_feet ?? '—'}</div>
          <div style="margin-top:4px;font-size:12px;color:#6b7280;">Pets: ${petsLabel}</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:12px;">
          <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">Location</div>
          <div style="margin-top:6px;font-size:13px;color:#0b1f17;">${booking.address}</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:12px;">
          <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">Contact</div>
          <div style="margin-top:6px;font-size:13px;color:#0b1f17;">${booking.email}</div>
          <div style="margin-top:4px;font-size:12px;color:#6b7280;">${booking.phone}</div>
        </div>
      </div>
      <div style="background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;padding:14px;">
        <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6b7280;">Notes</div>
        <div style="margin-top:6px;font-size:13px;color:#0b1f17;">${booking.notes ?? 'None'}</div>
      </div>
    `;

    const manageLink = booking.manage_token && siteUrl ? `${siteUrl}/manage?token=${booking.manage_token}` : '';
    const canManage = Boolean(manageLink) && booking.status !== 'completed';

    const logoUrl = siteUrl ? `${siteUrl}/clean-sweep-logo-512.png` : '';
    const emailShell = (title: string, body: string) => `
      <div style="background:#f3f6f9;padding:24px 0;font-family:'Plus Jakarta Sans', Arial, Helvetica, sans-serif;color:#0b1f17;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e5e7eb;">
          <div style="padding:22px 26px;background:#013662;color:#ffffff;">
            <div style="display:flex;align-items:center;gap:12px;">
              ${logoUrl ? `<img src="${logoUrl}" alt="Clean Sweep" style="width:40px;height:40px;border-radius:999px;background:#ffffff;padding:4px;object-fit:contain;" />` : ''}
              <div>
                <div style="font-size:18px;font-weight:700;letter-spacing:0.4px;">Clean Sweep</div>
                <div style="font-size:12px;color:#dbe7f1;margin-top:2px;">Dust Bunnies Don&apos;t Have A Prayer</div>
              </div>
            </div>
          </div>
          <div style="padding:26px;">
            <h2 style="margin:0 0 10px;font-size:20px;color:#013662;">${title}</h2>
            ${body}
            ${canManage ? `<p style="margin-top:18px;"><a href="${manageLink}" style="display:inline-block;background:#013662;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-size:13px;">Manage your booking</a></p>` : ''}
          </div>
          <div style="padding:14px 26px;background:#f8fafc;font-size:12px;color:#6b7280;">
            Clean Sweep | (423) 470-1429 | sgosnell81317@gmail.com
          </div>
        </div>
      </div>
    `;

    if (payload.action === 'request-approval') {
      if (!booking.final_price) {
        return new Response(JSON.stringify({ ok: false, error: 'Final price not set yet.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      await sendEmail({
        to: booking.email,
        subject: 'Please approve your final price',
        html: emailShell(
          'Final price ready for approval',
          `
            <p style="margin:0 0 12px;color:#374151;font-size:14px;">
              Your onsite evaluation is complete. Please review and approve your final price to confirm the booking.
            </p>
            <div style="margin:0 0 16px;padding:12px 16px;background:#eef5f1;border-radius:12px;color:#1f2937;font-size:14px;">
              <strong>Final price:</strong> $${booking.final_price}
            </div>
            ${baseDetails}
          `
        )
      });

      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (eventType === 'INSERT') {
      const subject = 'We received your booking request';
      const html = emailShell(
        'Thanks for booking with Clean Sweep',
        `
          <p style="margin:0 0 10px;color:#374151;font-size:14px;">We received your request and will confirm availability shortly.</p>
          <p style="margin:0 0 16px;color:#6b7280;font-size:13px;">Your estimate is preliminary. Final pricing is confirmed after the onsite evaluation.</p>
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
      const previousFinalPrice = payload.old_record?.final_price as number | null | undefined;
      const currentFinalPrice = booking.final_price as number | null | undefined;

      if (!previousFinalPrice && currentFinalPrice && current !== 'confirmed') {
        await sendEmail({
          to: booking.email,
          subject: 'Please approve your final price',
          html: emailShell(
            'Final price ready for approval',
            `
              <p style="margin:0 0 12px;color:#374151;font-size:14px;">
                Your onsite evaluation is complete. Please review and approve your final price to confirm the booking.
              </p>
              <div style="margin:0 0 16px;padding:12px 16px;background:#eef5f1;border-radius:12px;color:#1f2937;font-size:14px;">
                <strong>Final price:</strong> $${currentFinalPrice}
              </div>
              ${baseDetails}
            `
          )
        });
      }

      if (previous && previous !== current) {
        if (current === 'completed') {
          await sendEmail({
            to: booking.email,
            subject: 'Thank you for choosing Clean Sweep',
            html: emailShell(
              'Thank you for your cleaning!',
              `
                <p style="margin:0 0 12px;color:#374151;font-size:14px;">
                  It was a pleasure caring for your home today. We&apos;re grateful you trusted Clean Sweep.
                </p>
                <p style="margin:0 0 16px;color:#374151;font-size:14px;">
                  If you have a moment, we&apos;d love a review on Google or Facebook to help neighbors find us.
                </p>
                ${baseDetails}
                <div style="margin-top:16px;padding:12px 16px;background:#eef5f1;border-radius:12px;color:#1f2937;font-size:13px;">
                  <strong>Booking ID:</strong> ${booking.id}
                </div>
              `
            )
          });
        } else {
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
