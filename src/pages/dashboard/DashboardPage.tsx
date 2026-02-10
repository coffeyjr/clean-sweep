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
      toast.error('Unable to load bookings.');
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
            <h1 className="font-display text-3xl text-ink">Bookings</h1>
            <p className="text-sm text-slate-600">{filteredCount} matching bookings</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard/new" className="button">
              New booking
            </Link>
            <button
              className="button-outline"
              onClick={async () => {
                setGenerating(true);
                const { data, error } = await supabase.functions.invoke('generate-recurring-bookings', { body: {} });
                if (error || !data?.ok) {
                  toast.error(data?.error ?? error?.message ?? 'Failed to generate recurring bookings.');
                } else {
                  toast.success(`Generated ${data.created ?? 0} bookings.`);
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
        <section className="mt-6 card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-slate-500">
                  <th className="px-6 py-3 font-medium">Created</th>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Service</th>
                  <th className="px-6 py-3 font-medium">Sq ft</th>
                  <th className="px-6 py-3 font-medium">Beds/Baths</th>
                  <th className="px-6 py-3 font-medium">Pets</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Time window</th>
                  <th className="px-6 py-3 font-medium">Recurring</th>
                  <th className="px-6 py-3 font-medium">Pricing</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={12} className="px-6 py-6 text-center text-slate-500">
                      Loading bookings...
                    </td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-6 py-6 text-center text-slate-500">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="cursor-pointer hover:bg-slate-50"
                        onClick={() => navigate(`/dashboard/bookings/${booking.id}`)}
                      >
                        <td className="px-6 py-4 text-slate-600">
                          {new Date(booking.created_at).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                        <span className="font-semibold text-brand-700">{booking.full_name}</span>
                        <p className="text-xs text-slate-500">{booking.email}</p>
                        <p className="text-xs text-slate-500">{formatPhone(booking.phone)}</p>
                        </td>
                      <td className="px-6 py-4 text-slate-600">{booking.service_type}</td>
                      <td className="px-6 py-4 text-slate-600">{booking.square_feet ?? '—'}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {booking.bedrooms ?? '—'} / {booking.bathrooms ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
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
                      </td>
                      <td className="px-6 py-4 text-slate-600">{formatShortDate(booking.date)}</td>
                      <td className="px-6 py-4 text-slate-600">{booking.time_window}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {booking.is_recurring ? booking.recurrence_pattern : '—'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {booking.final_price ? `$${booking.final_price}` : booking.estimated_price ? `~$${booking.estimated_price}` : '—'}
                      </td>
                      <td className="px-6 py-4">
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
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {booking.notes ? `${booking.notes.slice(0, 60)}${booking.notes.length > 60 ? '…' : ''}` : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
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
