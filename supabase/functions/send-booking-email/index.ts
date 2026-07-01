import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
// Support both our older secret names and Supabase's standard names.
const supabaseUrl = Deno.env.get('PROJECT_URL') ?? Deno.env.get('SUPABASE_URL') ?? '';
const supabaseServiceKey =
  Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ownerEmail = Deno.env.get('OWNER_EMAIL') ?? '';
const fromEmail = Deno.env.get('FROM_EMAIL') ?? 'bookings@riseandshinetn.com';
const replyToEmail = Deno.env.get('REPLY_TO_EMAIL') ?? 'bookings@riseandshinetn.com';
const contactEmail = Deno.env.get('CONTACT_EMAIL') ?? 'hello@riseandshinetn.com';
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
const formatDisplayDate = (value: string | null | undefined) => {
  if (!value) return 'Date not set';
  const parts = value.split('-').map((p) => Number(p));
  if (parts.length !== 3 || parts.some((p) => Number.isNaN(p))) return value;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });
};
const formatDisplayTimeWindow = (value: string | null | undefined) => (value ?? '').replace(/\s*-\s*/g, ' – ');
const formatStatusBadgeLabel = (value: string | null | undefined) => {
  const normalized = (value ?? '').toLowerCase();
  if (normalized === 'new') return 'New Request Received';
  if (normalized === 'confirmed') return 'Confirmed';
  if (normalized === 'in_progress') return 'In Progress';
  if (normalized === 'completed') return 'Completed';
  if (normalized === 'cancelled') return 'Cancelled';
  return `Status: ${formatStatus(value) || 'Pending'}`;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const parseStructuredNotes = (raw: string | null | undefined) => {
  const lines = (raw ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  let preferredContact = '';
  let homeAccess = '';
  let addOns = '';
  const remaining: string[] = [];

  for (const line of lines) {
    if (/^Preferred contact method\s*:/i.test(line)) {
      preferredContact = line.replace(/^Preferred contact method\s*:\s*/i, '').trim();
      continue;
    }
    if (/^Home access\s*:/i.test(line)) {
      homeAccess = line.replace(/^Home access\s*:\s*/i, '').trim();
      continue;
    }
    if (/^Add-?ons requested\s*:/i.test(line)) {
      addOns = line.replace(/^Add-?ons requested\s*:\s*/i, '').trim();
      continue;
    }
    if (/^Add-?ons\s*:/i.test(line)) {
      addOns = line.replace(/^Add-?ons\s*:\s*/i, '').trim();
      continue;
    }
    remaining.push(line);
  }

  return {
    preferredContact,
    homeAccess,
    addOns,
    remaining
  };
};

const statusPill = (status: string) => {
  const normalized = status.toLowerCase();
  if (normalized === 'new') {
    return {
      bg: '#ecfdf3',
      color: '#166534',
      border: '#bbf7d0'
    };
  }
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

const awaitingApprovalPill = {
  bg: '#fff7ed',
  color: '#9a3412',
  border: '#fed7aa'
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
  action?: 'request-approval' | 'resend-manage-link';
  booking_id?: string;
  email?: string;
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
    const currentStatusPill = statusPill(booking.status ?? '');
    const statusBadgeLabel = formatStatusBadgeLabel(booking.status);
    const displayDate = formatDisplayDate(booking.date);
    const displayTimeWindow = formatDisplayTimeWindow(booking.time_window);
    const fullAddress = [booking.address, booking.city, booking.state, booking.zip].filter(Boolean).join(', ');
    const logoUrl = siteUrl ? `${siteUrl}/rise-and-shine-logo-512.png` : '';
    const sectionLabel = (text: string) => `
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:${mutedText};">
        ${text}
      </p>
    `;
    const homeDetails = [
      `${booking.bedrooms ?? '—'} Bed${booking.bedrooms === 1 ? '' : 's'}`,
      `${booking.bathrooms ?? '—'} Bath${booking.bathrooms === 1 ? '' : 's'}`,
      `${booking.square_feet ?? '—'} Sq Ft`
    ];
    const petDetails =
      booking.has_pets === null || booking.has_pets === undefined
        ? ['Not specified']
        : booking.has_pets
        ? [
            booking.pet_dogs ? `${booking.pet_dogs} Dog${booking.pet_dogs === 1 ? '' : 's'}` : null,
            booking.pet_cats ? `${booking.pet_cats} Cat${booking.pet_cats === 1 ? '' : 's'}` : null,
            booking.pet_other
              ? `${booking.pet_other} Other${booking.pet_other === 1 ? '' : 's'}${booking.pet_other_details ? ` (${booking.pet_other_details})` : ''}`
              : null
          ].filter(Boolean) as string[]
        : ['No pets'];
    const notesParsed = parseStructuredNotes(typeof booking.notes === 'string' ? booking.notes : '');
    const structuredNoteRows = [
      notesParsed.preferredContact
        ? `<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:#0b1f17;"><strong>Preferred contact:</strong> ${escapeHtml(notesParsed.preferredContact)}</p>`
        : '',
      notesParsed.homeAccess
        ? `<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:#0b1f17;"><strong>Home access:</strong> ${escapeHtml(notesParsed.homeAccess)}</p>`
        : '',
      notesParsed.addOns
        ? `<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:#0b1f17;"><strong>Add-ons:</strong> ${escapeHtml(notesParsed.addOns)}</p>`
        : ''
    ]
      .filter(Boolean)
      .join('');
    const freeformNotes = notesParsed.remaining.map((line) => escapeHtml(line)).join('<br />');
    const notesContent = structuredNoteRows || freeformNotes
      ? `
        ${structuredNoteRows}
        ${freeformNotes ? `<div style="margin-top:${structuredNoteRows ? '8px' : '0'};padding-top:${structuredNoteRows ? '8px' : '0'};border-top:${structuredNoteRows ? '1px solid #e2e8f0' : 'none'};">
          <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">${freeformNotes}</p>
        </div>` : ''}
      `
      : '<p style="margin:0;font-size:13px;line-height:1.5;color:#0b1f17;">None</p>';

    // A single "dashboard card" cell: bordered, rounded, light background — mirrors the
    // admin dashboard and manage-booking page's card language instead of plain text rows.
    const gridCard = (label: string, valueHtml: string) => `
      <div style="height:100%;box-sizing:border-box;padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;">
        ${sectionLabel(label)}
        ${valueHtml}
      </div>
    `;
    const gridRow = (leftHtml: string, rightHtml: string) => `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;">
        <tr>
          <td width="50%" valign="top" style="padding:0 6px 0 0;">${leftHtml}</td>
          <td width="50%" valign="top" style="padding:0 0 0 6px;">${rightHtml}</td>
        </tr>
      </table>
    `;

    // Large callout for the single most important number/fact in a given email
    // (e.g. the final price on an approval request, or the date on a confirmation).
    const heroStat = (label: string, value: string, sub?: string) => `
      <div style="margin:0 0 16px;padding:18px 20px;background:${brandPrimarySoft};border:1px solid #cbd5e1;border-radius:16px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${brandPrimary};">${label}</p>
        <p style="margin:0;font-size:28px;line-height:1.2;font-weight:800;color:${brandPrimary};">${value}</p>
        ${sub ? `<p style="margin:6px 0 0;font-size:13px;color:#1f2937;">${sub}</p>` : ''}
      </div>
    `;

    const baseDetails = `
      <div style="margin:18px 0 16px;">
        ${gridRow(
          gridCard(
            'Appointment',
            `
              <p style="margin:0;font-size:16px;line-height:1.3;color:#0b1f17;font-weight:700;">${displayDate}</p>
              <p style="margin:4px 0 0;font-size:13px;line-height:1.3;color:#1f2937;font-weight:600;">${displayTimeWindow}</p>
              <p style="margin:4px 0 0;font-size:12px;color:${mutedText};">${booking.is_recurring ? `Recurring: ${booking.recurrence_pattern}` : 'One-time cleaning'}</p>
            `
          ),
          gridCard(
            'Service',
            `
              <p style="margin:0;font-size:14px;color:#0b1f17;font-weight:600;">${booking.service_type}</p>
              <p style="margin:4px 0 0;font-size:13px;color:#334155;">${homeDetails.join(' • ')}</p>
              <p style="margin:4px 0 0;font-size:13px;color:#334155;">Pets: ${petDetails.join(', ')}</p>
              <p style="margin:4px 0 0;font-size:12px;color:${mutedText};">Product sensitivity: ${productSensitivityLabel}</p>
            `
          )
        )}
        ${gridRow(
          gridCard(
            'Location',
            `<p style="margin:0;font-size:13px;line-height:1.5;color:#0b1f17;">${fullAddress || booking.address || 'Not provided'}</p>`
          ),
          gridCard(
            'Contact',
            `
              <p style="margin:0;font-size:13px;color:#0b1f17;">${booking.email}</p>
              <p style="margin:4px 0 0;font-size:13px;color:#334155;">${booking.phone}</p>
            `
          )
        )}
        ${gridCard('Notes', notesContent)}
      </div>
    `;

    const manageLink = booking.manage_token && siteUrl ? `${siteUrl}/manage?token=${booking.manage_token}` : '';
    const canManage = Boolean(manageLink) && booking.status !== 'completed';
    // The "you can still make changes" hint only makes sense before the booking is locked in.
    const isPreConfirmation = !['confirmed', 'in_progress', 'completed', 'cancelled'].includes(
      (booking.status as string) ?? ''
    );
    const emailShell = (
      title: string,
      body: string,
      buttonLabel = 'Manage your appointment',
      buttonUrl?: string,
      options?: {
        showManageHint?: boolean;
        statusBadgeLabel?: string;
        statusPill?: { bg: string; color: string; border: string };
      }
    ) => `
      <div style="background:#f3f6f9;padding:24px 0;font-family:'Plus Jakarta Sans', Arial, Helvetica, sans-serif;color:#0b1f17;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e5e7eb;">
          <div style="padding:22px 26px;background:#013662;color:#ffffff;">
            <div style="display:flex;align-items:center;gap:12px;">
              ${logoUrl ? `<img src="${logoUrl}" alt="Rise & Shine Housekeeping" style="width:40px;height:40px;border-radius:999px;background:#ffffff;padding:4px;object-fit:contain;" />` : ''}
              <div>
                <div style="font-size:18px;font-weight:700;letter-spacing:0.4px;">Rise & Shine Housekeeping</div>
                <div style="font-size:12px;color:#dbe7f1;margin-top:2px;">Dust Bunnies Don&apos;t Have A Prayer</div>
              </div>
            </div>
          </div>
          <div style="padding:26px;">
            <h2 style="margin:0 0 10px;font-size:20px;color:#013662;">${title}</h2>
            <div style="margin:0 0 14px;">
              <span style="display:inline-block;border:1px solid ${(options?.statusPill ?? currentStatusPill).border};background:${(options?.statusPill ?? currentStatusPill).bg};color:${(options?.statusPill ?? currentStatusPill).color};border-radius:999px;padding:7px 12px;font-size:13px;font-weight:700;">
                ${options?.statusBadgeLabel ?? statusBadgeLabel}
              </span>
            </div>
            ${body}
            ${(() => {
              const href = buttonUrl ?? (canManage ? manageLink : '');
              return href
                ? `<p style="margin-top:18px;"><a href="${href}" style="display:block;width:100%;box-sizing:border-box;text-align:center;background:${brandPrimary};color:#ffffff;text-decoration:none;padding:13px 16px;border-radius:12px;font-size:14px;font-weight:700;">${buttonLabel} →</a></p>`
                : '';
            })()}
            ${
              (options?.showManageHint ?? isPreConfirmation)
                ? `<p style="margin:12px 0 0;font-size:12px;color:${mutedText};">Need to make changes? You can update your booking anytime before confirmation.</p>`
                : ''
            }
          </div>
          <div style="padding:14px 26px;background:#f8fafc;font-size:12px;color:#6b7280;">
            Rise & Shine Housekeeping | (423) 470-1429 | ${contactEmail}
          </div>
        </div>
      </div>
    `;

    if (payload.action === 'request-approval') {
      if (!booking.final_price) {
        return new Response(JSON.stringify({ ok: false, error: 'Final service total is not set yet.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }
      await sendEmail({
        to: booking.email,
        subject: 'Please approve your final service total',
        html: emailShell(
          'Final service total ready for approval',
          `
            <p style="margin:0 0 12px;color:#374151;font-size:14px;">
              Your onsite evaluation is complete. Please review and approve your final service total to confirm the booking.
            </p>
            ${heroStat('Final service total', `$${booking.final_price}`, 'Review the details below, then sign to confirm.')}
            ${baseDetails}
          `,
          'Review & sign to confirm',
          undefined,
          { statusBadgeLabel: 'Awaiting Approval', statusPill: awaitingApprovalPill }
        )
      });

      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (payload.action === 'resend-manage-link') {
      const providedEmail = (payload.email ?? '').trim().toLowerCase();
      const bookingEmail = (booking.email ?? '').trim().toLowerCase();
      // Generic error either way — don't reveal whether a booking exists for a given email.
      const noMatchResponse = () =>
        new Response(JSON.stringify({ ok: false, error: 'We could not find a request matching those details.' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });

      if (!providedEmail || providedEmail !== bookingEmail) {
        return noMatchResponse();
      }
      if (!manageLink) {
        return new Response(JSON.stringify({ ok: false, error: 'A manage link is not available for this request yet.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }
      const tokenExpired =
        booking.status === 'completed' &&
        (!booking.manage_token_expires_at || new Date(booking.manage_token_expires_at).getTime() < Date.now());
      if (tokenExpired) {
        return new Response(
          JSON.stringify({ ok: false, error: 'This request is completed and its manage link has expired.' }),
          { status: 410, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      await sendEmail({
        to: booking.email,
        subject: 'Your booking manage link',
        html: emailShell(
          'Here is your manage link',
          `
            <p style="margin:0 0 16px;color:#374151;font-size:14px;">
              Use the button below to view or update your request.
            </p>
            ${baseDetails}
          `,
          'Manage your booking',
          manageLink,
          { showManageHint: false }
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
          <p style="margin:0 0 12px;color:#374151;font-size:14px;">We’ve received your request and will schedule an onsite evaluation to confirm the final service details and timing.</p>
          <div style="margin:0 0 16px;padding:14px 16px;background:${brandPrimarySoft};border-radius:12px;color:${brandPrimary};">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;">What happens next</p>
            <ol style="margin:0;padding-left:18px;font-size:13px;line-height:1.6;">
              <li>We’ll call you within 1 business day</li>
              <li>We’ll schedule a quick onsite walkthrough</li>
              <li>You’ll receive final service confirmation</li>
              <li>Your service will be officially confirmed</li>
            </ol>
          </div>
          <p style="margin:0 0 16px;color:#6b7280;font-size:13px;">Your initial request details are preliminary. Final service details are confirmed after the onsite evaluation.</p>
          ${baseDetails}
          <p style="margin:12px 0 0;font-size:12px;color:${mutedText};"><strong>Booking ID:</strong> ${booking.id}</p>
        `
        ,
        'Manage Booking'
      );

      await sendEmail({ to: booking.email, subject, html });

      if (ownerEmail) {
        const dashboardLink = siteUrl ? `${siteUrl}/dashboard/bookings/${booking.id}` : '';
        await sendEmail({
          to: ownerEmail,
          subject: `New booking request • ${booking.full_name}`,
          html: emailShell(
            'New booking request',
            `
              <p style="margin:0 0 10px;color:#374151;font-size:14px;"><strong>Customer:</strong> ${booking.full_name}</p>
              <p style="margin:0 0 16px;color:#374151;font-size:14px;"><strong>Contact:</strong> ${booking.email} • ${booking.phone}</p>
              ${baseDetails}
            `,
            'Open booking details',
            dashboardLink || undefined,
            { showManageHint: false }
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
              ? `<a href="${googleReviewUrl}" style="display:inline-block;background:${brandPrimary};color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;margin:0 8px 8px 0;">Leave a Google review</a>`
              : '',
            facebookReviewUrl
              ? `<a href="${facebookReviewUrl}" style="display:inline-block;background:#1877f2;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;margin:0 8px 8px 0;">Leave a Facebook review</a>`
              : ''
          ]
            .filter(Boolean)
            .join('');

          await sendEmail({
            to: booking.email,
            subject: 'Thank you for choosing Rise & Shine Housekeeping',
            html: emailShell(
              'Thanks for having us',
              `
                <p style="margin:0 0 12px;color:#374151;font-size:14px;">
                  We appreciate the opportunity to care for your home.
                </p>
                <p style="margin:0 0 16px;color:#374151;font-size:14px;">
                  If you have a moment, a review on Google or Facebook helps us tremendously.
                </p>
                ${reviewButtons ? `<div style="margin-top:12px;">${reviewButtons}</div>` : ''}
              `
            )
          });
        } else {
          const subject = current === 'confirmed' ? 'Your cleaning is confirmed' : `Your booking is now ${prettyStatus}`;
          const statusMessage =
            current === 'confirmed'
              ? 'Your final service total has been approved and your appointment is confirmed. We’ll see you soon!'
              : `Your booking status changed from <strong>${previousPrettyStatus}</strong> to <strong>${prettyStatus}</strong>.`;
          const confirmedHero =
            current === 'confirmed'
              ? heroStat(
                  'Confirmed for',
                  displayDate,
                  `${displayTimeWindow}${booking.final_price ? ` • Final total: $${booking.final_price}` : ''}`
                )
              : '';
          await sendEmail({
            to: booking.email,
            subject,
            html: emailShell(
              current === 'confirmed' ? 'You’re confirmed' : 'Booking status updated',
              `
                <p style="margin:0 0 16px;color:#374151;font-size:14px;">${statusMessage}</p>
                ${confirmedHero}
                ${baseDetails}
                <p style="margin:12px 0 0;font-size:12px;color:${mutedText};"><strong>Booking ID:</strong> ${booking.id}</p>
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
