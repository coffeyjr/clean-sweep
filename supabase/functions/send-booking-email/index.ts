import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
// Support both our older secret names and Supabase's standard names.
const supabaseUrl = Deno.env.get('PROJECT_URL') ?? Deno.env.get('SUPABASE_URL') ?? '';
const supabaseServiceKey =
  Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ownerEmail = Deno.env.get('OWNER_EMAIL') ?? '';
// Resend requires a verified sender domain. In development/testing, `onboarding@resend.dev` is the safe default.
const fromEmail = Deno.env.get('FROM_EMAIL') ?? 'onboarding@resend.dev';
const replyToEmail = Deno.env.get('REPLY_TO_EMAIL') ?? 'jacksonrcoffey@gmail.com';
const contactEmail = Deno.env.get('CONTACT_EMAIL') ?? 'jacksonrcoffey@gmail.com';
// Optional override for Resend test-mode: redirect all outgoing emails to a single address.
// Useful while your domain/sender isn't verified in Resend.
const resendForceTo = Deno.env.get('RESEND_FORCE_TO') ?? '';
const siteUrl = Deno.env.get('SITE_URL') ?? '';
const googleReviewUrl = Deno.env.get('GOOGLE_REVIEW_URL') ?? '';
const facebookReviewUrl = Deno.env.get('FACEBOOK_REVIEW_URL') ?? '';
const brandPrimary = '#013662';
const brandPrimarySoft = '#e8eff5';
const successSoft = '#eef8f1';
const mutedText = '#64748b';

const formatStatus = (value: string | null | undefined) => (value ?? '').replace(/_/g, ' ').trim();

const statusPill = (status: string) => {
  const normalized = status.toLowerCase();
  if (normalized === 'completed') {
    return {
      bg: '#86AA60',
      color: '#ffffff',
      border: '#86AA60'
    };
  }
  return {
    bg: brandPrimarySoft,
    color: brandPrimary,
    border: '#cbd5e1'
  };
};

const getSupabase = () => {
  if (!supabaseUrl) {
    throw new Error('Missing Supabase URL (set PROJECT_URL or SUPABASE_URL).');
  }
  if (!supabaseServiceKey) {
    throw new Error('Missing Supabase service key (set SERVICE_ROLE_KEY or SUPABASE_SERVICE_ROLE_KEY).');
  }
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false }
  });
};

const sendEmail = async (payload: {
  to: string | string[];
  subject: string;
  html: string;
}) => {
  if (!resendKey) {
    throw new Error('Missing RESEND_API_KEY');
  }

  const intendedTo = payload.to;
  const actualTo = resendForceTo ? resendForceTo : intendedTo;
  const subject = resendForceTo ? `[TEST MODE] ${payload.subject}` : payload.subject;
  const intendedLabel = Array.isArray(intendedTo) ? intendedTo.join(', ') : intendedTo;
  const actualToLabel = Array.isArray(actualTo) ? actualTo.join(', ') : actualTo;

  const banner = resendForceTo
    ? `
      <div style="margin:0 0 14px;padding:12px 14px;border-radius:12px;border:1px solid #fed7aa;background:#fff7ed;color:#7c2d12;font-size:13px;line-height:1.35;">
        <strong>Test mode:</strong> This email was redirected to <strong>${actualToLabel}</strong>.
        <div style="margin-top:6px;color:#9a3412;">Intended recipient: ${intendedLabel}</div>
      </div>
    `
    : '';

  const html = banner ? `${banner}${payload.html}` : payload.html;

  // Helpful in Supabase logs when debugging 500s (do not log secrets).
  console.log('[send-booking-email] sending', {
    intendedTo: payload.to,
    actualTo,
    forcedTo: Boolean(resendForceTo),
    subject: payload.subject,
    from: fromEmail,
    hasSiteUrl: Boolean(siteUrl),
    hasOwnerEmail: Boolean(ownerEmail)
  });

  const attemptSend = async (to: string | string[], subjectLine: string, htmlBody: string) => {
    return await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to,
        reply_to: replyToEmail,
        subject: subjectLine,
        html: htmlBody
      })
    });
  };

  let response = await attemptSend(actualTo, subject, html);

  // If we're in Resend testing restrictions, redirect to CONTACT_EMAIL so the workflow can still be tested.
  if (!response.ok && response.status === 403 && !resendForceTo && contactEmail) {
    const text = await response.text();
    if (text.includes('You can only send testing emails to your own email address')) {
      console.warn('[send-booking-email] resend test-mode restriction; redirecting to contact email');
      response = await attemptSend(contactEmail, `[TEST MODE] ${payload.subject}`, `
        <div style="margin:0 0 14px;padding:12px 14px;border-radius:12px;border:1px solid #fed7aa;background:#fff7ed;color:#7c2d12;font-size:13px;line-height:1.35;">
          <strong>Test mode:</strong> Resend is restricting recipients. This email was redirected to <strong>${contactEmail}</strong>.
          <div style="margin-top:6px;color:#9a3412;">Intended recipient: ${intendedLabel}</div>
        </div>
        ${payload.html}
      `);
      if (response.ok) return;
      const retryText = await response.text();
      throw new Error(`Resend error: ${response.status} ${retryText}`);
    }
    throw new Error(`Resend error: ${response.status} ${text}`);
  }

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

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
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
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const supabase = getSupabase();
    const { data: booking, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .single();

    if (error || !booking) {
      return new Response(JSON.stringify({ ok: false, error: error?.message ?? 'Booking not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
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
    const productSensitivityLabel =
      booking.product_sensitivity === null || booking.product_sensitivity === undefined
        ? '—'
        : booking.product_sensitivity
        ? booking.product_sensitivity_details || 'Yes'
        : 'No';
    const currentStatus = formatStatus(booking.status);
    const currentStatusPill = statusPill(booking.status ?? '');

    const baseDetails = `
      <div style="margin:16px 0;padding:12px 14px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${mutedText};">Appointment</p>
        <p style="margin:0;font-size:14px;color:#0b1f17;font-weight:600;">${booking.date} at ${booking.time_window}</p>
        <p style="margin:5px 0 0;font-size:12px;color:${mutedText};">${booking.is_recurring ? `Recurring: ${booking.recurrence_pattern}` : 'One-time cleaning'}</p>
      </div>

      <div style="margin:0 0 12px;padding:12px 14px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${mutedText};">Service Details</p>
        <p style="margin:0;font-size:14px;color:#0b1f17;font-weight:600;">${booking.service_type}</p>
        <p style="margin:5px 0 0;font-size:12px;color:${mutedText};">Beds: ${booking.bedrooms ?? '—'} | Baths: ${booking.bathrooms ?? '—'} | Sq ft: ${booking.square_feet ?? '—'}</p>
        <p style="margin:5px 0 0;font-size:12px;color:${mutedText};">Pets: ${petsLabel}</p>
        <p style="margin:5px 0 0;font-size:12px;color:${mutedText};">Product sensitivity: ${productSensitivityLabel}</p>
      </div>

      <div style="margin:0 0 12px;padding:12px 14px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${mutedText};">Location</p>
        <p style="margin:0;font-size:13px;color:#0b1f17;">${booking.address}</p>
      </div>

      <div style="margin:0 0 12px;padding:12px 14px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${mutedText};">Contact</p>
        <p style="margin:0;font-size:13px;color:#0b1f17;">${booking.email}</p>
        <p style="margin:5px 0 0;font-size:12px;color:${mutedText};">${booking.phone}</p>
      </div>

      <div style="margin:0 0 12px;padding:12px 14px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:12px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${mutedText};">Notes</p>
        <p style="margin:0;font-size:13px;color:#0b1f17;">${booking.notes ?? 'None'}</p>
      </div>
    `;

    const manageLink = booking.manage_token && siteUrl ? `${siteUrl}/manage?token=${booking.manage_token}` : '';
    const canManage = Boolean(manageLink) && booking.status !== 'completed';

    const logoUrl = siteUrl ? `${siteUrl}/clean-sweep-logo-512.png` : '';
    const emailShell = (
      title: string,
      body: string,
      buttonLabel = 'Manage your appointment',
      buttonUrl?: string
    ) => `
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
            <div style="margin:0 0 14px;">
              <span style="display:inline-block;border:1px solid ${currentStatusPill.border};background:${currentStatusPill.bg};color:${currentStatusPill.color};border-radius:999px;padding:6px 10px;font-size:12px;font-weight:600;text-transform:capitalize;">
                Status: ${currentStatus}
              </span>
            </div>
            ${body}
            ${(() => {
              const href = buttonUrl ?? (canManage ? manageLink : '');
              return href
                ? `<p style="margin-top:18px;"><a href="${href}" style="display:inline-block;background:${brandPrimary};color:#ffffff;text-decoration:none;padding:11px 16px;border-radius:10px;font-size:13px;font-weight:600;">${buttonLabel}</a></p>`
                : '';
            })()}
          </div>
          <div style="padding:14px 26px;background:#f8fafc;font-size:12px;color:#6b7280;">
            Clean Sweep | (423) 470-1429 | ${contactEmail}
          </div>
        </div>
      </div>
    `;

    if (payload.action === 'request-approval') {
      if (!booking.final_price) {
        return new Response(JSON.stringify({ ok: false, error: 'Final price not set yet.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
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
            <div style="margin:0 0 16px;padding:12px 16px;background:${successSoft};border-radius:12px;color:#1f2937;font-size:14px;">
              <strong>Final price:</strong> $${booking.final_price}
            </div>
            ${baseDetails}
          `,
          'Review & sign to confirm'
        )
      });

      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (eventType === 'INSERT') {
      const subject = 'We received your cleaning request';
      const html = emailShell(
        'Thanks for your request',
        `
          <p style="margin:0 0 10px;color:#374151;font-size:14px;">We’ve received your request and will schedule an onsite evaluation to confirm the final price and timing. We’ll follow up within one business day.</p>
          <p style="margin:0 0 16px;color:#6b7280;font-size:13px;">Your estimate is preliminary. Final pricing is confirmed after the onsite evaluation.</p>
          ${baseDetails}
          <div style="margin-top:16px;padding:12px 16px;background:${successSoft};border-radius:12px;color:#1f2937;font-size:13px;">
            <strong>Booking ID:</strong> ${booking.id}
          </div>
        `
      );

      await sendEmail({ to: booking.email, subject, html });

      if (ownerEmail) {
        const estimateRange = booking.estimated_price
          ? `${Math.round(booking.estimated_price * 0.9)}–${Math.round(booking.estimated_price * 1.1)}`
          : null;
        const dashboardLink = siteUrl ? `${siteUrl}/dashboard/bookings/${booking.id}` : '';
        await sendEmail({
          to: ownerEmail,
          subject: `New booking request • ${booking.full_name}`,
          html: emailShell(
            'New booking request',
            `
              <p style="margin:0 0 10px;color:#374151;font-size:14px;"><strong>Customer:</strong> ${booking.full_name}</p>
              <p style="margin:0 0 16px;color:#374151;font-size:14px;"><strong>Contact:</strong> ${booking.email} • ${booking.phone}</p>
              <p style="margin:0 0 16px;color:#374151;font-size:14px;"><strong>Estimated price:</strong> ${booking.estimated_price ? `$${booking.estimated_price}${estimateRange ? ` (range $${estimateRange})` : ''}` : 'Not set'}</p>
              ${baseDetails}
              <p style="margin-top:16px;font-size:14px;color:#374151;"><strong>Status:</strong> ${currentStatus}</p>
            `,
            'Open booking details',
            dashboardLink || undefined
          )
        });
      }
    }

    if (eventType === 'UPDATE') {
      const previous =
        (payload.old_record?.status as string | undefined) ??
        (payload.old_status as string | undefined);
      const current = booking.status as string;
      const prettyStatus = formatStatus(current);
      const previousPrettyStatus = formatStatus(previous);
      if (previous && previous !== current) {
        if (current === 'completed') {
          const reviewButtons = [
            googleReviewUrl
              ? `<a href="${googleReviewUrl}" style="display:inline-block;background:${brandPrimary};color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;margin-right:8px;">Leave a Google review</a>`
              : '',
            facebookReviewUrl
              ? `<a href="${facebookReviewUrl}" style="display:inline-block;background:#1877f2;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;">Leave a Facebook review</a>`
              : ''
          ]
            .filter(Boolean)
            .join('');

          await sendEmail({
            to: booking.email,
            subject: 'Thank you for choosing Clean Sweep',
            html: emailShell(
              'Thanks for having us',
              `
                <p style="margin:0 0 12px;color:#374151;font-size:14px;">
                  We appreciate the opportunity to care for your home.
                </p>
                <p style="margin:0 0 16px;color:#374151;font-size:14px;">
                  If you have a moment, a review on Google or Facebook helps us tremendously.
                </p>
                ${reviewButtons ? `<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;">${reviewButtons}</div>` : ''}
              `
            )
          });
        } else {
          const subject = current === 'confirmed' ? 'Your cleaning is confirmed' : `Your booking is now ${prettyStatus}`;
          const statusMessage =
            current === 'confirmed'
              ? 'Your final price has been approved and your appointment is confirmed. We’ll see you soon!'
              : `Your booking status changed from <strong>${previousPrettyStatus}</strong> to <strong>${prettyStatus}</strong>.`;
          await sendEmail({
            to: booking.email,
            subject,
            html: emailShell(
              current === 'confirmed' ? 'You’re confirmed' : 'Booking status updated',
              `
                <p style="margin:0 0 16px;color:#374151;font-size:14px;">${statusMessage}</p>
                ${current === 'confirmed' && booking.final_price ? `<div style="margin:0 0 16px;padding:12px 16px;background:${successSoft};border-radius:12px;color:#1f2937;font-size:14px;"><strong>Final price:</strong> $${booking.final_price}</div>` : ''}
                ${baseDetails}
                <div style="margin-top:16px;padding:12px 16px;background:${successSoft};border-radius:12px;color:#1f2937;font-size:13px;">
                  <strong>Booking ID:</strong> ${booking.id}
                </div>
              `
            )
          });
        }
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[send-booking-email] error', message);
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
});
