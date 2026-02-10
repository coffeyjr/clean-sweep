import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
import { formatShortDate } from '../../lib/dateFormat';
import { formatPhone } from '../../lib/formatPhone';

const statusOptions: Array<BookingStatus | 'all'> = ['all', 'new', 'confirmed', 'completed', 'cancelled'];
const serviceOptions = ['all', 'Standard Clean', 'Deep Clean', 'Move In/Out', 'Office Refresh'];

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'all' | BookingStatus>('all');
  const [serviceType, setServiceType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [showUpcomingOnly, setShowUpcomingOnly] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const filteredCount = useMemo(() => totalCount, [totalCount]);
  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / pageSize)), [totalCount, pageSize]);

  const loadBookings = async () => {
    setLoading(true);
    let query = supabase
      .from('bookings')
      .select('*', { count: 'exact' })
      .order('date', { ascending: true });

    if (status !== 'all') {
      query = query.eq('status', status);
    }
    if (serviceType !== 'all') {
      query = query.eq('service_type', serviceType);
    }
    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }
    if (search.trim()) {
      const term = search.trim();
      query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
    }
    if (showUpcomingOnly) {
      const today = new Date().toISOString().split('T')[0];
      query = query.gte('date', today);
      query = query.not('status', 'in', '(cancelled,completed)');
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, error, count } = await query.range(from, to);

    if (error) {
      console.error(error);
      toast.error('Unable to load requests.');
      setLoading(false);
      return;
    }

    setBookings((data as Booking[]) || []);
    setTotalCount(count ?? 0);
    setLoading(false);
  };

  useEffect(() => {
    loadBookings();
  }, [status, serviceType, startDate, endDate, search, showUpcomingOnly, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [status, serviceType, startDate, endDate, search, showUpcomingOnly, pageSize]);

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader />
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl text-ink">Requests</h1>
            <p className="text-sm text-slate-600">{filteredCount} matching requests</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard/new" className="button">
              New request
            </Link>
            <button
              className="button-outline"
              onClick={async () => {
                setGenerating(true);
                const { data, error } = await supabase.functions.invoke('generate-recurring-bookings', { body: {} });
                if (error || !data?.ok) {
                  toast.error(data?.error ?? error?.message ?? 'Failed to generate recurring requests.');
                } else {
                  toast.success(`Generated ${data.created ?? 0} requests.`);
                  loadBookings();
                }
                setGenerating(false);
              }}
              disabled={generating}
            >
              {generating ? 'Generating…' : 'Generate recurring now'}
            </button>
            <button className="button-outline" onClick={loadBookings}>
              Refresh
            </button>
          </div>
        </div>

        <Reveal>
          <section className="mt-6 card p-6">
          <div className="grid gap-4 md:grid-cols-6">
            <div>
              <label className="label">Status</label>
              <select className="input select-input" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Service</label>
                <select className="input select-input" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                  {serviceOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Start date</label>
                <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label className="label">End date</label>
                <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div>
              <label className="label">Search</label>
              <input
                className="input"
                placeholder="Name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  showUpcomingOnly
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-brand-50'
                }`}
                onClick={() => setShowUpcomingOnly((prev) => !prev)}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${showUpcomingOnly ? 'bg-white' : 'bg-brand-700'}`} />
                Upcoming only
              </button>
            </div>
          </div>
        </section>
        </Reveal>

        <Reveal delay={120}>
        <section className="mt-6 space-y-3">
          {loading ? (
            <div className="card p-6 text-center text-slate-500">Loading requests...</div>
          ) : bookings.length === 0 ? (
            <div className="card p-6 text-center text-slate-500">No requests found.</div>
          ) : (
            bookings.map((booking) => {
              const estimateRange = booking.estimated_price
                ? `${Math.round(booking.estimated_price * 0.9)}–${Math.round(booking.estimated_price * 1.1)}`
                : null;
              const petSummary =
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
              return (
                <button
                  key={booking.id}
                  type="button"
                  onClick={() => navigate(`/dashboard/bookings/${booking.id}`)}
                  className="card w-full p-5 text-left transition hover:border-brand-100 hover:shadow-soft"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">{new Date(booking.created_at).toLocaleString()}</p>
                      <p className="mt-1 text-base font-semibold text-ink">{booking.full_name}</p>
                      <p className="text-xs text-slate-500">{booking.email}</p>
                      <p className="text-xs text-slate-500">{formatPhone(booking.phone)}</p>
                    </div>
                    <span
                      className={`badge ${
                        booking.status === 'new'
                          ? 'bg-blue-100 text-blue-700'
                          : booking.status === 'confirmed'
                          ? 'bg-amber-100 text-amber-700'
                          : booking.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">Service</p>
                      <p className="mt-1 text-sm text-ink">{booking.service_type}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">Appointment</p>
                      <p className="mt-1 text-sm text-ink">
                        {formatShortDate(booking.date)} • {booking.time_window}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">Pricing</p>
                      <p className="mt-1 text-sm text-ink">
                        {booking.final_price
                          ? `$${booking.final_price}`
                          : booking.estimated_price
                          ? `$${estimateRange}`
                          : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-500">Pets</p>
                      <p className="mt-1 text-sm text-ink">{petSummary}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Sq ft: {booking.square_feet ?? '—'}</span>
                    <span>Beds/Baths: {booking.bedrooms ?? '—'} / {booking.bathrooms ?? '—'}</span>
                    <span>{booking.is_recurring ? `Recurring: ${booking.recurrence_pattern}` : 'One-time'}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    {booking.notes ? `${booking.notes.slice(0, 120)}${booking.notes.length > 120 ? '…' : ''}` : '—'}
                  </p>
                </button>
              );
            })
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-600">
            <span>
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
            </span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-600 whitespace-nowrap">
                Per page
                <select
                  className="input select-input h-11 w-20 py-2 leading-5 text-center"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                >
                  {[10, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button-outline px-3"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Prev
              </button>
              <span className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </span>
              <button
                className="button-outline px-3"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </section>
        </Reveal>
      </main>
    </div>
  );
};
