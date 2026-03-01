import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { DatePicker } from '../components/DatePicker';
import { supabase } from '../lib/supabaseClient';
import { Reveal } from '../components/Reveal';
import { formatLongDateTime } from '../lib/dateFormat';
import { formatPhone } from '../lib/formatPhone';
import { SignaturePad } from '../components/SignaturePad';

const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];
const addOnPriceMap: Record<string, number> = {
  'Inside Oven': 35,
  'Inside Fridge': 30,
  'Interior Windows': 45,
  'Laundry Fold': 25,
  'Pet Hair Treatment': 40
};

type BookingSnapshot = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  service_type: string;
  date: string;
  time_window: string;
  notes: string | null;
  status: string;
  final_price?: number | null;
  final_price_approved?: boolean | null;
  final_price_approved_at?: string | null;
  agreement_accepted?: boolean | null;
  signature_image?: string | null;
  approval_requested_at?: string | null;
  onsite_eval_date?: string | null;
  onsite_eval_time_window?: string | null;
  onsite_eval_required?: boolean | null;
};

export const ManageBookingPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<BookingSnapshot | null>(null);
  const [linkErrorMessage, setLinkErrorMessage] = useState('');
  const [bookingIdCopied, setBookingIdCopied] = useState(false);
  const [date, setDate] = useState('');
  const [timeWindow, setTimeWindow] = useState('');
  const [hasEditedSchedule, setHasEditedSchedule] = useState(false);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [bookedWindows, setBookedWindows] = useState<string[]>([]);
  const [fullyBookedDates, setFullyBookedDates] = useState<Set<string>>(new Set());
  const [approvalAccepted, setApprovalAccepted] = useState(false);
  const [approvalSignature, setApprovalSignature] = useState('');
  const [approvalError, setApprovalError] = useState('');
  const [approving, setApproving] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelReasonDetails, setCancelReasonDetails] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const normalizedStatus = (booking?.status ?? '')
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');
  const isCancelled = normalizedStatus === 'cancelled';
  const isCompleted = normalizedStatus === 'completed';
  const isInProgress = normalizedStatus === 'in_progress';
  const isConfirmed = normalizedStatus === 'confirmed';
  const onsiteRequired = booking?.onsite_eval_required ?? false;
  const approvalPending =
    Boolean(booking?.approval_requested_at) &&
    !booking?.final_price_approved &&
    !isCancelled &&
    !isCompleted;
  const hasOnsiteScheduled = Boolean(booking?.onsite_eval_date);
  const currentStage = isCancelled
    ? 'cancelled'
    : isCompleted
    ? 'completed'
    : isInProgress
    ? 'in_progress'
    : isConfirmed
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
  const statusLabel =
    isCancelled
      ? 'Cancelled'
      : isCompleted
      ? 'Completed'
      : isInProgress
      ? 'In progress'
      : isConfirmed
      ? 'Confirmed'
      : approvalPending
      ? 'Awaiting approval'
      : onsiteRequired && hasOnsiteScheduled
      ? 'Onsite evaluation'
      : 'Request received';
  const pricingStatus =
    isCancelled
      ? 'Cancelled'
      : isCompleted
      ? 'Completed'
      : booking?.final_price && !booking?.final_price_approved
      ? 'Awaiting approval'
      : booking?.final_price_approved
      ? 'Approved'
      : onsiteRequired && hasOnsiteScheduled
      ? 'Onsite evaluation scheduled'
      : onsiteRequired
      ? 'Awaiting onsite evaluation'
      : 'Pending';
  const isRescheduleLocked = Boolean(booking?.final_price_approved || booking?.final_price_approved_at);
  const addOnSummary = useMemo(() => {
    const notes = booking?.notes ?? '';
    const match = notes.match(/Add-ons requested:\s*([^\n\r]+)/i);
    if (!match?.[1]) {
      return { items: [] as Array<{ name: string; amount: number | null }>, knownTotal: 0, hasUnknown: false };
    }
    const names = match[1]
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
    const items = names.map((name) => ({
      name,
      amount: Object.prototype.hasOwnProperty.call(addOnPriceMap, name) ? addOnPriceMap[name] : null
    }));
    const knownTotal = items.reduce((sum, item) => sum + (item.amount ?? 0), 0);
    const hasUnknown = items.some((item) => item.amount == null);
    return { items, knownTotal, hasUnknown };
  }, [booking?.notes]);
  const minDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  }, []);

  useEffect(() => {
    const loadFullyBookedDates = async () => {
      const rangeStart = new Date(minDate);
      const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
      };

      const { data, error } = await supabase
        .from('booked_slots')
        .select('date, time_window')
        .gte('date', formatDate(rangeStart));
      if (error) {
        console.error('Booked slots error:', error);
        return;
      }

      const perDate = new Map<string, Set<string>>();
      for (const row of data ?? []) {
        const rowDate = String(row.date);
        const rowWindow = String(row.time_window);
        const windows = perDate.get(rowDate) ?? new Set<string>();
        windows.add(rowWindow);
        perDate.set(rowDate, windows);
      }

      const nextFullyBooked = new Set<string>();
      for (const [rowDate, windows] of perDate.entries()) {
        if (windows.size >= timeWindows.length) {
          nextFullyBooked.add(rowDate);
        }
      }
      setFullyBookedDates(nextFullyBooked);
    };

    loadFullyBookedDates();
  }, [minDate]);

  const handleCopyBookingId = async () => {
    if (!booking?.id) return;
    try {
      await navigator.clipboard.writeText(booking.id);
      setBookingIdCopied(true);
      window.setTimeout(() => setBookingIdCopied(false), 1200);
      toast.success('Booking ID copied.');
    } catch (error) {
      console.error('Clipboard error:', error);
      toast.error('Unable to copy. Please select and copy manually.');
    }
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!token) {
        setLinkErrorMessage('This link is invalid or has expired. Links remain active for 24 hours after completion.');
        setLoading(false);
        return;
      }
      setLinkErrorMessage('');
      const { data, error } = await supabase.functions.invoke('manage-booking', {
        body: { action: 'get', token }
      });
      if (cancelled) return;
      if (error || !data?.ok) {
        const apiMessage = typeof data?.error === 'string' ? data.error : '';
        const fallbackMessage = 'This link is invalid or has expired. Links remain active for 24 hours after completion.';
        const safeInlineMessage =
          apiMessage && !/Edge Function returned a non-2xx status code/i.test(apiMessage) ? apiMessage : fallbackMessage;
        setLinkErrorMessage(safeInlineMessage);

        // Only toast unexpected transport/runtime failures.
        if (error && !/non-2xx status code/i.test(error.message)) {
          toast.error(error.message);
        }
        setLoading(false);
        return;
      }
      setBooking(data.booking as BookingSnapshot);
      if (!hasEditedSchedule) {
        setDate(data.booking.date);
        setTimeWindow(data.booking.time_window);
      }
      setLoading(false);
    };
    load();
    const interval = setInterval(load, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token, hasEditedSchedule]);

  useEffect(() => {
    const loadBooked = async () => {
      if (!date) {
        setBookedWindows([]);
        return;
      }
      const { data, error } = await supabase
        .from('booked_slots')
        .select('time_window')
        .eq('date', date);
      if (error) {
        console.error('Booked slots error:', error);
        return;
      }
      const windows = (data ?? []).map((row) => row.time_window);
      setBookedWindows(windows);
      setFullyBookedDates((prev) => {
        const next = new Set(prev);
        const distinctWindows = new Set(windows);
        if (distinctWindows.size >= timeWindows.length) {
          next.add(date);
        } else {
          next.delete(date);
        }
        return next;
      });
    };
    loadBooked();
  }, [date]);

  useEffect(() => {
    if (!booking || !timeWindow) return;
    const isOriginalDate = date === booking.date;
    const canKeepOriginalSlot = isOriginalDate && timeWindow === booking.time_window;
    if (bookedWindows.includes(timeWindow) && !canKeepOriginalSlot) {
      setTimeWindow('');
    }
  }, [booking, date, timeWindow, bookedWindows]);

  const handleReschedule = async () => {
    if (isRescheduleLocked) {
      toast.error('Rescheduling is locked after final approval. Please contact us for changes.');
      return;
    }
    if (!date || !timeWindow) {
      toast.error('Choose a date and time window.');
      return;
    }
    const { data, error } = await supabase.functions.invoke('manage-booking', {
      body: {
        action: 'update',
        token,
        date,
        time_window: timeWindow,
        additional_notes: additionalNotes.trim() || undefined
      }
    });
    if (error || !data?.ok) {
      const apiMessage = typeof data?.error === 'string' ? data.error : '';
      const message = (apiMessage || error?.message || '').toLowerCase();
      const isConflictLike =
        message.includes('already booked') ||
        message.includes('duplicate') ||
        message.includes('unique') ||
        message.includes('conflict') ||
        message.includes('non-2xx status code');
      toast.error(
        isConflictLike
          ? 'That date/time window is already booked. Please choose a different slot.'
          : apiMessage || error?.message || 'Unable to update booking.'
      );
      return;
    }
    toast.custom(
      (t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-soft`}
        >
          <p className="text-sm font-semibold text-emerald-700">✓ Changes submitted</p>
          <p className="mt-1 text-xs text-slate-600">We&apos;ll confirm your updated appointment shortly.</p>
        </div>
      ),
      { duration: 3200 }
    );
    setAdditionalNotes('');
    setBooking((prev) => (prev ? { ...prev, date, time_window: timeWindow, notes: data.booking.notes } : prev));
  };

  const handleCancel = async () => {
    if (cancelling) return;
    setCancelling(true);
    const reason = cancelReason.trim();
    const details = cancelReasonDetails.trim();

    const { data, error } = await supabase.functions.invoke('manage-booking', {
      body: {
        action: 'cancel',
        token,
        cancel_reason: reason || undefined,
        cancel_details: details || undefined
      }
    });
    if (error || !data?.ok) {
      toast.error(data?.error ?? error?.message ?? 'Unable to cancel booking.');
      setCancelling(false);
      return;
    }
    toast.success('Booking cancelled.');
    setShowCancelModal(false);
    setCancelReason('');
    setCancelReasonDetails('');
    setBooking((prev) => (prev ? { ...prev, status: 'cancelled' } : prev));
    setCancelling(false);
  };

  const handleApprove = async () => {
    if (!booking) return;
    setApprovalError('');
    if (!approvalAccepted) {
      const message = 'Please accept the agreement to proceed.';
      setApprovalError(message);
      toast.error(message);
      return;
    }
    if (!approvalSignature) {
      const message = 'Please add your signature to approve.';
      setApprovalError(message);
      toast.error(message);
      return;
    }

    setApproving(true);
    const { data, error } = await supabase.functions.invoke('manage-booking', {
      body: { action: 'approve', token, signature_image: approvalSignature }
    });
    if (error || !data?.ok) {
      setApprovalError(data?.error ?? error?.message ?? 'Unable to approve the final service total.');
      setApproving(false);
      return;
    }
    toast.success('Final service total approved. Your booking is confirmed!');
    setBooking((prev) =>
      prev
        ? {
            ...prev,
            status: 'confirmed',
            final_price_approved: true,
            final_price_approved_at: data.booking?.final_price_approved_at ?? new Date().toISOString()
          }
        : prev
    );
    setApproving(false);
  };

  const handlePrintAgreement = () => {
    if (!booking?.final_price) return;
    const agreementPoints = [
      'We will clean during the scheduled service window.',
      'Cancellations require at least 24 hours’ notice.',
      `The final service total is $${booking.final_price}.`,
      'Access instructions must be provided before the appointment.'
    ];

    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const appointmentAddress = [booking.address, booking.city, booking.state, booking.zip].filter(Boolean).join(', ');
    const signedDate = booking.final_price_approved_at
      ? new Date(booking.final_price_approved_at).toLocaleString()
      : '';
    const generatedDate = new Date().toLocaleString();
    const terms = [
      'Service will be performed during the agreed appointment window.',
      'Final service total reflects the agreed scope and add-ons listed for this booking.',
      'Access instructions must be available before the scheduled start time.',
      'Cancellations or schedule changes require at least 24 hours notice when possible.',
      'Any additional scope requested at visit time may require approval and a service total adjustment.'
    ];

    const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Rise &amp; Shine Service Agreement</title>
    <style>
      :root { color-scheme: light; }
      body { font-family: "Times New Roman", Times, serif; margin: 0; background: #f8fafc; color: #111827; }
      .page { max-width: 840px; margin: 0 auto; padding: 30px 20px 40px; }
      .card { background: #fff; border: 1px solid #d1d5db; border-radius: 10px; padding: 28px; }
      .top { display: flex; justify-content: space-between; gap: 16px; border-bottom: 2px solid #111827; padding-bottom: 12px; }
      h1 { font-size: 24px; margin: 0; letter-spacing: 0.02em; text-transform: uppercase; }
      .brand { font-size: 12px; color: #374151; text-align: right; line-height: 1.45; }
      .section { margin-top: 18px; }
      .section h2 { margin: 0 0 8px; font-size: 14px; letter-spacing: 0.03em; text-transform: uppercase; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; }
      .row { font-size: 13px; line-height: 1.4; }
      .label { color: #4b5563; display: inline-block; min-width: 140px; }
      .total { margin-top: 10px; font-size: 28px; font-weight: 700; }
      .terms { margin: 10px 0 0; padding: 0 0 0 18px; }
      .terms li { margin: 6px 0; font-size: 13px; line-height: 1.45; }
      .signature-wrap { margin-top: 16px; border-top: 1px solid #d1d5db; padding-top: 12px; }
      .signature-img { max-height: 90px; max-width: 320px; border-bottom: 1px solid #111827; display: block; margin-bottom: 6px; }
      .sig-line { margin-top: 8px; border-bottom: 1px solid #111827; height: 34px; width: 320px; }
      .footer { margin-top: 18px; font-size: 11px; color: #4b5563; border-top: 1px solid #e5e7eb; padding-top: 10px; }
      @media print {
        body { background: #fff; }
        .page { padding: 0; }
        .card { border: none; border-radius: 0; padding: 0; }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <div class="card">
        <div class="top">
          <div>
            <h1>Service Agreement</h1>
            <div style="margin-top:4px;font-size:12px;color:#4b5563;">Generated: ${escapeHtml(generatedDate)}</div>
          </div>
          <div class="brand">
            <strong>Rise &amp; Shine Housekeeping</strong><br />
            Booking Agreement Copy<br />
            Booking ID: ${escapeHtml(booking.id)}
          </div>
        </div>

        <div class="section">
          <h2>Client & Service Details</h2>
          <div class="grid">
            <div class="row"><span class="label">Customer:</span> ${escapeHtml(booking.full_name)}</div>
            <div class="row"><span class="label">Email:</span> ${escapeHtml(booking.email)}</div>
            <div class="row"><span class="label">Phone:</span> ${escapeHtml(formatPhone(booking.phone))}</div>
            <div class="row"><span class="label">Service Type:</span> ${escapeHtml(booking.service_type)}</div>
            <div class="row"><span class="label">Appointment:</span> ${escapeHtml(formatLongDateTime(booking.date, booking.time_window))}</div>
            <div class="row"><span class="label">Service Address:</span> ${escapeHtml(appointmentAddress || 'Not provided')}</div>
          </div>
          <div class="total">Final Service Total: $${escapeHtml(String(booking.final_price))}</div>
        </div>

        <div class="section">
          <h2>Agreement Terms</h2>
          <ul class="terms">
            ${terms.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>

        <div class="section signature-wrap">
          <h2>Customer Authorization</h2>
          ${
            booking.signature_image
              ? `<img class="signature-img" src="${escapeHtml(booking.signature_image)}" alt="Customer signature" />`
              : '<div class="sig-line"></div>'
          }
          <div class="row"><span class="label">Signature:</span> ${
            booking.signature_image ? 'On file (digital signature)' : 'Not yet signed'
          }</div>
          <div class="row"><span class="label">Signed Date:</span> ${escapeHtml(signedDate || 'Pending signature')}</div>
          <div class="row"><span class="label">Agreement Accepted:</span> ${
            booking.agreement_accepted ? 'Yes' : 'No'
          }</div>
        </div>

        <div class="footer">
          This document is generated from the secure manage link for customer records. Use Print -> Save as PDF to keep a signed copy.
        </div>
      </div>
    </div>
  </body>
</html>`;

    const htmlBlob = new Blob([html], { type: 'text/html' });
    const htmlUrl = URL.createObjectURL(htmlBlob);
    const printWindow = window.open(htmlUrl, '_blank');
    if (!printWindow) {
      toast.error('Popup blocked. Please allow popups to download the agreement.');
      URL.revokeObjectURL(htmlUrl);
      return;
    }
    // Give the browser time to load the document, then release the object URL.
    window.setTimeout(() => URL.revokeObjectURL(htmlUrl), 60_000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="mx-auto max-w-4xl flex-1 px-6 py-12">
        <Reveal>
          <div className="card p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="font-display text-3xl text-ink">Manage your booking</h1>
                {!loading && booking ? (
                  <div className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-600">
                        Booking ID
                      </p>
                      <p className="mt-1 break-all font-mono text-[13px] font-semibold text-ink">{booking.id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyBookingId}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-white text-brand-700 transition hover:border-brand-300 hover:bg-brand-100"
                      aria-label="Copy booking ID"
                      title={bookingIdCopied ? 'Copied!' : 'Copy booking ID'}
                    >
                      {bookingIdCopied ? (
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.25">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="9" y="9" width="11" height="11" rx="2" />
                          <path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
                        </svg>
                      )}
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
            {loading ? (
              <p className="mt-4 text-slate-600">Loading booking details...</p>
            ) : !booking ? (
              <p className="mt-4 text-rose-500">
                {linkErrorMessage || 'This link is invalid or has expired. Links remain active for 24 hours after completion.'}
              </p>
            ) : (
              <div className="mt-6 space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Status</span>
                  </div>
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
                      const isSkipped = stage.key === 'onsite' && !onsiteRequired && !hasOnsiteScheduled;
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
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${circleClass} ${
                                isCurrent ? 'status-stage-current-node' : ''
                              }`}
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
                          const isSkipped = stage.key === 'onsite' && !onsiteRequired && !hasOnsiteScheduled;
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
                            <div key={stage.key} className={`flex min-w-0 flex-1 flex-col items-center ${isFuture ? 'opacity-70' : ''}`}>
                              <div
                                className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition ${circleClass} ${
                                  isCurrent ? 'status-stage-current-node' : ''
                                }`}
                                aria-label={stage.label}
                              >
                                {isSkipped ? (
                                  '—'
                                ) : completed ? (
                                  '✓'
                                ) : (
                                  index + 1
                                )}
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
                  <p className="mt-3 text-xs text-slate-500">
                    {isCancelled
                      ? 'Cancelled. No further action is needed.'
                      : approvalPending
                      ? 'Your final service total is ready. Please review and sign to confirm.'
                    : isConfirmed
                    ? 'Confirmed. You are scheduled, and we are ready to serve.'
                    : isInProgress
                    ? 'In progress. We are currently cleaning.'
                    : isCompleted
                    ? 'Completed. Thank you for choosing us!'
                    : onsiteRequired && booking.onsite_eval_date
                    ? `Onsite evaluation is scheduled for ${new Date(booking.onsite_eval_date).toLocaleDateString()}${
                        booking.onsite_eval_time_window ? ` (${booking.onsite_eval_time_window})` : ''
                      }.`
                    : onsiteRequired
                    ? 'Request received. We will contact you within 1 business day to schedule an onsite evaluation.'
                    : 'Request received. No onsite evaluation is required for this request.'}
                  </p>
                </div>
                <div className="rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">Next step</p>
                  <p className="mt-2 text-sm text-slate-700">
                    {isCancelled
                      ? 'No further action is needed.'
                      : isCompleted
                      ? 'This request is complete. Submit a new request anytime.'
                      : approvalPending
                      ? 'Please review the final service total and sign the service agreement to confirm your appointment.'
                      : onsiteRequired && !hasOnsiteScheduled
                      ? 'We will contact you within 1 business day to schedule an onsite evaluation.'
                      : onsiteRequired && hasOnsiteScheduled
                      ? 'We will complete the onsite evaluation, then send your final service total for approval.'
                      : isConfirmed
                      ? 'You are confirmed. We will arrive during your scheduled window.'
                      : isInProgress
                      ? 'We are currently cleaning. We will mark this complete when finished.'
                      : 'We will confirm your appointment details within 1 business day.'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v2M16 3v2" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16" />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                          />
                        </svg>
                        Appointment
                      </p>
                      <p className="mt-1 font-medium text-ink">
                        {formatLongDateTime(booking.date, booking.time_window)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 6h16v12H4V6Z"
                          />
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                        </svg>
                        Contact
                      </p>
                      <p className="mt-1 break-words font-medium text-ink">
                        {booking.email} • {formatPhone(booking.phone)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 19h16"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7 19V7.5A2.5 2.5 0 0 1 9.5 5h5A2.5 2.5 0 0 1 17 7.5V19"
                          />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 9h4" />
                        </svg>
                        Service
                      </p>
                      <p className="mt-1 font-medium text-ink">{booking.service_type}</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 text-slate-400"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 22a10 10 0 1 0-10-10A10 10 0 0 0 12 22Z"
                          />
                        </svg>
                        Status
                      </p>
                      <p className="mt-1 font-medium text-ink">{statusLabel}</p>
                    </div>
                  </div>
                </div>

                {isCancelled ? (
                  <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
                    This booking has already been cancelled. If you need a new appointment, please submit a new request.
                  </div>
                ) : isCompleted ? (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
                    This request is completed. Need another visit? Submit a new request anytime.
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3M4 11h16" />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M6 5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                            />
                          </svg>
                        </span>
                        <div>
                          <h2 className="text-base font-semibold text-ink">Reschedule Request</h2>
                          <p className="mt-1 text-sm text-slate-600">
                            Choose a new date and time window. We will confirm any changes.
                          </p>
                        </div>
                      </div>
                      <div className="mt-5 space-y-5">
                        {isRescheduleLocked ? (
                          <>
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                              Date/time changes are locked after final approval and signature. Contact us directly if
                              you need a scheduling adjustment.
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                                Current appointment
                              </p>
                              <p className="mt-2 text-sm font-medium text-ink">
                                {formatLongDateTime(booking.date, booking.time_window)}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <label className="label mb-0">New date</label>
                                  <span className="group relative inline-flex">
                                    <span
                                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                                      aria-label="Why can't I pick sooner?"
                                    >
                                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 17h.01" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 13a2 2 0 1 0-2-2" />
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                        />
                                      </svg>
                                    </span>
                                    <div className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 w-72 -translate-x-1/2 translate-y-1 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-600 opacity-0 shadow-soft transition group-hover:translate-y-0 group-hover:opacity-100">
                                      Appointments require at least 72 hours&apos; notice to ensure availability.
                                    </div>
                                  </span>
                                </div>
                                <DatePicker
                                  value={date}
                                  minDate={minDate}
                                  disableWeekends
                                  isDateDisabled={(dateValue) => fullyBookedDates.has(dateValue)}
                                  onChange={(value) => {
                                    setDate(value);
                                    setHasEditedSchedule(true);
                                  }}
                                />
                                <p className="mt-2 text-xs text-slate-500">
                                  Weekdays only. Select a date at least 3 days (72 hours) out.
                                </p>
                              </div>
                              <div>
                                <label className="label">New time window</label>
                                <select
                                  className="input select-input"
                                  value={timeWindow}
                                  onChange={(e) => {
                                    setTimeWindow(e.target.value);
                                    setHasEditedSchedule(true);
                                  }}
                                >
                                  <option value="" disabled>
                                    Select a time window
                                  </option>
                                  {timeWindows.map((option) => {
                                    const isOriginalDate = date === booking.date;
                                    const canKeepOriginalSlot = isOriginalDate && option === booking.time_window;
                                    const isBooked = bookedWindows.includes(option) && !canKeepOriginalSlot;
                                    return (
                                      <option key={option} value={option} disabled={isBooked}>
                                        {option} {isBooked ? '(Booked)' : ''}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="label">Additional notes (optional)</label>
                              <textarea
                                className="input min-h-[120px]"
                                value={additionalNotes}
                                onChange={(e) => setAdditionalNotes(e.target.value)}
                                placeholder="Add any updates or requests"
                              />
                            </div>

                            <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-slate-700">
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                                <svg
                                  viewBox="0 0 24 24"
                                  className="h-3.5 w-3.5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 17h.01" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 11h1v5h1" />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                  />
                                </svg>
                              </span>
                              <span className="leading-5">Schedule changes can be requested until the service total is approved.</span>
                            </div>
                          </>
                        )}

                        <div className="flex flex-wrap gap-3">
                          {!isRescheduleLocked ? (
                            <button className="button" onClick={handleReschedule}>
                              Save changes
                            </button>
                          ) : null}
                          <button className="button-outline" onClick={() => setShowCancelModal(true)}>
                            Cancel booking
                          </button>
                        </div>
                      </div>
                    </div>
                    {booking.final_price ? (
                      <div className="rounded-xl border border-brand-100 bg-brand-50 p-5 text-sm text-brand-700">
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                              booking.final_price_approved
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-brand-700/10 text-brand-700'
                            }`}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="h-5 w-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
                            {booking.final_price_approved ? 'Service total approved' : 'Service total ready for approval'}
                          </p>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                              Final service total
                            </p>
                            <p className="mt-2 text-4xl font-semibold tabular-nums text-ink">
                              ${booking.final_price}
                            </p>
                            <p className="mt-2 text-xs text-slate-600">Includes all agreed services and add-ons.</p>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                              Service summary
                            </p>
                            <div className="mt-3 space-y-2 text-sm">
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-slate-600">{booking.service_type}</span>
                                <span className="font-semibold tabular-nums text-ink">
                                  {addOnSummary.items.length > 0 &&
                                  !addOnSummary.hasUnknown &&
                                  booking.final_price >= addOnSummary.knownTotal
                                    ? `$${booking.final_price - addOnSummary.knownTotal}`
                                    : 'Included'}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-slate-600">Add-ons</span>
                                <span className="font-semibold tabular-nums text-ink">
                                  {addOnSummary.items.length === 0
                                    ? '$0'
                                    : addOnSummary.hasUnknown
                                      ? 'Included'
                                      : `$${addOnSummary.knownTotal}`}
                                </span>
                              </div>
                              {addOnSummary.items.length > 0 ? (
                                <ul className="mt-2 space-y-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                                  {addOnSummary.items.map((item) => (
                                    <li key={item.name} className="flex items-center justify-between gap-3">
                                      <span className="inline-flex items-center gap-2">
                                        <span
                                          className="h-1.5 w-1.5 rounded-full bg-slate-400"
                                          aria-hidden="true"
                                        />
                                        {item.name}
                                      </span>
                                      <span className="tabular-nums text-slate-600">
                                        {item.amount != null ? `$${item.amount}` : ''}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                              <div className="h-px bg-slate-200/70" />
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold text-slate-700">Total</span>
                                <span className="text-base font-semibold tabular-nums text-ink">
                                  ${booking.final_price}
                                </span>
                              </div>
                            </div>
                            {addOnSummary.hasUnknown ? (
                              <p className="mt-3 text-xs text-slate-500">
                                Some add-ons do not have a listed amount in this summary. The total above is the agreed
                                service total.
                              </p>
                            ) : null}
                          </div>
                        </div>
                        {booking.final_price_approved ? (
                          <>
                            <p className="mt-2 text-xs text-slate-600">
                              Approved {booking.final_price_approved_at ? `on ${new Date(booking.final_price_approved_at).toLocaleDateString()}` : ''}.
                            </p>
                            <p className="mt-2 text-xs text-slate-600">
                              Scheduling changes are now locked. Contact us directly if anything changes.
                            </p>
                          </>
                        ) : (
                          <>
                            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Appointment summary
                              </p>
                              <div className="mt-3 space-y-2">
                                <p className="flex items-start gap-2">
                                  <span className="mt-0.5 text-slate-500" aria-hidden="true">
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v2M16 3v2" />
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16" />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M6 5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                                      />
                                    </svg>
                                  </span>
                                  <span>
                                    <span className="font-semibold text-slate-700">Appointment:</span>{' '}
                                    <span className="font-medium text-ink">{formatLongDateTime(booking.date, booking.time_window)}</span>
                                  </span>
                                </p>
                                <p className="flex items-start gap-2">
                                  <span className="mt-0.5 text-slate-500" aria-hidden="true">
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16" />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M7 19V7.5A2.5 2.5 0 0 1 9.5 5h5A2.5 2.5 0 0 1 17 7.5V19"
                                      />
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 9h4" />
                                    </svg>
                                  </span>
                                  <span>
                                    <span className="font-semibold text-slate-700">Service:</span>{' '}
                                    <span className="font-medium text-ink">{booking.service_type}</span>
                                  </span>
                                </p>
                                <p className="flex items-start gap-2">
                                  <span className="mt-0.5 text-slate-500" aria-hidden="true">
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 21s7-5 7-11a7 7 0 1 0-14 0c0 6 7 11 7 11Z"
                                      />
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 10.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
                                    </svg>
                                  </span>
                                  <span>
                                    <span className="font-semibold text-slate-700">Address:</span>{' '}
                                    <span className="font-medium text-ink">
                                      {booking.address ? (
                                        <>
                                          {booking.address}
                                          {booking.city ? `, ${booking.city}` : ''}
                                          {booking.state ? `, ${booking.state}` : ''}
                                          {booking.zip ? ` ${booking.zip}` : ''}
                                        </>
                                      ) : (
                                        '—'
                                      )}
                                    </span>
                                  </span>
                                </p>
                              </div>
                            </div>
                            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-700">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="font-semibold text-slate-800">By approving, you agree that:</p>
                                <button
                                  type="button"
                                  onClick={handlePrintAgreement}
                                  className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4 text-slate-500"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9V4h12v5" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18h12v2H6z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 14h12v6H6z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 14v-3h8v3" />
                                  </svg>
                                  Download agreement (PDF)
                                </button>
                              </div>
                              <ul className="mt-3 space-y-2">
                                {[
                                  'We will clean during the scheduled service window.',
                                  'Cancellations require at least 24 hours’ notice.',
                                  `The final service total is $${booking.final_price}.`,
                                  'Access instructions must be provided before the appointment.'
                                ].map((item) => (
                                  <li key={item} className="flex items-start gap-2">
                                    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-700/10 text-[10px] font-bold text-brand-700">
                                      ✓
                                    </span>
                                    <span className="leading-5">{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <p className="mt-2 text-xs text-slate-600">
                              Once signed, the scheduled date/time is locked and any changes must be requested by
                              contacting us directly.
                            </p>
                            <div className="mt-4">
                              <label className="flex items-start gap-3 text-sm text-slate-800">
                                <span className="relative mt-0.5 inline-flex">
                                  <input
                                    type="checkbox"
                                    checked={approvalAccepted}
                                    onChange={(event) => {
                                      setApprovalAccepted(event.target.checked);
                                      if (approvalError) setApprovalError('');
                                    }}
                                    className="peer sr-only"
                                  />
                                  <span
                                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md border transition ${
                                      approvalAccepted
                                        ? 'border-[#022645] bg-[#022645] text-white'
                                        : 'border-slate-300 bg-white text-transparent'
                                    } ${approvalError && !approvalAccepted ? 'ring-2 ring-rose-200' : ''}`}
                                    aria-hidden="true"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      className={`h-4 w-4 transition ${approvalAccepted ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.6"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                  </span>
                                </span>
                                <span className="leading-6">
                                  I agree to the final service total and service agreement above <span className="text-rose-500">*</span>
                                </span>
                              </label>
                              {!approvalAccepted ? (
                                <div className="mt-2 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4" />
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 17h.01" />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M10.3 4.3a2 2 0 0 1 3.4 0l7.2 12.5A2 2 0 0 1 19.2 20H4.8a2 2 0 0 1-1.7-3.2l7.2-12.5Z"
                                      />
                                    </svg>
                                  </span>
                                  This checkbox is required to approve the final service total.
                                </div>
                              ) : null}
                            </div>
                            <div className="mt-4">
                              <label className="label">Signature</label>
                              <p className="mt-2 text-xs text-slate-600">
                                <span className="font-semibold text-slate-700">Signature required</span> to approve the final
                                service total. Signing confirms your agreement and locks the appointment time.
                              </p>
                              <SignaturePad
                                onChange={(value) => {
                                  setApprovalSignature(value ?? '');
                                  if (approvalError) setApprovalError('');
                                }}
                              />
                            </div>
                            {approvalError && <p className="mt-2 text-xs text-rose-500">{approvalError}</p>}
                            <button
                              className="button mt-4"
                              onClick={handleApprove}
                              disabled={approving}
                            >
                              {approving ? 'Approving...' : 'Approve & Confirm Appointment'}
                            </button>
                            <p className="mt-2 text-xs text-slate-500">
                              After approval, you&apos;ll receive a confirmation email with your signed agreement.
                            </p>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm">
                        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Service review</p>
                        <div className="mt-4 grid gap-3">
                          <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                Final service total
                              </p>
                              <p className="mt-1 font-semibold text-ink">Pending</p>
                            </div>
                            <p className="text-xs text-slate-500">
                              Set after evaluation
                            </p>
                          </div>
                          <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                Status
                              </p>
                              <p className="mt-1 font-semibold text-ink">{pricingStatus}</p>
                            </div>
                          </div>
                        </div>
                        <p className="mt-4 text-xs text-slate-500">
                          Final service details are confirmed after the onsite evaluation (if required).
                        </p>
                      </div>
                    )}
                  </>
                )}

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Need help?</p>
                  <p className="mt-2 text-sm text-slate-600">
                    Need to update something else or have a question? Contact us and we&apos;ll help.
                  </p>
                  <div className="mt-4 grid gap-2 text-sm">
                    <a
                      href="tel:+14234701429"
                      className="inline-flex items-center gap-2 font-medium text-ink underline-offset-4 hover:underline"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z"
                        />
                      </svg>
                      Call/Text (423) 470-1429
                    </a>
                    <a
                      href="mailto:hello@riseandshinetn.com"
                      className="inline-flex items-center gap-2 font-medium text-ink underline-offset-4 hover:underline"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16v12H4V6Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                      </svg>
                      hello@riseandshinetn.com
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </main>
      <PublicFooter />

      {showCancelModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Cancel booking"
          onClick={() => (cancelling ? null : setShowCancelModal(false))}
        >
          <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-ink">Cancel booking?</h2>
                <p className="mt-2 text-sm text-slate-600">
                  This will cancel your request. If you still want service, you can submit a new request anytime.
                </p>
              </div>
              <button
                type="button"
                className="text-slate-500 transition hover:text-slate-700"
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="label">Reason (optional)</label>
                <select
                  className="input select-input"
                  value={cancelReason}
                  disabled={cancelling}
                  onChange={(e) => setCancelReason(e.target.value)}
                >
                  <option value="">Select a reason (optional)</option>
                  <option value="Scheduling conflict">Scheduling conflict</option>
                  <option value="No longer needed">No longer needed</option>
                  <option value="Budget">Budget</option>
                  <option value="Found another service">Found another service</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {cancelReason === 'Other' ? (
                <div>
                  <label className="label">Details (optional)</label>
                  <textarea
                    className="input min-h-[110px]"
                    value={cancelReasonDetails}
                    disabled={cancelling}
                    onChange={(e) => setCancelReasonDetails(e.target.value)}
                    placeholder="Share any details (optional)"
                  />
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="button-outline"
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
              >
                Keep booking
              </button>
              <button type="button" className="button" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? 'Cancelling...' : 'Yes, cancel booking'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
