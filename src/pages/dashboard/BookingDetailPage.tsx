import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showManageLink, setShowManageLink] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');
  const [onsiteEvalDate, setOnsiteEvalDate] = useState('');
  const [onsiteEvalTimeWindow, setOnsiteEvalTimeWindow] = useState('');
  const [editingOnsiteEval, setEditingOnsiteEval] = useState(true);
  const [sendingApproval, setSendingApproval] = useState(false);
  const [hasPriorBooking, setHasPriorBooking] = useState<boolean | null>(null);
  const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];

  const loadBooking = async () => {
    if (!id) return;
    setLoading(true);
    const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single();
    if (error) {
      console.error(error);
      toast.error('Unable to load request.');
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
      toast.error(data?.error ?? error?.message ?? 'Unable to send approval email.');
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
  const estimateRange =
    booking?.estimated_price != null
      ? `${Math.round(booking.estimated_price * 0.9)}–${Math.round(booking.estimated_price * 1.1)}`
      : null;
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
  const showOnsite = Boolean(booking?.onsite_eval_date);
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
    : showOnsite
    ? 'onsite'
    : 'request';
  const stageOrder = ['request', 'onsite', 'awaiting', 'confirmed', 'in_progress', 'completed'] as const;
  const stageIndex = stageOrder.indexOf(currentStage as (typeof stageOrder)[number]);
  const isStageComplete = (stage: (typeof stageOrder)[number]) => stageIndex > stageOrder.indexOf(stage);
  const stageProgress =
    stageIndex <= 0
      ? 0
      : Math.min(1, stageIndex / (stageOrder.length - 1));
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

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-6">
          <Link to="/dashboard" className="text-sm text-brand-700">
            ← Back to requests
          </Link>
        </div>

        {loading || !booking ? (
          <div className="card p-8 text-center text-slate-500">Loading request...</div>
        ) : (
          <Reveal>
            <div className="card p-8 space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="font-display text-3xl text-ink">{booking.full_name}</h1>
                  <p className="text-sm text-slate-600">
                    Request ID: <span className="font-semibold text-ink">{booking.id}</span>
                  </p>
                </div>
                <div className="text-xs text-slate-500" />
              </div>

            <div className="grid gap-4 text-sm text-slate-700 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-white p-4 text-sm text-slate-600 md:col-span-2">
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
                      !onsiteRequiredEffective && !showOnsite
                        ? 'bg-slate-100 text-slate-400 line-through opacity-60'
                        : currentStage === 'onsite' || stageIndex >= 1
                        ? 'bg-[#022645] text-white'
                        : 'bg-slate-100 text-slate-500'
                    } ${stageIndex < 1 && onsiteRequiredEffective ? 'opacity-60' : ''} ${currentStage === 'onsite' ? 'ring-1 ring-[#022645]/30' : ''}`}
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
                  <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
                    This request is completed. No further actions are required.
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      className="button-outline h-9 px-3 disabled:cursor-not-allowed disabled:opacity-50"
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
                      className="button-outline h-9 px-3 disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => handleStatusUpdate('confirmed')}
                      disabled={saving || !canConfirm || booking.status === 'confirmed'}
                      title={canConfirm ? 'Mark as confirmed' : 'Await customer approval first.'}
                    >
                      Mark confirmed
                    </button>
                    <button
                      className="button-outline h-9 px-3 disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => handleStatusUpdate('in_progress')}
                      disabled={saving || !canInProgress}
                      title={canInProgress ? 'Mark as in progress' : 'Confirm first.'}
                    >
                      Mark in progress
                    </button>
                    <button
                      className="button-outline h-9 px-3 disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => handleStatusUpdate('completed')}
                      disabled={saving || !canComplete}
                      title={canComplete ? 'Mark as completed' : 'Mark in progress first.'}
                    >
                      Mark completed
                    </button>
                    <button
                      className="button-outline h-9 px-3 text-rose-600 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={() => setShowCancel(true)}
                      disabled={saving || booking.status === 'cancelled'}
                      title="Cancel request"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Onsite evaluation</p>
                {!onsiteRequiredEffective ? (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                    Not required for this request.
                  </div>
                ) : booking.status === 'completed' ? (
                  <div className="mt-2 text-sm text-ink space-y-1">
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
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-ink space-y-1">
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
                      className="button-outline h-9 px-3"
                      onClick={() => setEditingOnsiteEval(true)}
                    >
                      {booking.onsite_eval_date && booking.onsite_eval_time_window ? 'Change' : 'Set'}
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <div className="w-full max-w-none">
                      <DatePicker
                        value={onsiteEvalDate}
                        maxDate={
                          booking.date
                            ? new Date(new Date(`${booking.date}T00:00:00`).getTime() - 24 * 60 * 60 * 1000)
                            : undefined
                        }
                        onChange={(value) => {
                          setOnsiteEvalDate(value);
                          if (!value) {
                            setOnsiteEvalTimeWindow('');
                          }
                        }}
                      />
                    </div>
                    <select
                      className="input select-input w-full"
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
                    <button
                      className="button-outline h-9 px-3 disabled:cursor-not-allowed disabled:opacity-50"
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
                      className="button-outline h-9 px-3"
                      onClick={handleOnsiteEvalClear}
                      disabled={!booking.onsite_eval_date && !booking.onsite_eval_time_window}
                    >
                      Clear
                    </button>
                  </div>
                )}
                {booking.status !== 'completed' ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-brand-700"
                        checked={onsiteRequiredEffective}
                        onChange={(event) => handleOnsiteRequiredChange(event.target.checked)}
                      />
                      Onsite evaluation required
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
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Contact</p>
                <p className="mt-2 text-sm text-ink">{booking.full_name}</p>
                <p className="mt-1 text-sm text-slate-600">{booking.email}</p>
                <p className="mt-1 text-sm text-slate-600">{formatPhone(booking.phone)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Appointment</p>
                <p className="mt-2 text-base font-semibold text-ink">
                  {formatLongDateTime(booking.date, booking.time_window)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {booking.is_recurring ? `Recurring: ${booking.recurrence_pattern}` : 'One-time request'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Service</p>
                <p className="mt-2 text-base font-semibold text-ink">{booking.service_type}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Beds: {booking.bedrooms ?? '—'} | Baths: {booking.bathrooms ?? '—'} | Sq ft:{' '}
                  {booking.square_feet ?? '—'}
                </p>
                <p className="mt-1 text-sm text-slate-600">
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
                <p className="mt-1 text-sm text-slate-600">
                  Product sensitivity:{' '}
                  {booking.product_sensitivity
                    ? booking.product_sensitivity_details || 'Yes'
                    : 'No'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Location</p>
                <p className="mt-2 text-sm text-ink">
                  <a
                    className="text-brand-700 hover:text-brand-800 underline-offset-2 hover:underline"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${booking.address}, ${booking.city}, ${booking.state} ${booking.zip}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {booking.address}
                    <br />
                    {booking.city}, {booking.state} {booking.zip}
                  </a>
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs uppercase tracking-wide text-slate-500">Notes</p>
                <p className="mt-2 text-sm text-slate-600">{booking.notes || 'None'}</p>
              </div>
              <div className="grid gap-4 md:col-span-2 md:grid-cols-[1fr_2fr]">
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500">Agreement</p>
                    <p className="mt-2 text-sm text-ink">{booking.agreement_accepted ? 'Accepted' : 'Not accepted'}</p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500">Manage link</p>
                    <p className="mt-2 text-sm text-ink">
                      {booking.status === 'completed'
                        ? booking.manage_token_expires_at
                          ? `Expires ${new Date(booking.manage_token_expires_at).toLocaleString()}`
                          : 'Expires 24 hours after completion'
                        : 'Expires 24 hours after completion'}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">Pricing</p>
                  <div className="mt-3 grid gap-4 md:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-500">Estimate (range)</p>
                      <p className="mt-1 text-sm text-ink">
                        {estimateRange ? `$${estimateRange}` : 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Final</p>
                      <p className="mt-1 text-sm text-ink">
                        {booking.final_price ? `$${booking.final_price}` : 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Approval</p>
                      <p className="mt-1 text-sm text-ink">
                        {booking.final_price_approved
                          ? `Approved${booking.final_price_approved_at ? ` (${new Date(booking.final_price_approved_at).toLocaleDateString()})` : ''}`
                          : 'Pending'}
                      </p>
                    </div>
                  </div>
                  {booking.status === 'completed' || booking.status === 'in_progress' || booking.status === 'confirmed' ? (
                    <p className="mt-4 text-xs text-slate-500">
                      Final price is locked once the request is confirmed.
                    </p>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <input
                        className="input h-10 w-32 py-2"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Set final"
                        value={finalPrice}
                        onChange={(event) => setFinalPrice(event.target.value)}
                      />
                      <button
                        className="button-outline h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={handleFinalPriceSave}
                        disabled={!canSetFinalPrice}
                        title={
                          canSetFinalPrice ? 'Save final price' : 'Schedule the onsite evaluation first.'
                        }
                      >
                        Save final price
                      </button>
                      <button
                        className="button-outline h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={handleFinalPriceReset}
                        disabled={!booking.final_price}
                        title={booking.final_price ? 'Clear final price and approval state' : 'No final price to clear.'}
                      >
                        Clear final price
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs uppercase tracking-wide text-slate-500">Signature</p>
                {booking.signature_image ? (
                  <div className="mt-2 rounded-xl border border-slate-200 bg-white p-4">
                    <img
                      src={booking.signature_image}
                      alt="Customer signature"
                      className="h-28 w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="mt-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                    {booking.signature || 'No signature stored.'}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-6">
              <p className="text-xs text-slate-500">
                Created {new Date(booking.created_at).toLocaleString()}
              </p>
              <div className="flex flex-wrap gap-3">
                <button className="button-outline" onClick={() => setShowManageLink(true)}>
                  View manage link
                </button>
                <button className="button-outline" onClick={() => setShowDelete(true)}>
                  Delete request
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      )}
      </main>

      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <Reveal>
            <div className="card max-w-md p-6">
            <h2 className="text-lg font-semibold text-ink">Delete request?</h2>
            <p className="mt-2 text-sm text-slate-600">
              This action cannot be undone. The request will be permanently removed.
            </p>
            <div className="mt-6 flex gap-3">
              <button className="button-outline" onClick={() => setShowDelete(false)}>
                Cancel
              </button>
              <button className="button" onClick={handleDelete}>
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
            <div className="card max-w-md p-6">
              <h2 className="text-lg font-semibold text-ink">Cancel request?</h2>
              <p className="mt-2 text-sm text-slate-600">
                This will mark the request as cancelled and update the customer view.
              </p>
              <div className="mt-6 flex gap-3">
                <button className="button-outline" onClick={() => setShowCancel(false)}>
                  Keep request
                </button>
                <button
                  className="button"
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
            <div className="card max-w-md p-6">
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
