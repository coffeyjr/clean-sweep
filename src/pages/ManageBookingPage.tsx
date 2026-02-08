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

const timeWindows = ['8:00 AM - 11:00 AM', '11:00 AM - 2:00 PM', '2:00 PM - 5:00 PM'];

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
};

export const ManageBookingPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<BookingSnapshot | null>(null);
  const [date, setDate] = useState('');
  const [timeWindow, setTimeWindow] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [bookedWindows, setBookedWindows] = useState<string[]>([]);
  const minDate = useMemo(() => new Date(Date.now() + 24 * 60 * 60 * 1000), []);

  useEffect(() => {
    const load = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.functions.invoke('manage-booking', {
        body: { action: 'get', token }
      });
      if (error || !data?.ok) {
        toast.error(data?.error ?? error?.message ?? 'Invalid or expired link.');
        setLoading(false);
        return;
      }
      setBooking(data.booking as BookingSnapshot);
      setDate(data.booking.date);
      setTimeWindow(data.booking.time_window);
      setLoading(false);
    };
    load();
  }, [token]);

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
              <p className="mt-4 text-rose-500">This link is invalid or has expired.</p>
            ) : (
              <div className="mt-6 space-y-6">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                  <p>
                    <strong>Current appointment:</strong> {formatLongDateTime(booking.date, booking.time_window)}
                  </p>
                  <p className="mt-1">
                    Contact: {booking.email} | {formatPhone(booking.phone)}
                  </p>
                  <p className="mt-1">
                    <strong>Status:</strong> {booking.status}
                  </p>
                </div>

                {booking.status === 'cancelled' ? (
                  <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
                    This booking has already been cancelled. If you need a new appointment, please submit a new request.
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="label">New date</label>
                        <DatePicker value={date} minDate={minDate} onChange={setDate} />
                      </div>
                      <div>
                        <label className="label">New time window</label>
                        <select
                          className="input select-input"
                          value={timeWindow}
                          onChange={(e) => setTimeWindow(e.target.value)}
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
                        onChange={(e) => setAdditionalNotes(e.target.value)}
                        placeholder="Add any updates or requests"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button className="button" onClick={handleReschedule}>
                        Save changes
                      </button>
                      <button className="button-outline" onClick={handleCancel}>
                        Cancel booking
                      </button>
                    </div>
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
