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

type BookingSnapshot = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service_type: string;
  date: string;
  time_window: string;
  notes: string | null;
  status: string;
  final_price?: number | null;
  final_price_approved?: boolean | null;
  final_price_approved_at?: string | null;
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
  const [date, setDate] = useState('');
  const [timeWindow, setTimeWindow] = useState('');
  const [hasEditedSchedule, setHasEditedSchedule] = useState(false);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [bookedWindows, setBookedWindows] = useState<string[]>([]);
  const [approvalAccepted, setApprovalAccepted] = useState(false);
  const [approvalSignature, setApprovalSignature] = useState('');
  const [approvalError, setApprovalError] = useState('');
  const [approving, setApproving] = useState(false);
  const onsiteRequired = booking?.onsite_eval_required ?? false;
  const approvalPending =
    Boolean(booking?.approval_requested_at) &&
    !booking?.final_price_approved &&
    booking?.status !== 'cancelled' &&
    booking?.status !== 'completed';
  const hasOnsiteScheduled = Boolean(booking?.onsite_eval_date);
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
  const statusLabel =
    booking?.status === 'cancelled'
      ? 'cancelled'
      : booking?.status === 'completed'
      ? 'completed'
      : booking?.status === 'in_progress'
      ? 'in progress'
      : booking?.status === 'confirmed'
      ? 'confirmed'
      : approvalPending
      ? 'awaiting approval'
      : onsiteRequired && hasOnsiteScheduled
      ? 'onsite evaluation'
      : 'request received';
  const isRescheduleLocked = Boolean(booking?.final_price_approved || booking?.final_price_approved_at);
  const minDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.functions.invoke('manage-booking', {
        body: { action: 'get', token }
      });
      if (cancelled) return;
      if (error || !data?.ok) {
        toast.error(data?.error ?? error?.message ?? 'Invalid or expired link.');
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
      setBookedWindows((data ?? []).map((row) => row.time_window));
    };
    loadBooked();
  }, [date]);

  const handleReschedule = async () => {
    if (isRescheduleLocked) {
      toast.error('Rescheduling is locked after final price approval. Please contact us for changes.');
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
      toast.error(data?.error ?? error?.message ?? 'Unable to update booking.');
      return;
    }
    toast.success('Booking updated.');
    setAdditionalNotes('');
    setBooking((prev) => (prev ? { ...prev, date, time_window: timeWindow, notes: data.booking.notes } : prev));
  };

  const handleCancel = async () => {
    const confirmed = window.confirm('Are you sure you want to cancel your booking?');
    if (!confirmed) return;
    const { data, error } = await supabase.functions.invoke('manage-booking', {
      body: { action: 'cancel', token }
    });
    if (error || !data?.ok) {
      toast.error(data?.error ?? error?.message ?? 'Unable to cancel booking.');
      return;
    }
    toast.success('Booking cancelled.');
    setBooking((prev) => (prev ? { ...prev, status: 'cancelled' } : prev));
  };

  const handleApprove = async () => {
    if (!booking) return;
    setApprovalError('');
    if (!approvalAccepted) {
      setApprovalError('Please accept the agreement to proceed.');
      return;
    }
    if (!approvalSignature) {
      setApprovalError('Please add your signature to approve.');
      return;
    }

    setApproving(true);
    const { data, error } = await supabase.functions.invoke('manage-booking', {
      body: { action: 'approve', token, signature_image: approvalSignature }
    });
    if (error || !data?.ok) {
      setApprovalError(data?.error ?? error?.message ?? 'Unable to approve final price.');
      setApproving(false);
      return;
    }
    toast.success('Final price approved. Your booking is confirmed!');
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="mx-auto max-w-4xl flex-1 px-6 py-12">
        <Reveal>
          <div className="card p-8">
            <h1 className="font-display text-3xl text-ink">Manage your booking</h1>
            {loading ? (
              <p className="mt-4 text-slate-600">Loading booking details...</p>
            ) : !booking ? (
              <p className="mt-4 text-rose-500">
                This link is invalid or has expired. Links remain active for 24 hours after completion.
              </p>
            ) : (
              <div className="mt-6 space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Status</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                    <div
                      className={`rounded-full px-3 py-1 text-center whitespace-nowrap ${
                        currentStage === 'request' || stageIndex >= 0
                          ? 'bg-[#022645] text-white'
                          : 'bg-slate-100 text-slate-500'
                      } ${stageIndex < 0 ? 'opacity-50' : ''} ${currentStage === 'request' ? 'ring-1 ring-[#022645]/30' : ''}`}
                    >
                      {isStageComplete('request') ? '✓ Request received' : 'Request received'}
                    </div>
                    <div
                      className={`rounded-full px-3 py-1 text-center whitespace-nowrap ${
                        !onsiteRequired && !hasOnsiteScheduled
                          ? 'bg-slate-100 text-slate-400 line-through opacity-60'
                          : currentStage === 'onsite' || stageIndex >= 1
                          ? 'bg-[#022645] text-white'
                          : 'bg-slate-100 text-slate-500'
                      } ${stageIndex < 1 && onsiteRequired ? 'opacity-60' : ''} ${currentStage === 'onsite' ? 'ring-1 ring-[#022645]/30' : ''}`}
                    >
                      {isStageComplete('onsite')
                        ? '✓ Onsite evaluation'
                        : 'Onsite evaluation'}
                    </div>
                    <div
                      className={`rounded-full px-3 py-1 text-center whitespace-nowrap ${
                        currentStage === 'awaiting' || stageIndex >= 2
                          ? 'bg-[#022645] text-white'
                          : 'bg-slate-100 text-slate-500'
                      } ${stageIndex < 2 ? 'opacity-60' : ''} ${currentStage === 'awaiting' ? 'ring-1 ring-[#022645]/30' : ''}`}
                    >
                      {isStageComplete('awaiting') ? '✓ Awaiting approval' : 'Awaiting approval'}
                    </div>
                    <div
                      className={`rounded-full px-3 py-1 text-center whitespace-nowrap ${
                        currentStage === 'confirmed' || stageIndex >= 3
                          ? 'bg-[#022645] text-white'
                          : 'bg-slate-100 text-slate-500'
                      } ${stageIndex < 3 ? 'opacity-60' : ''} ${currentStage === 'confirmed' ? 'ring-1 ring-[#022645]/30' : ''}`}
                    >
                      {isStageComplete('confirmed') ? '✓ Confirmed' : 'Confirmed'}
                    </div>
                    <div
                      className={`rounded-full px-3 py-1 text-center whitespace-nowrap ${
                        currentStage === 'in_progress' || stageIndex >= 4
                          ? 'bg-[#022645] text-white'
                          : 'bg-slate-100 text-slate-500'
                      } ${stageIndex < 4 ? 'opacity-60' : ''} ${currentStage === 'in_progress' ? 'ring-1 ring-[#022645]/30' : ''}`}
                    >
                      {isStageComplete('in_progress') ? '✓ In progress' : 'In progress'}
                    </div>
                    <div
                      className={`rounded-full px-3 py-1 text-center whitespace-nowrap ${
                        currentStage === 'completed' || stageIndex >= 5
                          ? 'bg-green-100 text-green-800'
                          : 'bg-slate-100 text-slate-500'
                      } ${stageIndex < 5 ? 'opacity-60' : ''} ${currentStage === 'completed' ? 'ring-1 ring-green-200' : ''}`}
                    >
                      {currentStage === 'completed' ? '✓ Completed' : 'Completed'}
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
                    {booking.status === 'cancelled'
                      ? 'Cancelled. No further action is needed.'
                      : approvalPending
                      ? 'Final price is ready—please review and sign to confirm.'
                    : booking.status === 'confirmed'
                    ? 'Confirmed. We’re scheduled and ready to serve.'
                    : booking.status === 'in_progress'
                    ? 'In progress. We’re taking care of the cleaning now.'
                    : booking.status === 'completed'
                    ? 'Completed. Thanks for choosing Clean Sweep!'
                    : onsiteRequired && booking.onsite_eval_date
                    ? `Onsite evaluation scheduled for ${new Date(booking.onsite_eval_date).toLocaleDateString()}${
                        booking.onsite_eval_time_window ? ` (${booking.onsite_eval_time_window})` : ''
                      }.`
                    : onsiteRequired
                    ? 'Request received. We’ll contact you to schedule the onsite evaluation.'
                    : 'Request received. Onsite evaluation is not required for this request.'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                  <p>
                    <strong>Current appointment:</strong> {formatLongDateTime(booking.date, booking.time_window)}
                  </p>
                  <p className="mt-1">
                    Contact: {booking.email} | {formatPhone(booking.phone)}
                  </p>
                  <p className="mt-1">
                    <strong>Status:</strong> {statusLabel}
                  </p>
                </div>

                {booking.status === 'cancelled' ? (
                  <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
                    This booking has already been cancelled. If you need a new appointment, please submit a new request.
                  </div>
                ) : booking.status === 'completed' ? (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
                    This request is completed. Need another visit? Submit a new request anytime.
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="label">New date</label>
                        <DatePicker
                          value={date}
                          minDate={minDate}
                          disableWeekends
                          disabled={isRescheduleLocked}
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
                          disabled={isRescheduleLocked}
                          onChange={(e) => {
                            setTimeWindow(e.target.value);
                            setHasEditedSchedule(true);
                          }}
                        >
                          <option value="" disabled>
                            Select a time window
                          </option>
                          {timeWindows.map((option) => {
                            const isBooked = bookedWindows.includes(option) && option !== booking.time_window;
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
                        disabled={isRescheduleLocked}
                        onChange={(e) => setAdditionalNotes(e.target.value)}
                        placeholder="Add any updates or requests"
                      />
                    </div>
                    {isRescheduleLocked ? (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                        Date/time changes are locked after final price approval and signature. Contact us directly if
                        you need a scheduling adjustment.
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Scheduling changes remain available until final price approval is signed.
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <button className="button" onClick={handleReschedule} disabled={isRescheduleLocked}>
                        Save changes
                      </button>
                      <button className="button-outline" onClick={handleCancel}>
                        Cancel booking
                      </button>
                    </div>
                    {booking.final_price ? (
                      <div className="rounded-xl border border-brand-100 bg-brand-50 p-5 text-sm text-brand-700">
                        <p className="text-xs uppercase tracking-[0.25em] text-brand-600">Final price approval</p>
                        <p className="mt-2 text-2xl font-semibold text-ink">${booking.final_price}</p>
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
                            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600">
                              By approving, you authorize Clean Sweep to perform the agreed cleaning during the
                              scheduled window, understand cancellations require at least 24-hour notice, and agree
                              to pay the final price shown. If access instructions change, please notify us before
                              the appointment.
                            </div>
                            <p className="mt-2 text-xs text-slate-600">
                              Once signed, the scheduled date/time is locked and any changes must be requested by
                              contacting us directly.
                            </p>
                            <label className="mt-3 flex items-center gap-2 text-xs text-slate-700">
                              <input
                                type="checkbox"
                                checked={approvalAccepted}
                                onChange={(event) => setApprovalAccepted(event.target.checked)}
                              />
                              I agree to the final price and service agreement above.
                            </label>
                            <div className="mt-4">
                              <label className="label">Signature</label>
                              <SignaturePad onChange={(value) => setApprovalSignature(value ?? '')} />
                            </div>
                            {approvalError && <p className="mt-2 text-xs text-rose-500">{approvalError}</p>}
                            <button className="button mt-4" onClick={handleApprove} disabled={approving}>
                              {approving ? 'Approving...' : 'Approve final price'}
                            </button>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                        Final price will appear here after the onsite evaluation.
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </Reveal>
      </main>
      <PublicFooter />
    </div>
  );
};
