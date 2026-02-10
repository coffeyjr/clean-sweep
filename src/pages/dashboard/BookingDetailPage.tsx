import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
import { formatLongDateTime } from '../../lib/dateFormat';
import { formatPhone } from '../../lib/formatPhone';

const statusOptions: BookingStatus[] = ['new', 'confirmed', 'completed', 'cancelled'];

export const BookingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showManageLink, setShowManageLink] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');
  const [sendingApproval, setSendingApproval] = useState(false);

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
    setLoading(false);
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleStatusUpdate = async (status: BookingStatus) => {
    if (!booking) return;
    setSaving(true);
    const { error } = await supabase.from('bookings').update({ status }).eq('id', booking.id);
    if (error) {
      console.error(error);
      toast.error('Unable to update status.');
      setSaving(false);
      return;
    }
    toast.success('Status updated.');
    setBooking({ ...booking, status });
    setSaving(false);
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

  const handleSendApproval = async () => {
    if (!booking) return;
    if (!booking.final_price) {
      toast.error('Set a final price first.');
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
    Boolean(booking?.final_price) &&
    !booking?.final_price_approved &&
    booking?.status !== 'cancelled' &&
    booking?.status !== 'completed';
  const approvalStepLabel = approvalPending
    ? 'Awaiting approval'
    : booking?.status === 'confirmed'
    ? 'Confirmed'
    : 'Awaiting approval';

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
                <div>
                  <label className="label">Status</label>
                  <select
                    className="input select-input"
                    value={booking.status}
                    onChange={(event) => handleStatusUpdate(event.target.value as BookingStatus)}
                    disabled={saving}
                  >
                    {statusOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

            <div className="grid gap-4 text-sm text-slate-700 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Contact</p>
                <p className="mt-2 text-sm text-ink">{booking.full_name}</p>
                <p className="mt-1 text-sm text-slate-600">{booking.email}</p>
                <p className="mt-1 text-sm text-slate-600">{formatPhone(booking.phone)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-4 text-sm text-slate-600 md:col-span-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Status</span>
                  <span
                    className={`badge ${
                      booking.status === 'new'
                        ? 'bg-blue-100 text-blue-700'
                        : approvalPending
                        ? 'bg-amber-100 text-amber-700'
                        : booking.status === 'confirmed'
                        ? 'bg-amber-100 text-amber-700'
                        : booking.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {approvalPending ? 'awaiting approval' : booking.status}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-3">
                  <div
                    className={`rounded-full px-3 py-1 text-center ${
                      booking.status === 'new' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Request received
                  </div>
                  <div
                    className={`rounded-full px-3 py-1 text-center ${
                      approvalPending || booking.status === 'confirmed'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {approvalStepLabel}
                  </div>
                  <div
                    className={`rounded-full px-3 py-1 text-center ${
                      booking.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Completed
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  {approvalPending
                    ? 'Final price is ready for approval.'
                    : booking.status === 'confirmed'
                      ? 'Request is confirmed.'
                    : booking.status === 'completed'
                    ? 'Cleaning completed.'
                    : 'Request received.'}
                </p>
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
                        ? 'Expired (completed)'
                        : 'Expires after completion'}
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
                    <button className="button-outline h-10 px-4" onClick={handleFinalPriceSave}>
                      Save final price
                    </button>
                    <button
                      className="button h-10 px-4"
                      onClick={handleSendApproval}
                      disabled={sendingApproval || !booking.final_price || booking.final_price_approved}
                    >
                      {sendingApproval ? 'Sending...' : 'Send approval email'}
                    </button>
                  </div>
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
