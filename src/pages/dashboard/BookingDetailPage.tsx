import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
import { formatLongDateTime } from '../../lib/dateFormat';

const statusOptions: BookingStatus[] = ['new', 'confirmed', 'completed', 'cancelled'];

export const BookingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showManageLink, setShowManageLink] = useState(false);

  const loadBooking = async () => {
    if (!id) return;
    setLoading(true);
    const { data, error } = await supabase.from('bookings').select('*').eq('id', id).single();
    if (error) {
      console.error(error);
      toast.error('Unable to load booking.');
      setLoading(false);
      return;
    }
    setBooking(data as Booking);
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
      toast.error('Unable to delete booking.');
      return;
    }
    toast.success('Booking deleted.');
    navigate('/dashboard');
  };

  const manageLink = booking?.manage_token
    ? `${window.location.origin}/manage?token=${booking.manage_token}`
    : '';

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-6">
          <Link to="/dashboard" className="text-sm text-brand-700">
            ← Back to bookings
          </Link>
        </div>

        {loading || !booking ? (
          <div className="card p-8 text-center text-slate-500">Loading booking...</div>
        ) : (
          <Reveal>
            <div className="card p-8 space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="font-display text-3xl text-ink">{booking.full_name}</h1>
                  <p className="text-sm text-slate-600">
                    Booking ID: <span className="font-semibold text-ink">{booking.id}</span>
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

              <div className="grid gap-6 md:grid-cols-2 text-sm text-slate-700">
              <div>
                <p className="font-semibold text-ink">Contact</p>
                <p className="text-brand-700">{booking.email}</p>
                <p className="text-brand-700">{booking.phone}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Address</p>
                <p>{booking.address}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Service type</p>
                <p>{booking.service_type}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Square footage</p>
                <p>{booking.square_feet ?? 'Not provided'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Preferred date & time</p>
                <p>{formatLongDateTime(booking.date, booking.time_window)}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Bedrooms</p>
                <p>{booking.bedrooms ?? 'Not provided'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Bathrooms</p>
                <p>{booking.bathrooms ?? 'Not provided'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Square footage</p>
                <p>{booking.square_feet ?? 'Not provided'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Notes</p>
                <p>{booking.notes || 'None'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Recurring schedule</p>
                <p>{booking.is_recurring ? booking.recurrence_pattern : 'One-time'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Agreement accepted</p>
                <p>{booking.agreement_accepted ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Manage link status</p>
                <p>{booking.manage_token_expires_at ? `Expires ${new Date(booking.manage_token_expires_at).toLocaleString()}` : 'Not set'}</p>
              </div>
            </div>

            <div>
              <p className="font-semibold text-ink">Signature</p>
              {booking.signature_image ? (
                <div className="mt-2 rounded-xl border border-slate-200 bg-white p-4">
                  <img
                    src={booking.signature_image}
                    alt="Customer signature"
                    className="h-28 w-full object-contain"
                  />
                </div>
              ) : (
                <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  {booking.signature || 'No signature stored.'}
                </div>
              )}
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
                  Delete booking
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
            <h2 className="text-lg font-semibold text-ink">Delete booking?</h2>
            <p className="mt-2 text-sm text-slate-600">
              This action cannot be undone. The booking will be permanently removed.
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
              <h2 className="text-lg font-semibold text-ink">Manage booking link</h2>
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
