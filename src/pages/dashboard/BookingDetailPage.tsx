import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
import { DatePicker } from '../../components/DatePicker';
import { formatLongDateTime, formatShortDate } from '../../lib/dateFormat';
import { formatPhone } from '../../lib/formatPhone';

export const BookingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showManageLink, setShowManageLink] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [detailsTab, setDetailsTab] = useState<'overview' | 'pricing' | 'agreement' | 'signature'>('overview');
  const [finalPrice, setFinalPrice] = useState('');
  const [onsiteEvalDate, setOnsiteEvalDate] = useState('');
  const [onsiteEvalTimeWindow, setOnsiteEvalTimeWindow] = useState('');
  const [editingOnsiteEval, setEditingOnsiteEval] = useState(true);
  const [sendingApproval, setSendingApproval] = useState(false);
  const [hasPriorBooking, setHasPriorBooking] = useState<boolean | null>(null);
  const [focusFlash, setFocusFlash] = useState<'onsite' | 'pricing' | null>(null);
  const [pendingFocus, setPendingFocus] = useState<'onsite' | 'pricing' | null>(null);
  const pricingPanelRef = useRef<HTMLDivElement | null>(null);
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
    let storageFocus: 'onsite' | 'pricing' | null = null;
    try {
      const raw = sessionStorage.getItem('dashboardQuickFocus');
      if (raw) {
        const parsed = JSON.parse(raw) as { bookingId?: string; focus?: 'onsite' | 'pricing'; ts?: number };
        const fresh = typeof parsed.ts === 'number' ? Date.now() - parsed.ts < 60_000 : false;
        if (fresh && parsed.bookingId === id && (parsed.focus === 'onsite' || parsed.focus === 'pricing')) {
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
        : typeof window !== 'undefined' && window.location.hash === '#pricing'
        ? 'pricing'
        : null;
    const focus = storageFocus ?? focusFromQuery ?? focusFromHash;
    if (!focus) return;

    if (focus === 'onsite') {
      setPendingFocus('onsite');
      setShowDetails(true);
      setDetailsTab('overview');
      setEditingOnsiteEval(true);
    } else if (focus === 'pricing') {
      setPendingFocus('pricing');
      setShowDetails(true);
      setDetailsTab('pricing');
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

    const ref = target === 'onsite' ? onsitePanelRef : pricingPanelRef;
    const targetEl =
      ref.current ??
      (target === 'onsite'
        ? document.getElementById('onsite-eval-panel')
        : document.getElementById('pricing-panel'));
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
  }, [pendingFocus, booking, showDetails, detailsTab, searchParams, setSearchParams]);

  const handleStatusUpdate = async (status: BookingStatus) => {
    if (!booking) return;
    if (status === 'confirmed' && !booking.final_price_approved) {
      toast.error('Final price must be approved before confirming.');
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

  const handleDelete = async () => {
    if (!booking) return;
    const { error } = await supabase.from('bookings').delete().eq('id', booking.id);
    if (error) {
      console.error(error);
      toast.error('Unable to delete request.');
      return;
    }
    toast.success('Request deleted.');
    navigate('/dashboard');
  };

  const handleFinalPriceSave = async () => {
    if (!booking) return;
    if (onsiteRequired) {
      toast.error('Schedule the onsite evaluation before setting a final price.');
      return;
    }
    const value = finalPrice ? Number(finalPrice) : null;
    if (finalPrice && Number.isNaN(value)) {
      toast.error('Enter a valid number.');
      return;
    }
    const { error } = await supabase.from('bookings').update({ final_price: value }).eq('id', booking.id);
    if (error) {
      toast.error('Unable to update final price.');
      return;
    }
    toast.success('Final price updated.');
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
      toast.error('Unable to clear final price.');
      return;
    }
    toast.success('Final price cleared.');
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
      toast.error('Set a final price first.');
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
  const priceSummary =
    booking?.final_price != null
      ? `Final $${booking.final_price}${booking.final_price_approved ? '' : ' (pending)'}`
      : 'Pending';
  const fullAddressSummary =
    booking?.address && booking?.city && booking?.state && booking?.zip
      ? `${booking.address}, ${booking.city}, ${booking.state} ${booking.zip}`
      : booking?.address && booking?.city && booking?.state
      ? `${booking.address}, ${booking.city}, ${booking.state}`
      : booking?.address
      ? booking.address
      : '—';
  const citySummary =
    booking?.city && booking?.state
      ? `${booking.city}, ${booking.state}`
      : booking?.city
      ? booking.city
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
  const canConfirm =
    Boolean(booking?.final_price_approved) &&
    booking?.status !== 'cancelled' &&
    booking?.status !== 'in_progress' &&
    booking?.status !== 'completed';
  const canInProgress = booking?.status === 'confirmed';
  const canComplete = booking?.status === 'in_progress';

  const pricingPanel = booking ? (
    <div
      id="pricing-panel"
      ref={pricingPanelRef}
      className={`rounded-2xl border bg-white p-6 shadow-sm transition sm:p-8 md:col-span-2 ${
        focusFlash === 'pricing'
          ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-300/80'
          : 'border-slate-200/70'
      }`}
    >
      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Pricing</p>

      <div className="mt-4 rounded-2xl bg-slate-50 p-5 sm:p-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Price summary
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Customer must approve final price before confirmation.
          </p>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="order-1 min-w-0 rounded-xl bg-brand-50 p-5 shadow-sm lg:order-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">
                Final price
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums leading-none text-slate-900">
                {booking.final_price != null ? `$${booking.final_price}` : 'Not set'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                The customer must approve this price to confirm.
              </p>
            </div>

            <div className="order-2 min-w-0 rounded-xl bg-white/80 p-4 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Approval
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none ${
                    booking.status === 'cancelled' && !booking.final_price_approved
                      ? 'border-rose-200 bg-rose-100 text-rose-800'
                      : booking.final_price_approved
                        ? 'border-emerald-200 bg-emerald-100 text-emerald-800'
                        : booking.approval_requested_at
                          ? 'border-brand-200 bg-brand-100 text-brand-800'
                          : 'border-amber-200 bg-amber-100 text-amber-800'
                  }`}
                  title={
                    booking.status === 'cancelled' && !booking.final_price_approved
                      ? 'This request is cancelled.'
                      : undefined
                  }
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
        </div>

        {booking.status === 'completed' || booking.status === 'in_progress' || booking.status === 'confirmed' ? (
          <div className="mt-5 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            Final price is locked once the request is confirmed.
          </div>
        ) : (
          <div className="mt-6">
            <div className="grid gap-4 md:grid-cols-[220px_1fr] md:items-end">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Final price input
                </p>
                <input
                  className="input mt-2 h-11 w-full max-w-full py-2"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Enter final price"
                  value={finalPrice}
                  onChange={(event) => setFinalPrice(event.target.value)}
                  disabled={!canSetFinalPrice}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  className="button h-11 w-full px-6 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  onClick={handleFinalPriceSave}
                  disabled={!canSetFinalPrice}
                  title={canSetFinalPrice ? 'Save final price' : 'Schedule the onsite evaluation first.'}
                >
                  Save final price
                </button>
                <button
                  className="button-outline h-11 w-full px-6 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  onClick={handleFinalPriceReset}
                  disabled={!booking.final_price}
                  title={booking.final_price ? 'Clear final price and approval state' : 'No final price to clear.'}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-gradient-to-b from-slate-100/70 to-white">
      <DashboardHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 flex min-w-0 items-center gap-2 text-sm">
          <Link
            to="/dashboard"
            className="font-semibold text-brand-700 underline-offset-2 hover:text-brand-800 hover:underline"
          >
            Requests
          </Link>
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0 text-slate-400"
            fill="none"
            aria-hidden="true"
          >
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
            <div className="card overflow-hidden p-0">
              <div className="h-2 rounded-t-2xl bg-gradient-to-r from-[#013662] to-[#1a4a7a]" />
              <div className="space-y-10 px-5 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <h1 className="font-display text-2xl text-ink sm:text-3xl">{booking.full_name}</h1>
                    <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2 text-sm text-slate-600">
                      <span className="shrink-0">Request ID:</span>
                      <span className="min-w-0 break-all font-mono text-[11px] font-semibold text-ink sm:text-xs" title={booking.id}>
                        {booking.id}
                      </span>
                      <button
                        type="button"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                        title="Copy request ID"
                        aria-label="Copy request ID"
                        onClick={async () => {
                          const value = booking.id;
                          try {
                            await navigator.clipboard.writeText(value);
                            toast.success('Request ID copied.');
                          } catch {
                            try {
                              const el = document.createElement('textarea');
                              el.value = value;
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
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 8h10v10H8V8Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="shrink-0 text-xs text-slate-500" />
                </div>

              <div className="w-full rounded-xl border border-brand-100 bg-brand-50 px-4 py-3">
                <div className="grid gap-3 sm:grid-cols-3 sm:gap-x-6">
                  <div className="flex min-w-0 flex-col">
                    <p className="inline-flex h-4 items-center gap-2 text-[10px] font-semibold uppercase leading-none tracking-[0.22em] text-brand-700">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h16" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
                      </svg>
                      Appointment
                    </p>
                    <p className="mt-1 min-w-0 break-words text-sm font-semibold leading-snug text-ink">
                      {formatShortDate(booking.date)} • {booking.time_window}
                    </p>
                  </div>

                  <div className="flex min-w-0 flex-col">
                    <p className="inline-flex h-4 items-center gap-2 text-[10px] font-semibold uppercase leading-none tracking-[0.22em] text-brand-700">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 1v22" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 6.5a4.5 4.5 0 0 0-9 0c0 2.5 2.2 3.7 4.5 4.4S17 12.4 17 15.1a4.5 4.5 0 0 1-9 0" />
                      </svg>
                      Price
                    </p>
                    <p className="mt-1 min-w-0 break-words text-sm font-semibold leading-tight text-ink sm:truncate">{priceSummary}</p>
                  </div>

                  <div className="flex min-w-0 flex-col">
                    <p className="inline-flex h-4 items-center gap-2 text-[10px] font-semibold uppercase leading-none tracking-[0.22em] text-brand-700">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
                      </svg>
                      Location
                    </p>
                    <p className="mt-1 min-w-0 break-words text-sm font-semibold leading-tight text-ink sm:truncate" title={fullAddressSummary}>
                      {citySummary}
                    </p>
                  </div>
                </div>
              </div>

            <div className="grid gap-5 text-sm text-slate-700 sm:gap-6 md:grid-cols-2">
              <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-white p-5 text-sm text-slate-600 shadow-sm sm:p-6 lg:p-8 md:col-span-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold tracking-widest uppercase text-slate-400">Status</span>
                </div>
                {/* Mobile stepper (no horizontal scroll) */}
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
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${circleClass}`}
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

                {/* Desktop/tablet stepper */}
                <div className="mt-4 hidden md:block">
                  <div className="relative px-2">
                    <div className="absolute left-5 right-5 top-[14px] h-px bg-slate-200" aria-hidden="true" />
                    <div
                      className={`absolute left-5 top-[14px] h-px rounded-full ${
                        currentStage === 'completed' ? 'bg-green-600' : 'bg-[#013662]'
                      }`}
                      style={{
                        width: `${currentStage === 'completed' ? 100 : stageProgress * 100}%`,
                        boxShadow:
                          currentStage === 'completed'
                            ? '0 0 12px rgba(134,170,96,0.5)'
                            : undefined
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
                              className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition ${circleClass}`}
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
                <div
                  className={`mt-3 h-2 w-full rounded-full ${
                    currentStage === 'completed' ? 'bg-green-100' : 'bg-blue-100'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      currentStage === 'completed' ? 'bg-green-600' : 'bg-[#013662]'
                    }`}
                    style={{
                      width: `${currentStage === 'completed' ? 100 : stageProgress * 100}%`,
                      boxShadow:
                        currentStage === 'completed'
                          ? '0 0 12px rgba(134,170,96,0.6)'
                          : undefined
                    }}
                  />
                </div>
                <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                  {booking.status === 'cancelled'
                    ? 'Cancelled. No further action needed.'
                    : approvalPending
                    ? 'Final price ready—waiting on customer signature.'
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
                {booking.status === 'completed' ? (
                  <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-700 shadow-sm">
                    This request is completed. No further actions are required.
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Primary actions
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          className="button h-11 px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
                          onClick={handleSendApproval}
                          disabled={sendingApproval || !canSendApproval}
                          title={
                            canSendApproval
                              ? 'Send approval email'
                              : onsiteRequired
                              ? 'Schedule the onsite evaluation first.'
                              : booking?.final_price
                              ? 'Approval already sent or completed.'
                              : 'Set a final price first.'
                          }
                        >
                          {sendingApproval ? 'Sending…' : 'Send approval email'}
                        </button>
                        <button
                          className="button-outline h-11 px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
                          onClick={() => handleStatusUpdate('confirmed')}
                          disabled={saving || !canConfirm || booking.status === 'confirmed'}
                          title={canConfirm ? 'Mark as confirmed' : 'Await customer approval first.'}
                        >
                          Mark confirmed
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Progress actions
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          className="button-outline h-11 px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
                          onClick={() => handleStatusUpdate('in_progress')}
                          disabled={saving || !canInProgress}
                          title={canInProgress ? 'Mark as in progress' : 'Confirm first.'}
                        >
                          Mark in progress
                        </button>
                        <button
                          className="button-outline h-11 px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
                          onClick={() => handleStatusUpdate('completed')}
                          disabled={saving || !canComplete}
                          title={canComplete ? 'Mark as completed' : 'Mark in progress first.'}
                        >
                          Mark completed
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-rose-700">
                            Danger zone
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-rose-700/80">
                            These actions affect the customer and may be difficult to undo.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            className="button-danger-outline h-11 px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
                            onClick={() => setShowCancel(true)}
                            disabled={saving || booking.status === 'cancelled'}
                            title="Cancel request"
                          >
                            Cancel request
                          </button>
                          <button
                            className="button-danger-outline h-11 px-4 sm:h-9"
                            onClick={() => setShowDelete(true)}
                            title="Delete request"
                          >
                            Delete request
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="min-w-0 md:col-span-2">
                <button
                  type="button"
                  className="group inline-flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-slate-50"
                  onClick={() =>
                    setShowDetails((prev) => {
                      const next = !prev;
                      if (next) setDetailsTab('overview');
                      return next;
                    })
                  }
                  aria-expanded={showDetails}
                >
                  <span>{showDetails ? 'Hide full request details' : 'Show full request details'}</span>
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-4 w-4 transition-transform duration-200 ease-out ${showDetails ? 'rotate-180' : ''}`}
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Contact, Home, Pets, Notes, Agreement, and Signature are hidden by default.
                </p>
              </div>

              <div className="min-w-0 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm sm:p-8 md:col-span-2">
                <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Location</p>
                <div className="mt-2">
                  <p className="max-w-full break-words [overflow-wrap:anywhere] text-xl font-semibold leading-snug text-slate-900">
                    {booking.address}
                  </p>
                  <p className="mt-1 max-w-full break-words [overflow-wrap:anywhere] text-sm text-slate-500">
                    {booking.city}, {booking.state} {booking.zip}
                  </p>
                  {mapsHref ? (
                    <a
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700 sm:w-auto sm:justify-start"
                      href={mapsHref}
                      target="_blank"
                      rel="noreferrer"
                      title="Open in Google Maps"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
                      </svg>
                      Open in Google Maps
                    </a>
                  ) : null}
                </div>
              </div>
              {!showDetails ? pricingPanel : null}

              {showDetails ? (
                <div className="dash-slide-down min-w-0 max-w-full md:col-span-2">
                  <div className="min-w-0 space-y-10 sm:space-y-12">
                    <div className="rounded-2xl border border-slate-200 bg-white/80 shadow-sm backdrop-blur overflow-hidden">
                      <div className="w-full max-w-full overflow-x-auto">
                        <div className="inline-flex min-w-max whitespace-nowrap gap-2 p-2">
                        {(
                          [
                            { key: 'overview', label: 'Overview' },
                            { key: 'pricing', label: 'Pricing' },
                            { key: 'agreement', label: 'Agreement' },
                            { key: 'signature', label: 'Signature' }
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setDetailsTab(tab.key)}
                            className={`inline-flex shrink-0 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${
                              detailsTab === tab.key
                                ? 'bg-brand-700 text-white shadow-sm'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                            aria-current={detailsTab === tab.key ? 'page' : undefined}
                          >
                            {tab.label}
                          </button>
                        ))}
                        </div>
                      </div>
                    </div>

                    {detailsTab === 'overview' ? (
                    <div className="grid gap-5 sm:gap-6 md:grid-cols-2">
                      <div className="min-w-0 space-y-5 sm:space-y-6">
                    <div
                      id="onsite-eval-panel"
                      ref={onsitePanelRef}
                      className={`rounded-2xl border bg-white p-5 transition sm:p-6 lg:p-8 ${
                        focusFlash === 'onsite'
                          ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-300/80'
                          : 'border-slate-200'
                      }`}
                    >
                      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Contact</p>
                      <p className="mt-2 text-xl font-semibold text-slate-900">{booking.full_name}</p>
                      <div className="mt-2 flex flex-col gap-2 text-sm text-slate-600">
                        <a
                          className="flex min-w-0 items-start gap-2 text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                          href={`mailto:${booking.email}`}
                          title="Email customer"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                          </svg>
                          <span className="min-w-0 break-all">{booking.email}</span>
                        </a>
                        <a
                          className="inline-flex min-w-0 items-center gap-2 text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                          href={telHref}
                          title="Call customer"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="h-4 w-4 shrink-0 text-slate-500"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z"
                            />
                          </svg>
                          <span className="whitespace-nowrap">{formatPhone(booking.phone)}</span>
                        </a>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:p-8">
                      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Appointment</p>
                      <p className="mt-2 text-xl font-semibold text-slate-900">
                        {formatLongDateTime(booking.date, booking.time_window)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {booking.is_recurring ? `Recurring: ${booking.recurrence_pattern}` : 'One-time request'}
                      </p>
                    </div>
                      </div>

                      <div className="min-w-0 space-y-5 sm:space-y-6">

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:p-8">
                      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Service</p>
                      <p className="mt-2 text-xl font-semibold text-slate-900">{booking.service_type}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        Beds: {booking.bedrooms ?? '—'} | Baths: {booking.bathrooms ?? '—'} | Sq ft:{' '}
                        {booking.square_feet ?? '—'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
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
                      <p className="mt-1 text-sm text-slate-500">
                        Product sensitivity:{' '}
                        {booking.product_sensitivity ? booking.product_sensitivity_details || 'Yes' : 'No'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:p-8">
                      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Onsite evaluation</p>
                      {!onsiteRequiredEffective ? (
                        <div className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                          Not required for this request.
                        </div>
                      ) : booking.status === 'completed' ? (
                        <div className="mt-2 space-y-1 text-sm text-ink">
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
                        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                            className="button-outline h-11 w-full px-4 sm:h-9 sm:w-auto"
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
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <button
                              className="button-outline h-11 w-full px-4 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
                              onClick={handleOnsiteEvalSave}
                              disabled={!onsiteEvalDate || !onsiteEvalTimeWindow}
                              title={
                                onsiteEvalDate && onsiteEvalTimeWindow
                                  ? 'Save onsite evaluation'
                                  : 'Select a date and time first.'
                              }
                            >
                              Save
                            </button>
                            <button
                              className="button-outline h-11 w-full px-4 sm:h-9"
                              onClick={handleOnsiteEvalClear}
                              disabled={!booking.onsite_eval_date && !booking.onsite_eval_time_window}
                            >
                              Clear
                            </button>
                          </div>
                        </div>
                      )}
                      {booking.status !== 'completed' ? (
                        <div className="mt-3 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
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
                      {onsiteRequired ? <p className="mt-2 text-xs text-slate-500">Required before sending approval.</p> : null}
                    </div>
                      </div>
                    </div>
                    ) : null}

                    {detailsTab === 'pricing' ? pricingPanel : null}

                    {detailsTab === 'agreement' ? (
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
                        <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Agreement</p>
                        <p className="mt-2 text-sm text-ink">
                          {booking.agreement_accepted ? 'Accepted' : 'Not accepted'}
                        </p>
                      </div>
                      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
                        <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Manage link</p>
                        <p className="mt-2 text-sm text-ink">
                          {booking.status === 'completed'
                            ? booking.manage_token_expires_at
                              ? `Expires ${new Date(booking.manage_token_expires_at).toLocaleString()}`
                              : 'Expires 24 hours after completion'
                            : 'Expires 24 hours after completion'}
                        </p>
                      </div>
                    </div>
                    ) : null}

                    {detailsTab === 'overview' ? <hr className="border-slate-100" /> : null}

                    <div className="space-y-8">
                    {detailsTab === 'overview' ? (
                    <div className="rounded-2xl border border-slate-200/70 bg-slate-50 p-5 sm:p-6 lg:p-8">
                      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Notes</p>
                      <div className="mt-3 flex min-w-0 flex-wrap gap-2">
                        {notesParsed.preferredContact ? (
                          <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                            Contact:{' '}
                            <span className="min-w-0 break-words font-medium text-slate-600">{notesParsed.preferredContact}</span>
                          </span>
                        ) : null}
                        {notesParsed.homeAccess ? (
                          <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                            Access: <span className="min-w-0 break-words font-medium text-slate-600">{notesParsed.homeAccess}</span>
                          </span>
                        ) : null}
                        {notesParsed.addOns ? (
                          <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                            Add-ons: <span className="min-w-0 break-words font-medium text-slate-600">{notesParsed.addOns}</span>
                          </span>
                        ) : null}
                      </div>

                      {notesParsed.remainingText ? (
                        <div className="mt-3 max-w-full whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
                          {notesParsed.remainingText}
                        </div>
                      ) : (
                        <p className="mt-3 text-sm text-slate-600">No additional notes provided.</p>
                      )}
                    </div>
                    ) : null}

                    {detailsTab === 'signature' ? (
                    <div className="rounded-2xl border border-slate-200/70 bg-slate-50 p-5 sm:p-6 lg:p-8">
                      <p className="text-xs font-semibold tracking-widest uppercase text-slate-400">Signature</p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                            Signed
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {booking.final_price_approved ? 'Yes' : 'No'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                            Signed on
                          </p>
                          <p className="mt-1 break-words text-sm font-semibold text-slate-900">
                            {booking.final_price_approved_at
                              ? new Date(booking.final_price_approved_at).toLocaleString()
                              : '—'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                            Captured
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {booking.signature_image || booking.signature ? 'Yes' : 'No'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6">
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
                              <div className="min-w-0">
                                <p className="break-words text-sm text-slate-500">
                                  {booking.signature ? (
                                    <span className="font-medium text-slate-900">{booking.signature}</span>
                                  ) : (
                                    'No signature on file yet.'
                                  )}
                                </p>
                              </div>
                              <div
                                className="hidden h-10 w-24 shrink-0 rounded-lg border border-dashed border-slate-300 bg-slate-50 sm:block"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    ) : null}

                    <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">
                          Created {new Date(booking.created_at).toLocaleString()}
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <button className="button-outline" onClick={() => setShowManageLink(true)}>
                            View manage link
                          </button>
                        </div>
                      </div>
                    </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
              </div>
          </div>
        </Reveal>
      )}
      </main>

      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <Reveal>
            <div className="card max-w-md p-7">
            <h2 className="text-lg font-semibold text-ink">Delete request?</h2>
            <p className="mt-2 text-sm text-slate-600">
              This action cannot be undone. The request will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button className="button-outline" onClick={() => setShowDelete(false)}>
                Cancel
              </button>
              <button className="button-danger" onClick={handleDelete}>
                Confirm delete
              </button>
            </div>
            </div>
          </Reveal>
        </div>
      )}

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
