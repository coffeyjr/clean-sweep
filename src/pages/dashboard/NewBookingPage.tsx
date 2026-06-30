import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { BookingStatus } from '../../types';
import { DatePicker } from '../../components/DatePicker';

const serviceOptions = ['Standard Clean', 'Deep Clean', 'Move In/Out', 'Office Refresh'];
const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];
const statusOptions: BookingStatus[] = ['new', 'confirmed', 'in_progress', 'completed', 'cancelled'];
const recurrenceOptions = [
  { label: 'One-time cleaning', value: '' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Bi-weekly', value: 'biweekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Bi-monthly', value: 'bimonthly' },
  { label: 'Quarterly', value: 'quarterly' },
];

const initialState = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  has_pets: '',
  pet_dogs: '',
  pet_cats: '',
  pet_other: '',
  pet_other_details: '',
  square_feet: '',
  service_type: '',
  bedrooms: '',
  bathrooms: '',
  date: '',
  time_window: '',
  notes: '',
  status: 'new' as BookingStatus,
  recurrence_pattern: '',
  final_price: '',
  agreement_accepted: true,
  signature: '',
};

type FormState = typeof initialState;

// ─── Section card wrapper ─────────────────────────────────────────────────────

const SectionCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-slate-200/70 bg-white shadow-soft">
    <div className="border-b border-slate-100 px-5 py-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{title}</p>
    </div>
    <div className="px-5 py-5">{children}</div>
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

export const NewBookingPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [bookedWindows, setBookedWindows] = useState<string[]>([]);
  const [fullyBookedDates, setFullyBookedDates] = useState<Set<string>>(new Set());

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
      if (error) { console.error('Booked slots lookup error:', error); return; }

      const perDate = new Map<string, Set<string>>();
      for (const row of data ?? []) {
        const date = String(row.date);
        const timeWindow = String(row.time_window);
        const windows = perDate.get(date) ?? new Set<string>();
        windows.add(timeWindow);
        perDate.set(date, windows);
      }

      const nextFullyBooked = new Set<string>();
      for (const [date, windows] of perDate.entries()) {
        if (windows.size >= timeWindows.length) nextFullyBooked.add(date);
      }
      setFullyBookedDates(nextFullyBooked);
    };
    loadFullyBookedDates();
  }, [minDate]);

  useEffect(() => {
    const loadBookedWindows = async () => {
      if (!form.date) { setBookedWindows([]); return; }
      const { data, error } = await supabase
        .from('booked_slots')
        .select('time_window')
        .eq('date', form.date);
      if (error) { console.error('Booked slots lookup error:', error); return; }
      const windows = (data ?? []).map((row) => row.time_window);
      setBookedWindows(windows);
      setFullyBookedDates((prev) => {
        const next = new Set(prev);
        if (!form.date) return next;
        const distinctWindows = new Set(windows);
        if (distinctWindows.size >= timeWindows.length) next.add(form.date);
        else next.delete(form.date);
        return next;
      });
    };
    loadBookedWindows();
  }, [form.date]);

  useEffect(() => {
    if (!form.time_window) return;
    if (!bookedWindows.includes(form.time_window)) return;
    setForm((prev) => ({ ...prev, time_window: '' }));
  }, [bookedWindows, form.time_window]);

  const updateField = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.full_name.trim()) nextErrors.full_name = 'Please enter full name.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.';
    if (!form.address.trim()) nextErrors.address = 'Street address is required.';
    if (!form.city.trim()) nextErrors.city = 'City is required.';
    if (!form.state.trim()) nextErrors.state = 'State is required.';
    if (!form.zip.trim()) nextErrors.zip = 'ZIP is required.';
    if (!form.date) nextErrors.date = 'Choose a date.';
    if (!form.time_window) nextErrors.time_window = 'Choose a time window.';
    if (!form.service_type) nextErrors.service_type = 'Select a service.';
    if (form.has_pets === 'yes') {
      const dogCount = form.pet_dogs.trim() ? Number(form.pet_dogs) : 0;
      const catCount = form.pet_cats.trim() ? Number(form.pet_cats) : 0;
      const otherCount = form.pet_other.trim() ? Number(form.pet_other) : 0;
      const hasAny = dogCount + catCount + otherCount > 0;
      if (Number.isNaN(dogCount) || dogCount < 0) nextErrors.pet_dogs = 'Enter a valid number.';
      if (Number.isNaN(catCount) || catCount < 0) nextErrors.pet_cats = 'Enter a valid number.';
      if (Number.isNaN(otherCount) || otherCount < 0) nextErrors.pet_other = 'Enter a valid number.';
      if (!hasAny) nextErrors.pet_dogs = 'Enter at least one pet.';
      if (otherCount > 0 && !form.pet_other_details.trim()) nextErrors.pet_other_details = 'Describe the other pets.';
    }
    return nextErrors;
  };

  const formattedBedrooms = useMemo(() => { const v = Number(form.bedrooms); return form.bedrooms && !Number.isNaN(v) ? v : null; }, [form.bedrooms]);
  const formattedSquareFeet = useMemo(() => { const v = Number(form.square_feet); return form.square_feet && !Number.isNaN(v) ? v : null; }, [form.square_feet]);
  const formattedBathrooms = useMemo(() => { const v = Number(form.bathrooms); return form.bathrooms && !Number.isNaN(v) ? v : null; }, [form.bathrooms]);
  const formattedPetDogs = useMemo(() => { const v = Number(form.pet_dogs); return form.pet_dogs && !Number.isNaN(v) ? v : null; }, [form.pet_dogs]);
  const formattedPetCats = useMemo(() => { const v = Number(form.pet_cats); return form.pet_cats && !Number.isNaN(v) ? v : null; }, [form.pet_cats]);
  const formattedPetOther = useMemo(() => { const v = Number(form.pet_other); return form.pet_other && !Number.isNaN(v) ? v : null; }, [form.pet_other]);
  const formattedFinalPrice = useMemo(() => { const v = Number(form.final_price); return form.final_price && !Number.isNaN(v) ? v : null; }, [form.final_price]);
  const isRecurring = useMemo(() => form.recurrence_pattern !== '', [form.recurrence_pattern]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    const bookingId = crypto.randomUUID();
    const recurrenceSeriesId = isRecurring ? bookingId : null;
    const { error } = await supabase.from('bookings').insert({
      id: bookingId,
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      city: form.city,
      state: form.state,
      zip: form.zip,
      square_feet: formattedSquareFeet,
      service_type: form.service_type,
      bedrooms: formattedBedrooms,
      bathrooms: formattedBathrooms,
      has_pets: form.has_pets ? form.has_pets === 'yes' : null,
      pet_dogs: form.has_pets === 'yes' ? formattedPetDogs : null,
      pet_cats: form.has_pets === 'yes' ? formattedPetCats : null,
      pet_other: form.has_pets === 'yes' ? formattedPetOther : null,
      pet_other_details: form.has_pets === 'yes' ? form.pet_other_details.trim() || null : null,
      date: form.date,
      time_window: form.time_window,
      notes: form.notes || null,
      status: form.status,
      agreement_accepted: form.agreement_accepted,
      signature: form.signature || null,
      signature_image: null,
      is_recurring: isRecurring,
      recurrence_pattern: isRecurring ? form.recurrence_pattern : null,
      recurrence_series_id: recurrenceSeriesId,
      final_price: formattedFinalPrice,
    });

    if (error) {
      console.error('Supabase insert error:', error);
      const isConflict = error.code === '23505' || /duplicate key value/i.test(error.message || '');
      toast.error(
        isConflict
          ? 'That date/time window is already booked.'
          : error.message || 'Something went wrong. Please try again.'
      );
      setSubmitting(false);
      return;
    }

    toast.success('Request created.');
    navigate('/dashboard');
  };

  const FieldError = ({ name }: { name: string }) =>
    errors[name] ? <p className="mt-1 text-xs text-rose-500">{errors[name]}</p> : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader />

      <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm">
          <Link
            to="/dashboard"
            className="font-semibold text-brand-700 underline-offset-2 hover:text-brand-800 hover:underline"
          >
            Requests
          </Link>
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-400" fill="none" aria-hidden="true">
            <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-semibold text-ink">Create request</span>
        </nav>

        {/* Page header */}
        <div className="mb-6">
          <h1 className="font-display text-2xl font-semibold text-ink">Create request</h1>
          <p className="mt-1 text-sm text-slate-500">Add a booking on behalf of a client.</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>

          {/* Contact */}
          <SectionCard title="Contact">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Full name *</label>
                <input className={`input w-full ${errors.full_name ? 'border-rose-300 bg-rose-50 focus:border-rose-400' : ''}`} value={form.full_name} onChange={(e) => updateField('full_name', e.target.value)} />
                <FieldError name="full_name" />
              </div>
              <div>
                <label className="label">Email *</label>
                <input className={`input w-full ${errors.email ? 'border-rose-300 bg-rose-50 focus:border-rose-400' : ''}`} type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} />
                <FieldError name="email" />
              </div>
              <div>
                <label className="label">Phone *</label>
                <input className={`input w-full ${errors.phone ? 'border-rose-300 bg-rose-50 focus:border-rose-400' : ''}`} value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
                <FieldError name="phone" />
              </div>
            </div>
          </SectionCard>

          {/* Address */}
          <SectionCard title="Address">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Street address *</label>
                <input className={`input w-full ${errors.address ? 'border-rose-300 bg-rose-50' : ''}`} value={form.address} onChange={(e) => updateField('address', e.target.value)} />
                <FieldError name="address" />
              </div>
              <div>
                <label className="label">City *</label>
                <input className={`input w-full ${errors.city ? 'border-rose-300 bg-rose-50' : ''}`} value={form.city} onChange={(e) => updateField('city', e.target.value)} />
                <FieldError name="city" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">State *</label>
                  <input className={`input w-full ${errors.state ? 'border-rose-300 bg-rose-50' : ''}`} value={form.state} onChange={(e) => updateField('state', e.target.value)} />
                  <FieldError name="state" />
                </div>
                <div>
                  <label className="label">ZIP *</label>
                  <input className={`input w-full ${errors.zip ? 'border-rose-300 bg-rose-50' : ''}`} value={form.zip} onChange={(e) => updateField('zip', e.target.value)} />
                  <FieldError name="zip" />
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Service & Schedule */}
          <SectionCard title="Service &amp; Schedule">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Service type *</label>
                <select className={`input select-input w-full ${errors.service_type ? 'border-rose-300 bg-rose-50' : ''}`} value={form.service_type} onChange={(e) => updateField('service_type', e.target.value)}>
                  <option value="" disabled>Select a service</option>
                  {serviceOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                <FieldError name="service_type" />
              </div>
              <div>
                <label className="label">Preferred date *</label>
                <DatePicker
                  value={form.date}
                  minDate={minDate}
                  disableWeekends
                  onChange={(value) => updateField('date', value)}
                  isDateDisabled={(dateValue) => fullyBookedDates.has(dateValue)}
                />
                <FieldError name="date" />
              </div>
              <div>
                <label className="label">Time window *</label>
                <select className={`input select-input w-full ${errors.time_window ? 'border-rose-300 bg-rose-50' : ''}`} value={form.time_window} onChange={(e) => updateField('time_window', e.target.value)}>
                  <option value="" disabled>Select a time window</option>
                  {timeWindows.map((opt) => (
                    <option key={opt} value={opt} disabled={bookedWindows.includes(opt)}>
                      {bookedWindows.includes(opt) ? `${opt} (Booked)` : opt}
                    </option>
                  ))}
                </select>
                <FieldError name="time_window" />
              </div>
              <div>
                <label className="label">Recurring schedule</label>
                <select className="input select-input w-full" value={form.recurrence_pattern} onChange={(e) => updateField('recurrence_pattern', e.target.value)}>
                  {recurrenceOptions.map((opt) => <option key={opt.label} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
            </div>
          </SectionCard>

          {/* Status & Pricing */}
          <SectionCard title="Status &amp; Pricing">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Status</label>
                <select className="input select-input w-full" value={form.status} onChange={(e) => updateField('status', e.target.value)}>
                  {statusOptions.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Service total (optional)</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">$</span>
                  <input className="input w-full pl-7" type="number" min="0" step="1" placeholder="0" value={form.final_price} onChange={(e) => updateField('final_price', e.target.value)} />
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Home details */}
          <SectionCard title="Home details">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Bedrooms</label>
                <input className="input w-full" type="number" min="0" value={form.bedrooms} onChange={(e) => updateField('bedrooms', e.target.value)} />
              </div>
              <div>
                <label className="label">Bathrooms</label>
                <input className="input w-full" type="number" min="0" step="0.5" value={form.bathrooms} onChange={(e) => updateField('bathrooms', e.target.value)} />
              </div>
              <div>
                <label className="label">Square footage</label>
                <input className="input w-full" type="number" min="0" value={form.square_feet} onChange={(e) => updateField('square_feet', e.target.value)} />
              </div>
            </div>
          </SectionCard>

          {/* Pets */}
          <SectionCard title="Pets">
            <div className="space-y-4">
              <div className="max-w-xs">
                <label className="label">Pets in home</label>
                <select
                  className="input select-input w-full"
                  value={form.has_pets}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateField('has_pets', value);
                    if (value !== 'yes') {
                      updateField('pet_dogs', '');
                      updateField('pet_cats', '');
                      updateField('pet_other', '');
                      updateField('pet_other_details', '');
                    }
                  }}
                >
                  <option value="">Unknown</option>
                  <option value="no">No pets</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
              {form.has_pets === 'yes' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-3 max-w-sm">
                    <div>
                      <label className="label">Dogs</label>
                      <input className="input w-full" type="number" min="0" value={form.pet_dogs} onChange={(e) => updateField('pet_dogs', e.target.value)} />
                    </div>
                    <div>
                      <label className="label">Cats</label>
                      <input className="input w-full" type="number" min="0" value={form.pet_cats} onChange={(e) => updateField('pet_cats', e.target.value)} />
                    </div>
                    <div>
                      <label className="label">Other</label>
                      <input className="input w-full" type="number" min="0" value={form.pet_other} onChange={(e) => updateField('pet_other', e.target.value)} />
                    </div>
                  </div>
                  {Number(form.pet_other) > 0 && (
                    <div className="max-w-xs">
                      <label className="label">Other pet details</label>
                      <input className="input w-full" value={form.pet_other_details} onChange={(e) => updateField('pet_other_details', e.target.value)} placeholder="E.g. birds, reptiles…" />
                    </div>
                  )}
                  {(errors.pet_dogs || errors.pet_cats || errors.pet_other || errors.pet_other_details) && (
                    <div className="space-y-1">
                      <FieldError name="pet_dogs" />
                      <FieldError name="pet_cats" />
                      <FieldError name="pet_other" />
                      <FieldError name="pet_other_details" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </SectionCard>

          {/* Notes & Agreement */}
          <SectionCard title="Notes &amp; Agreement">
            <div className="space-y-4">
              <div>
                <label className="label">Notes (optional)</label>
                <textarea
                  className="input w-full resize-none"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Access instructions, special requests, etc."
                />
              </div>
              <div>
                <label className="label">Agreement</label>
                <label className="mt-2 flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-200"
                    checked={form.agreement_accepted}
                    onChange={(e) => updateField('agreement_accepted', e.target.checked)}
                  />
                  Client accepted the service agreement.
                </label>
              </div>
              <div>
                <label className="label">Signature (optional)</label>
                <input
                  className="input w-full"
                  value={form.signature}
                  onChange={(e) => updateField('signature', e.target.value)}
                  placeholder="Type signature if provided"
                />
              </div>
            </div>
          </SectionCard>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2 pb-6">
            <button className="button px-6 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={submitting}>
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Creating…
                </span>
              ) : (
                'Create request'
              )}
            </button>
            <Link to="/dashboard" className="button-outline px-6">Cancel</Link>
          </div>
        </form>
      </main>
    </div>
  );
};
