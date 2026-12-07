import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
import { DatePicker } from '../../components/DatePicker';
import { formatLongDateTime } from '../../lib/dateFormat';
import { formatPhone } from '../../lib/formatPhone';

export const BookingDetailPage = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showManageLink, setShowManageLink] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');
  const [onsiteEvalDate, setOnsiteEvalDate] = useState('');
  const [onsiteEvalTimeWindow, setOnsiteEvalTimeWindow] = useState('');
  const [editingOnsiteEval, setEditingOnsiteEval] = useState(true);
  const [sendingApproval, setSendingApproval] = useState(false);
  const [resendingLink, setResendingLink] = useState(false);
  const [hasPriorBooking, setHasPriorBooking] = useState<boolean | null>(null);
  const [focusFlash, setFocusFlash] = useState<'onsite' | 'serviceTotal' | null>(null);
  const [pendingFocus, setPendingFocus] = useState<'onsite' | 'serviceTotal' | null>(null);
  const serviceTotalPanelRef = useRef<HTMLDivElement | null>(null);
  const onsitePanelRef = useRef<HTMLDivElement | null>(null);
  const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];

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
      remainingText: remaining.join('\n')
    };
  };

  const loadBooking = async () => {
    if (!id) {
      setLoadError('Request not found.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single();
    if (error) {
      console.error(error);
      setBooking(null);
      setLoadError('This request could not be loaded. It may be invalid or no longer available.');
      toast.error('Unable to load request.', { id: 'booking-load-error' });
      setLoading(false);
      return;
    }
    setBooking(data as Booking);
    setFinalPrice(data?.final_price ? String(data.final_price) : '');
    setOnsiteEvalDate(data?.onsite_eval_date ? String(data.onsite_eval_date) : '');
    setOnsiteEvalTimeWindow(data?.onsite_eval_time_window ? String(data.onsite_eval_time_window) : '');
    setEditingOnsiteEval(false);
    if (data?.email) {
      const { count } = await supabase
        .from('bookings')
        .select('id', { count: 'exact', head: true })
        .eq('email', data.email)
        .neq('id', data.id);
      setHasPriorBooking((count ?? 0) > 0);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  useEffect(() => {
    let storageFocus: 'onsite' | 'serviceTotal' | null = null;
    try {
      const raw = sessionStorage.getItem('dashboardQuickFocus');
      if (raw) {
        const parsed = JSON.parse(raw) as { bookingId?: string; focus?: 'onsite' | 'serviceTotal'; ts?: number };
        const fresh = typeof parsed.ts === 'number' ? Date.now() - parsed.ts < 60_000 : false;
        if (fresh && parsed.bookingId === id && (parsed.focus === 'onsite' || parsed.focus === 'serviceTotal')) {
          storageFocus = parsed.focus;
        }
      }
    } catch {
      storageFocus = null;
    }

    const focusFromQuery = searchParams.get('focus');
    const focusFromHash =
      typeof window !== 'undefined' && window.location.hash === '#onsite-eval'
        ? 'onsite'
        : typeof window !== 'undefined' && window.location.hash === '#service-total'
        ? 'serviceTotal'
        : null;
    const focus = storageFocus ?? focusFromQuery ?? focusFromHash;
    if (!focus) return;

    if (focus === 'onsite') {
      setPendingFocus('onsite');
      setEditingOnsiteEval(true);
    } else if (focus === 'serviceTotal') {
      setPendingFocus('serviceTotal');
    }

    try {
      sessionStorage.removeItem('dashboardQuickFocus');
    } catch {
      // no-op
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const target = pendingFocus;
    if (!target) return;
    if (!booking) return;

    const ref = target === 'onsite' ? onsitePanelRef : serviceTotalPanelRef;
    const targetEl =
      ref.current ??
      (target === 'onsite'
        ? document.getElementById('onsite-eval-panel')
        : document.getElementById('service-total-panel'));
    if (!targetEl) return;

    requestAnimationFrame(() => {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setFocusFlash(target);
      window.setTimeout(() => setFocusFlash(null), 1400);
      setPendingFocus(null);

      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('focus');
      setSearchParams(nextParams, { replace: true });
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  }, [pendingFocus, booking, searchParams, setSearchParams]);

  const handleStatusUpdate = async (status: BookingStatus) => {
    if (!booking) return;
    if (status === 'confirmed' && !booking.final_price_approved) {
      toast.error('Final service total must be approved before confirming.');
      return;
    }
    if (status === 'in_progress' && booking.status !== 'confirmed') {
      toast.error('Mark as confirmed before moving to in progress.');
      return;
    }
    if (status === 'completed' && booking.status !== 'in_progress') {
      toast.error('Mark as in progress before completing.');
      return;
    }
    setSaving(true);
    const expiresAt =
      status === 'completed' ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null;
    const { error } = await supabase
      .from('bookings')
      .update({ status, manage_token_expires_at: expiresAt })
      .eq('id', booking.id);
    if (error) {
      console.error(error);
      toast.error('Unable to update status.');
      setSaving(false);
      return;
    }
    toast.success('Status updated.');
    setBooking({ ...booking, status, manage_token_expires_at: expiresAt });
    setSaving(false);
  };

  const handleOnsiteEvalSave = async () => {
    if (!booking) return;
    if (!onsiteEvalDate) {
      toast.error('Select an onsite evaluation date.');
      return;
    }
    if (!onsiteEvalTimeWindow) {
      toast.error('Select an onsite evaluation time window.');
      return;
    }
    if (booking.date && onsiteEvalDate >= booking.date) {
      toast.error('Onsite evaluation must be scheduled before the cleaning date.');
      return;
    }
    const value = onsiteEvalDate ? onsiteEvalDate : null;
    const { error } = await supabase
      .from('bookings')
      .update({ onsite_eval_date: value, onsite_eval_time_window: onsiteEvalTimeWindow })
      .eq('id', booking.id);
    if (error) {
      toast.error('Unable to update onsite evaluation date.');
      return;
    }
    toast.success('Onsite evaluation date updated.');
    setBooking({ ...booking, onsite_eval_date: value, onsite_eval_time_window: onsiteEvalTimeWindow });
    setEditingOnsiteEval(false);
  };

  const handleOnsiteEvalClear = async () => {
    if (!booking) return;
    const { error } = await supabase
      .from('bookings')
      .update({ onsite_eval_date: null, onsite_eval_time_window: null })
      .eq('id', booking.id);
    if (error) {
      toast.error('Unable to clear onsite evaluation.');
      return;
    }
    toast.success('Onsite evaluation cleared.');
    setOnsiteEvalDate('');
    setOnsiteEvalTimeWindow('');
    setBooking({ ...booking, onsite_eval_date: null, onsite_eval_time_window: null });
    setEditingOnsiteEval(false);
  };

  const handleOnsiteRequiredChange = async (nextValue: boolean) => {
    if (!booking) return;
    const { error } = await supabase
      .from('bookings')
      .update({ onsite_eval_required: nextValue })
      .eq('id', booking.id);
    if (error) {
      toast.error('Unable to update onsite evaluation requirement.');
      return;
    }
    setBooking({ ...booking, onsite_eval_required: nextValue });
  };

  const parseFinalPriceInput = (raw: string): { value: number | null; error: string | null } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { value: null, error: 'Enter a final service total. Use Clear to remove an existing amount.' };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      return { value: null, error: 'Enter a valid number.' };
    }
    if (parsed < 0) {
      return { value: null, error: 'Final service total cannot be negative.' };
    }
    return { value: parsed, error: null };
  };

  const handleFinalPriceSave = async () => {
    if (!booking) return;
    if (onsiteRequired) {
      toast.error('Schedule the onsite evaluation before setting a final service total.');
      return;
    }
    const { value, error: validationError } = parseFinalPriceInput(finalPrice);
    if (validationError || value == null) {
      toast.error(validationError ?? 'Enter a valid number.');
      return;
    }
    const { error } = await supabase.from('bookings').update({ final_price: value }).eq('id', booking.id);
    if (error) {
      toast.error('Unable to update the final service total.');
      return;
    }
    toast.success('Final service total updated.');
    setBooking({ ...booking, final_price: value });
  };

  const handleFinalPriceReset = async () => {
    if (!booking) return;
    const { error } = await supabase
      .from('bookings')
      .update({
        final_price: null,
        final_price_approved: false,
        final_price_approved_at: null,
        approval_requested_at: null
      })
      .eq('id', booking.id);
    if (error) {
      toast.error('Unable to clear the final service total.');
      return;
    }
    toast.success('Final service total cleared.');
    setFinalPrice('');
    setBooking({
      ...booking,
      final_price: null,
      final_price_approved: false,
      final_price_approved_at: null,
      approval_requested_at: null
    });
  };

  const handleSendApproval = async () => {
    if (!booking) return;
    if (!booking.final_price) {
      toast.error('Set a final service total first.');
      return;
    }
    if (onsiteRequired) {
      toast.error('Schedule the onsite evaluation before requesting approval.');
      return;
    }
    setSendingApproval(true);
    const { data, error } = await supabase.functions.invoke('send-booking-email', {
      body: { action: 'request-approval', booking_id: booking.id }
    });
    if (error || !data?.ok) {
      const contextBody = (error as any)?.context?.body;
      const parsed =
        typeof contextBody === 'string'
          ? (() => {
              try {
                return JSON.parse(contextBody);
              } catch {
                return null;
              }
            })()
          : contextBody && typeof contextBody === 'object'
            ? contextBody
            : null;
      toast.error(
        (data as any)?.error ??
          (parsed as any)?.error ??
          (error as any)?.message ??
          'Unable to send approval email.'
      );
      setSendingApproval(false);
      return;
    }
    const approvalTimestamp = new Date().toISOString();
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ approval_requested_at: approvalTimestamp })
      .eq('id', booking.id);
    if (updateError) {
      toast.error('Approval email sent, but status could not be updated.');
    } else {
      setBooking({ ...booking, approval_requested_at: approvalTimestamp });
    }
    toast.success('Approval email sent.');
    setSendingApproval(false);
  };

  const handleResendManageLink = async () => {
    if (!booking) return;
    setResendingLink(true);
    const { data, error } = await supabase.functions.invoke('send-booking-email', {
      body: { action: 'resend-manage-link', booking_id: booking.id, email: booking.email }
    });
    if (error || !(data as { ok?: boolean } | null)?.ok) {
      const message = (data as { error?: string } | null)?.error ?? 'Unable to resend the manage link.';
      toast.error(message);
      setResendingLink(false);
      return;
    }
    toast.success('Manage link emailed to the customer.');
    setResendingLink(false);
  };

  const manageLink = booking?.manage_token
    ? `${window.location.origin}/manage?token=${booking.manage_token}`
    : '';
  const approvalPending =
    Boolean(booking?.approval_requested_at) &&
    !booking?.final_price_approved &&
    booking?.status !== 'cancelled' &&
    booking?.status !== 'completed';
  const defaultOnsiteRequired = booking?.is_recurring
    ? false
    : hasPriorBooking === null
    ? true
    : !hasPriorBooking;
  const onsiteRequiredEffective = booking?.onsite_eval_required ?? defaultOnsiteRequired;
  const hasOnsiteScheduled = Boolean(booking?.onsite_eval_date);
  const onsiteRequired = onsiteRequiredEffective && (!booking?.onsite_eval_date || !booking?.onsite_eval_time_window);
  const currentStage = booking?.status === 'cancelled'
    ? 'cancelled'
    : booking?.status === 'completed'
    ? 'completed'
    : booking?.status === 'in_progress'
    ? 'in_progress'
    : booking?.status === 'confirmed'
    ? 'confirmed'
    : approvalPending
    ? 'awaiting'
    : hasOnsiteScheduled
    ? 'onsite'
    : 'request';
  const stageOrder = ['request', 'onsite', 'awaiting', 'confirmed', 'in_progress', 'completed'] as const;
  const stageIndex = stageOrder.indexOf(currentStage as (typeof stageOrder)[number]);
  const isStageComplete = (stage: (typeof stageOrder)[number]) => stageIndex > stageOrder.indexOf(stage);
  const stageProgress =
    stageIndex <= 0
      ? 0
      : Math.min(1, stageIndex / (stageOrder.length - 1));
  const fullAddressSummary =
    booking?.address && booking?.city && booking?.state && booking?.zip
      ? `${booking.address}, ${booking.city}, ${booking.state} ${booking.zip}`
      : booking?.address && booking?.city && booking?.state
      ? `${booking.address}, ${booking.city}, ${booking.state}`
      : booking?.address
      ? booking.address
      : '—';
  const mapsHref =
    booking?.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddressSummary)}`
      : '';
  const telHref = booking?.phone ? `tel:${booking.phone.replace(/\D/g, '')}` : '';
  const notesParsed = parseStructuredNotes(booking?.notes);
  const canSetFinalPrice = !onsiteRequired && booking?.status !== 'cancelled';
  const canSendApproval =
    Boolean(booking?.final_price) &&
    !booking?.final_price_approved &&
    booking?.status !== 'cancelled' &&
    booking?.status !== 'completed' &&
    !onsiteRequired;
  const canInProgress = booking?.status === 'confirmed';
  const canComplete = booking?.status === 'in_progress';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50">
      <DashboardHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-5 flex min-w-0 items-center gap-2 text-sm">
          <Link
            to="/dashboard"
            className="font-semibold text-brand-700 underline-offset-2 hover:text-brand-800 hover:underline"
          >
            Requests
          </Link>
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" aria-hidden="true">
            <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="min-w-0 truncate font-semibold text-ink">
            {loading ? 'Request' : booking?.full_name ?? 'Request'}
          </span>
        </nav>

        {loading ? (
          <div className="card p-8 text-center text-slate-500">Loading request...</div>
        ) : loadError || !booking ? (
          <div className="card p-8 text-center">
            <h1 className="font-display text-2xl text-ink">Unable to load request</h1>
            <p className="mt-2 text-sm text-slate-600">
              {loadError ?? 'This request could not be loaded safely.'}
            </p>
            <div className="mt-5 flex justify-center">
              <Link to="/dashboard" className="button">
                Back to requests
              </Link>
            </div>
          </div>
        ) : (
          <Reveal>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start">

              {/* ── LEFT SIDEBAR ── */}
              <aside className="w-full shrink-0 space-y-4 lg:sticky lg:top-20 lg:w-72">

                {/* Identity */}
                <div className="card p-5">
                  <h1 className="font-display text-xl font-semibold text-ink">{booking.full_name}</h1>
                  <div className="mt-1.5 flex min-w-0 items-center gap-1.5">
                    <span className="min-w-0 truncate font-mono text-[10px] text-slate-400" title={booking.id}>
                      {booking.id}
                    </span>
                    <button
                      type="button"
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                      title="Copy request ID"
                      aria-label="Copy request ID"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(booking.id);
                          toast.success('Request ID copied.');
                        } catch {
                          try {
                            const el = document.createElement('textarea');
                            el.value = booking.id;
                            el.setAttribute('readonly', 'true');
                            el.style.position = 'absolute';
                            el.style.left = '-9999px';
                            document.body.appendChild(el);
                            el.select();
                            document.execCommand('copy');
                            document.body.removeChild(el);
                            toast.success('Request ID copied.');
                          } catch {
                            toast.error('Unable to copy request ID.');
                          }
                        }
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 8h10v10H8V8Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                      </svg>
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Created {new Date(booking.created_at).toLocaleDateString()}
                  </p>
                  {hasPriorBooking === true ? (
                    <p className="mt-1.5 text-[11px] font-semibold text-[#3d6020]">Returning customer</p>
                  ) : hasPriorBooking === false ? (
                    <p className="mt-1.5 text-[11px] text-slate-400">New customer</p>
                  ) : null}
                </div>

                {/* Appointment */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Appointment</p>
                  <p className="mt-2 text-sm font-semibold leading-snug text-ink">
                    {formatLongDateTime(booking.date, booking.time_window)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {booking.is_recurring ? `Recurring · ${booking.recurrence_pattern}` : 'One-time service'}
                  </p>
                </div>

                {/* Location */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Location</p>
                  <p className="mt-2 text-sm font-semibold leading-snug text-ink">{booking.address}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {booking.city}, {booking.state} {booking.zip}
                  </p>
                  {mapsHref ? (
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 underline-offset-2 hover:underline"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
                      </svg>
                      Open in Google Maps
                    </a>
                  ) : null}
                </div>

                {/* Contact */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Contact</p>
                  <div className="mt-3 space-y-2.5">
                    <a
                      href={`mailto:${booking.email}`}
                      className="flex min-w-0 items-start gap-2 text-sm text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                    >
                      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                      </svg>
                      <span className="min-w-0 break-all">{booking.email}</span>
                    </a>
                    <a
                      href={telHref}
                      className="flex min-w-0 items-center gap-2 text-sm text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z" />
                      </svg>
                      <span className="whitespace-nowrap">{formatPhone(booking.phone)}</span>
                    </a>
                  </div>
                </div>

                {/* Service & Home */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Service & Home</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{booking.service_type}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                      <p className="text-sm font-bold text-ink">{booking.bedrooms ?? '—'}</p>
                      <p className="text-[10px] text-slate-500">Beds</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                      <p className="text-sm font-bold text-ink">{booking.bathrooms ?? '—'}</p>
                      <p className="text-[10px] text-slate-500">Baths</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                      <p className="text-sm font-bold text-ink">{booking.square_feet ?? '—'}</p>
                      <p className="text-[10px] text-slate-500">Sq ft</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p>
                      Pets:{' '}
                      {booking.has_pets === null || booking.has_pets === undefined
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
                        : 'No'}
                    </p>
                    {booking.product_sensitivity ? (
                      <p>Sensitivity: {booking.product_sensitivity_details || 'Yes'}</p>
                    ) : null}
                  </div>
                </div>

                {/* Actions */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Actions</p>
                  {booking.status === 'completed' ? (
                    <div className="mt-3 rounded-xl border border-accent-500/30 bg-accent-500/10 p-3 text-xs leading-relaxed text-[#3d6020]">
                      This request is completed. No further actions required.
                    </div>
                  ) : (
                    <div className="mt-3 space-y-2">
                      <button
                        className="button h-9 w-full disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={handleSendApproval}
                        disabled={sendingApproval || !canSendApproval}
                        title={
                          canSendApproval
                            ? 'Send approval email'
                            : onsiteRequired
                            ? 'Schedule the onsite evaluation first.'
                            : booking.final_price
                            ? 'Approval already sent or completed.'
                            : 'Set a final service total first.'
                        }
                      >
                        {sendingApproval ? 'Sending…' : 'Send approval email'}
                      </button>
                      <button
                        className="button-outline h-9 w-full disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={() => handleStatusUpdate('in_progress')}
                        disabled={saving || !canInProgress}
                        title={canInProgress ? 'Mark as in progress' : 'Confirm first.'}
                      >
                        Mark in progress
                      </button>
                      <button
                        className="button-outline h-9 w-full disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={() => handleStatusUpdate('completed')}
                        disabled={saving || !canComplete}
                        title={canComplete ? 'Mark as completed' : 'Mark in progress first.'}
                      >
                        Mark completed
                      </button>
                      <div className="mt-1 rounded-xl border border-rose-200 bg-rose-50 p-3">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-700">
                          Danger zone
                        </p>
                        <button
                          className="button-danger-outline h-9 w-full disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={() => setShowCancel(true)}
                          disabled={saving || booking.status === 'cancelled'}
                        >
                          Cancel request
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      className="text-xs font-semibold text-brand-700 underline-offset-2 hover:underline"
                      onClick={() => setShowManageLink(true)}
                    >
                      View manage link →
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-slate-600 underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={handleResendManageLink}
                      disabled={resendingLink || !booking.manage_token}
                    >
                      {resendingLink ? 'Sending...' : 'Resend link by email'}
                    </button>
                  </div>
                </div>

              </aside>

              {/* ── RIGHT MAIN COLUMN ── */}
              <div className="min-w-0 flex-1 space-y-4">

                {/* Status stepper */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Status</p>

                  {/* Mobile grid stepper */}
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:hidden">
                    {(
                      [
                        { key: 'request', label: 'Request received' },
                        { key: 'onsite', label: 'Onsite evaluation' },
                        { key: 'awaiting', label: 'Awaiting approval' },
                        { key: 'confirmed', label: 'Confirmed' },
                        { key: 'in_progress', label: 'In progress' },
                        { key: 'completed', label: 'Completed' }
                      ] as const
                    ).map((stage, index) => {
                      const isCurrent = currentStage === stage.key;
                      const completed = isStageComplete(stage.key);
                      const isSkipped = stage.key === 'onsite' && !onsiteRequiredEffective && !hasOnsiteScheduled;
                      const isFuture = stageIndex < index;
                      const circleClass = isSkipped
                        ? 'border-slate-200 bg-slate-100 text-slate-400'
                        : completed
                        ? 'border-transparent bg-[#022645] text-white'
                        : isCurrent
                        ? 'border-[#022645] bg-white text-[#022645] ring-2 ring-[#022645]/15'
                        : 'border-slate-200 bg-white text-slate-400';
                      const labelClass = isSkipped
                        ? 'text-slate-400 line-through'
                        : isCurrent
                        ? 'text-slate-900'
                        : completed
                        ? 'text-slate-700'
                        : 'text-slate-400';
                      return (
                        <div
                          key={stage.key}
                          className={`min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 ${isFuture ? 'opacity-70' : ''}`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${circleClass} ${isCurrent ? 'status-stage-current-node' : ''}`}
                              aria-label={stage.label}
                            >
                              {isSkipped ? '—' : completed ? '✓' : index + 1}
                            </div>
                            <span className={`min-w-0 break-words text-[11px] font-semibold leading-tight ${labelClass}`}>
                              {stage.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop horizontal stepper */}
                  <div className="mt-4 hidden md:block">
                    <div className="relative px-2">
                      <div className="absolute left-5 right-5 top-[14px] h-px bg-slate-200" aria-hidden="true" />
                      <div
                        className={`absolute left-5 top-[14px] h-px rounded-full ${currentStage === 'completed' ? 'bg-accent-500' : 'bg-brand-700'}`}
                        style={{
                          width: `${currentStage === 'completed' ? 100 : stageProgress * 100}%`,
                          boxShadow: currentStage === 'completed' ? '0 0 12px rgba(134,170,96,0.5)' : undefined
                        }}
                        aria-hidden="true"
                      />
                      <div className="relative flex items-start justify-between gap-3">
                        {(
                          [
                            { key: 'request', label: 'Request received' },
                            { key: 'onsite', label: 'Onsite evaluation' },
                            { key: 'awaiting', label: 'Awaiting approval' },
                            { key: 'confirmed', label: 'Confirmed' },
                            { key: 'in_progress', label: 'In progress' },
                            { key: 'completed', label: 'Completed' }
                          ] as const
                        ).map((stage, index) => {
                          const isCurrent = currentStage === stage.key;
                          const completed = isStageComplete(stage.key);
                          const isSkipped = stage.key === 'onsite' && !onsiteRequiredEffective && !hasOnsiteScheduled;
                          const isFuture = stageIndex < index;
                          const circleClass = isSkipped
                            ? 'border-slate-200 bg-slate-100 text-slate-400'
                            : completed
                            ? 'border-transparent bg-[#022645] text-white'
                            : isCurrent
                            ? 'border-[#022645] bg-white text-[#022645] ring-2 ring-[#022645]/15'
                            : 'border-slate-200 bg-white text-slate-400';
                          const labelClass = isSkipped
                            ? 'text-slate-400 line-through'
                            : isCurrent
                            ? 'text-slate-900'
                            : completed
                            ? 'text-slate-700'
                            : 'text-slate-400';
                          return (
                            <div
                              key={stage.key}
                              className={`flex min-w-0 flex-1 flex-col items-center ${isFuture ? 'opacity-70' : ''}`}
                            >
                              <div
                                className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition ${circleClass} ${isCurrent ? 'status-stage-current-node' : ''}`}
                                aria-label={stage.label}
                              >
                                {isSkipped ? '—' : completed ? '✓' : index + 1}
                              </div>
                              <span className={`mt-2 text-center text-[11px] font-semibold leading-tight ${labelClass}`}>
                                {stage.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${currentStage === 'completed' ? 'bg-accent-500' : 'bg-brand-700'}`}
                      style={{
                        width: `${currentStage === 'completed' ? 100 : stageProgress * 100}%`,
                        boxShadow: currentStage === 'completed' ? '0 0 12px rgba(134,170,96,0.6)' : undefined
                      }}
                    />
                  </div>

                  <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                    {booking.status === 'cancelled'
                      ? 'Cancelled. No further action needed.'
                      : approvalPending
                      ? 'Final service total ready, waiting on customer signature.'
                      : booking.status === 'confirmed'
                      ? 'Confirmed. Service is scheduled.'
                      : booking.status === 'in_progress'
                      ? 'In progress. Cleaning is underway.'
                      : booking.status === 'completed'
                      ? 'Completed. Service has been delivered.'
                      : onsiteRequiredEffective && booking.onsite_eval_date
                      ? `Onsite evaluation scheduled for ${new Date(booking.onsite_eval_date).toLocaleDateString()}${
                          booking.onsite_eval_time_window ? ` (${booking.onsite_eval_time_window})` : ''
                        }.`
                      : onsiteRequiredEffective
                      ? 'Request received. Schedule the onsite evaluation.'
                      : 'Request received. Onsite evaluation not required.'}
                  </p>
                </div>

                {/* Service total */}
                <div
                  id="service-total-panel"
                  ref={serviceTotalPanelRef}
                  className={`card p-5 transition ${
                    focusFlash === 'serviceTotal'
                      ? 'ring-2 ring-brand-300/80 bg-brand-50/40'
                      : ''
                  }`}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Service total</p>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">Service summary</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">
                      {booking.final_price_approved
                        ? 'Customer has approved the final service total.'
                        : 'Customer must approve the final service total before confirmation.'}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      <div className="rounded-xl bg-brand-50 p-4 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">
                          Final service total
                        </p>
                        <p className="mt-2 text-2xl font-bold tabular-nums leading-none text-slate-900">
                          {booking.final_price != null ? `$${booking.final_price}` : 'Not set'}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-500">
                          {booking.final_price_approved ? 'Approved by the customer.' : 'The customer must approve this total.'}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white/80 p-4 shadow-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Approval</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none ${
                              booking.status === 'cancelled' && !booking.final_price_approved
                                ? 'border-rose-200 bg-rose-100 text-rose-800'
                                : booking.final_price_approved
                                ? 'border-accent-500/40 bg-accent-500/10 text-[#3d6020]'
                                : booking.approval_requested_at
                                ? 'border-brand-200 bg-brand-100 text-brand-800'
                                : 'border-amber-200 bg-amber-100 text-amber-800'
                            }`}
                          >
                            {booking.status === 'cancelled' && !booking.final_price_approved
                              ? 'Declined'
                              : booking.final_price_approved
                              ? 'Approved'
                              : booking.approval_requested_at
                              ? 'Awaiting signature'
                              : 'Pending'}
                          </span>
                          {booking.final_price_approved_at ? (
                            <span className="text-xs text-slate-500">
                              {new Date(booking.final_price_approved_at).toLocaleDateString()}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                          {booking.approval_requested_at
                            ? `Requested ${new Date(booking.approval_requested_at).toLocaleDateString()}.`
                            : 'Send an approval email when ready.'}
                        </p>
                      </div>
                    </div>

                    {booking.status === 'completed' || booking.status === 'in_progress' || booking.status === 'confirmed' ? (
                      <div className="mt-4 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                        Final service total is locked once the request is confirmed.
                      </div>
                    ) : (
                      <div className="mt-4">
                        <div className="grid gap-3 md:grid-cols-[180px_1fr] md:items-end">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                              Set service total
                            </p>
                            <input
                              className="input mt-2 h-10 w-full"
                              type="number"
                              min="0"
                              step="1"
                              placeholder="Enter amount"
                              value={finalPrice}
                              onChange={(event) => setFinalPrice(event.target.value)}
                              disabled={!canSetFinalPrice}
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              className="button h-10 flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                              onClick={handleFinalPriceSave}
                              disabled={!canSetFinalPrice}
                              title={canSetFinalPrice ? 'Save service total' : 'Schedule the onsite evaluation first.'}
                            >
                              Save
                            </button>
                            <button
                              className="button-outline h-10 flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                              onClick={handleFinalPriceReset}
                              disabled={!booking.final_price}
                              title={booking.final_price ? 'Clear the service total and approval state' : 'No service total to clear.'}
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Onsite evaluation */}
                <div
                  id="onsite-eval-panel"
                  ref={onsitePanelRef}
                  className={`card p-5 transition ${
                    focusFlash === 'onsite'
                      ? 'ring-2 ring-brand-300/80 bg-brand-50/40'
                      : ''
                  }`}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Onsite evaluation</p>

                  {!onsiteRequiredEffective ? (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                      Not required for this request.
                    </div>
                  ) : booking.status === 'completed' ? (
                    <div className="mt-3 space-y-1 text-sm text-ink">
                      <p>
                        <span className="text-slate-500">Date:</span>{' '}
                        {booking.onsite_eval_date
                          ? new Date(booking.onsite_eval_date).toLocaleDateString()
                          : 'Not scheduled'}
                      </p>
                      <p>
                        <span className="text-slate-500">Time:</span>{' '}
                        {booking.onsite_eval_time_window ?? 'Not scheduled'}
                      </p>
                    </div>
                  ) : !editingOnsiteEval ? (
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1 text-sm text-ink">
                        <p>
                          <span className="text-slate-500">Date:</span>{' '}
                          {booking.onsite_eval_date
                            ? new Date(booking.onsite_eval_date).toLocaleDateString()
                            : 'Not scheduled'}
                        </p>
                        <p>
                          <span className="text-slate-500">Time:</span>{' '}
                          {booking.onsite_eval_time_window ?? 'Not scheduled'}
                        </p>
                      </div>
                      <button
                        className="button-outline h-9 w-full px-4 sm:w-auto"
                        onClick={() => setEditingOnsiteEval(true)}
                      >
                        {booking.onsite_eval_date && booking.onsite_eval_time_window ? 'Change' : 'Set'}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="w-full min-w-0 max-w-full">
                          <DatePicker
                            value={onsiteEvalDate}
                            maxDate={
                              booking.date
                                ? new Date(new Date(`${booking.date}T00:00:00`).getTime() - 24 * 60 * 60 * 1000)
                                : undefined
                            }
                            onChange={(value) => {
                              setOnsiteEvalDate(value);
                              if (!value) setOnsiteEvalTimeWindow('');
                            }}
                          />
                        </div>
                        <select
                          className="input select-input h-11 w-full max-w-full"
                          value={onsiteEvalTimeWindow}
                          onChange={(event) => setOnsiteEvalTimeWindow(event.target.value)}
                        >
                          <option value="">Select time</option>
                          {timeWindows.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <button
                          className="button-outline h-9 w-full px-4 disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={handleOnsiteEvalSave}
                          disabled={!onsiteEvalDate || !onsiteEvalTimeWindow}
                          title={onsiteEvalDate && onsiteEvalTimeWindow ? 'Save onsite evaluation' : 'Select a date and time first.'}
                        >
                          Save
                        </button>
                        <button
                          className="button-outline h-9 w-full px-4"
                          onClick={handleOnsiteEvalClear}
                          disabled={!booking.onsite_eval_date && !booking.onsite_eval_time_window}
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  )}

                  {booking.status !== 'completed' ? (
                    <div className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                      <label className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-slate-300 text-brand-700"
                          checked={onsiteRequiredEffective}
                          onChange={(event) => handleOnsiteRequiredChange(event.target.checked)}
                        />
                        <span className="min-w-0 break-words">Onsite evaluation required</span>
                      </label>
                      <span className="text-[11px] text-slate-500">
                        Default: {defaultOnsiteRequired ? 'Required' : 'Optional'}
                      </span>
                    </div>
                  ) : null}
                  {onsiteRequired ? (
                    <p className="mt-2 text-xs text-slate-500">Required before sending approval.</p>
                  ) : null}
                </div>

                {/* Notes */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Notes</p>
                  <div className="mt-3 flex min-w-0 flex-wrap gap-2">
                    {notesParsed.preferredContact ? (
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
                        Contact:{' '}
                        <span className="min-w-0 break-words font-medium text-slate-600">
                          {notesParsed.preferredContact}
                        </span>
                      </span>
                    ) : null}
                    {notesParsed.homeAccess ? (
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
                        Access:{' '}
                        <span className="min-w-0 break-words font-medium text-slate-600">{notesParsed.homeAccess}</span>
                      </span>
                    ) : null}
                    {notesParsed.addOns ? (
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
                        Add-ons:{' '}
                        <span className="min-w-0 break-words font-medium text-slate-600">{notesParsed.addOns}</span>
                      </span>
                    ) : null}
                  </div>
                  {notesParsed.remainingText ? (
                    <div className="mt-3 max-w-full whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                      {notesParsed.remainingText}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">No additional notes.</p>
                  )}
                </div>

                {/* Agreement & Signature */}
                <div className="card p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Agreement & Signature
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Agreement</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {booking.agreement_accepted ? 'Accepted' : 'Not accepted'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Signed</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {booking.final_price_approved ? 'Yes' : 'No'}
                      </p>
                      {booking.final_price_approved_at ? (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {new Date(booking.final_price_approved_at).toLocaleString()}
                        </p>
                      ) : null}
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Manage link
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {booking.status === 'completed'
                          ? booking.manage_token_expires_at
                            ? `Expires ${new Date(booking.manage_token_expires_at).toLocaleString()}`
                            : 'Expires 24h after completion'
                          : 'Expires 24h after completion'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Signature preview
                    </p>
                    <div className="mt-2 rounded-xl border border-slate-200 bg-white p-4">
                      {booking.signature_image ? (
                        <img
                          src={booking.signature_image}
                          alt="Customer signature"
                          className="h-28 w-full max-w-full object-contain"
                        />
                      ) : (
                        <div className="flex items-start justify-between gap-4">
                          <p className="break-words text-sm text-slate-500">
                            {booking.signature ? (
                              <span className="font-medium text-slate-900">{booking.signature}</span>
                            ) : (
                              'No signature on file yet.'
                            )}
                          </p>
                          <div
                            className="hidden h-10 w-24 shrink-0 rounded-lg border border-dashed border-slate-300 bg-slate-50 sm:block"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </Reveal>
        )}
      </main>

      {/* Cancel modal */}
      {showCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <Reveal>
            <div className="card max-w-md p-7">
              <h2 className="text-lg font-semibold text-ink">Cancel request?</h2>
              <p className="mt-2 text-sm text-slate-600">
                This will mark the request as cancelled and update the customer view.
              </p>
              <div className="mt-6 flex gap-3">
                <button className="button-outline" onClick={() => setShowCancel(false)}>
                  Keep request
                </button>
                <button
                  className="button-danger"
                  onClick={async () => {
                    await handleStatusUpdate('cancelled');
                    setShowCancel(false);
                  }}
                >
                  Confirm cancel
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      )}

      {/* Manage link modal */}
      {showManageLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <Reveal>
            <div className="card max-w-md p-7">
              <h2 className="text-lg font-semibold text-ink">Manage request link</h2>
              <p className="mt-2 text-sm text-slate-600">
                Share this with the customer so they can reschedule or cancel.
              </p>
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 break-all">
                {manageLink || 'No manage link available.'}
              </div>
              <div className="mt-5 flex gap-3">
                <button
                  className="button-outline"
                  onClick={async () => {
                    if (!manageLink) return;
                    await navigator.clipboard.writeText(manageLink);
                    toast.success('Link copied.');
                  }}
                >
                  Copy link
                </button>
                <button className="button" onClick={() => setShowManageLink(false)}>
                  Close
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      )}
    </div>
  );
};
