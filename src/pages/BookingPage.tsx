import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { supabase } from '../lib/supabaseClient';
import { Booking } from '../types';
import toast from 'react-hot-toast';
import { Reveal } from '../components/Reveal';
import { SignaturePad } from '../components/SignaturePad';
import { DatePicker } from '../components/DatePicker';
import { formatLongDateTime } from '../lib/dateFormat';
import { formatPhone } from '../lib/formatPhone';

const serviceOptions = ['Standard Clean', 'Deep Clean', 'Move In/Out', 'Office Refresh'];
const timeWindows = ['8:00 AM - 11:00 AM', '11:00 AM - 2:00 PM', '2:00 PM - 5:00 PM'];
const recurrenceOptions = [
  { label: 'One-time cleaning', value: '' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Bi-weekly', value: 'biweekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Bi-monthly', value: 'bimonthly' },
  { label: 'Quarterly', value: 'quarterly' }
];

const initialState = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  square_feet: '',
  service_type: '',
  bedrooms: '',
  bathrooms: '',
  date: '',
  time_window: '',
  recurrence_pattern: '',
  estimated_price: '',
  notes: '',
  agreement_accepted: false,
  signature_image: ''
};

type FormState = typeof initialState;

export const BookingPage = () => {
  const [form, setForm] = useState<FormState>(initialState);
  const [searchParams] = useSearchParams();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Booking | null>(null);
  const [bookedWindows, setBookedWindows] = useState<string[]>([]);
  const minDate = useMemo(() => new Date(Date.now() + 24 * 60 * 60 * 1000), []);

  useEffect(() => {
    if (confirmation) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [confirmation]);

  const updateField = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    const service = searchParams.get('service');
    const beds = searchParams.get('beds');
    const baths = searchParams.get('baths');
    const sqft = searchParams.get('sqft');
    const estimate = searchParams.get('estimate');

    setForm((prev) => ({
      ...prev,
      service_type: service && serviceOptions.includes(service) ? service : prev.service_type,
      bedrooms: beds ?? prev.bedrooms,
      bathrooms: baths ?? prev.bathrooms,
      square_feet: sqft ?? prev.square_feet,
      estimated_price: estimate ?? prev.estimated_price,
      recurrence_pattern: prev.recurrence_pattern
    }));
  }, [searchParams]);

  useEffect(() => {
    const loadBooked = async () => {
      if (!form.date) {
        setBookedWindows([]);
        return;
      }
      const { data, error } = await supabase
        .from('booked_slots')
        .select('time_window')
        .eq('date', form.date);
      if (error) {
        console.error('Booked slots error:', error);
        return;
      }
      setBookedWindows((data ?? []).map((row) => row.time_window));
    };
    loadBooked();
  }, [form.date]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.full_name.trim()) nextErrors.full_name = 'Please enter your full name.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.';
    if (!form.address.trim()) nextErrors.address = 'Street address is required.';
    if (!form.city.trim()) nextErrors.city = 'City is required.';
    if (!form.state.trim()) nextErrors.state = 'State is required.';
    if (!form.zip.trim()) nextErrors.zip = 'ZIP is required.';
    if (!form.date) nextErrors.date = 'Choose a preferred date.';
    if (!form.time_window) nextErrors.time_window = 'Choose a time window.';
    if (!form.service_type) nextErrors.service_type = 'Select a service.';
    if (!form.agreement_accepted) nextErrors.agreement_accepted = 'You must accept the agreement.';
    if (!form.signature_image.trim()) nextErrors.signature_image = 'Please add your signature.';
    return nextErrors;
  };

  const formattedBedrooms = useMemo(() => {
    if (!form.bedrooms) return null;
    const value = Number(form.bedrooms);
    return Number.isNaN(value) ? null : value;
  }, [form.bedrooms]);

  const formattedSquareFeet = useMemo(() => {
    if (!form.square_feet) return null;
    const value = Number(form.square_feet);
    return Number.isNaN(value) ? null : value;
  }, [form.square_feet]);

  const formattedBathrooms = useMemo(() => {
    if (!form.bathrooms) return null;
    const value = Number(form.bathrooms);
    return Number.isNaN(value) ? null : value;
  }, [form.bathrooms]);

  const formattedEstimatedPrice = useMemo(() => {
    if (!form.estimated_price) return null;
    const value = Number(form.estimated_price);
    return Number.isNaN(value) ? null : value;
  }, [form.estimated_price]);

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
    const estimatedPriceValue = formattedEstimatedPrice;
    const { error } = await supabase
      .from('bookings')
      .insert({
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
        date: form.date,
        time_window: form.time_window,
        notes: form.notes || null,
        status: 'new',
        agreement_accepted: form.agreement_accepted,
        signature: null,
        signature_image: form.signature_image || null,
        is_recurring: isRecurring,
        recurrence_pattern: isRecurring ? form.recurrence_pattern : null,
        recurrence_series_id: recurrenceSeriesId,
        estimated_price: estimatedPriceValue,
        final_price: null
      });

    if (error) {
      console.error('Supabase insert error:', error);
      const isConflict = error.code === '23505' || /duplicate key value/i.test(error.message || '');
      toast.error(
        isConflict
          ? 'That date/time window is already booked. Please choose a different time.'
          : error.message || 'Something went wrong. Please try again.'
      );
      setSubmitting(false);
      return;
    }

    toast.success('Booking received!');
    setConfirmation({
      id: bookingId,
      created_at: new Date().toISOString(),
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
      date: form.date,
      time_window: form.time_window,
      notes: form.notes || null,
      status: 'new',
      agreement_accepted: form.agreement_accepted,
      signature: null,
      signature_image: form.signature_image || null,
      is_recurring: isRecurring,
      recurrence_pattern: isRecurring ? form.recurrence_pattern : null,
      recurrence_series_id: recurrenceSeriesId,
      estimated_price: estimatedPriceValue,
      final_price: null
    });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    setForm(initialState);
    setErrors({});
    setSubmitting(false);
  };

  if (confirmation) {
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(confirmation.id);
        toast.success('Booking ID copied.');
      } catch (error) {
        console.error('Clipboard error:', error);
        toast.error('Unable to copy. Please select and copy manually.');
      }
    };

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <PublicHeader />
        <main className="mx-auto max-w-4xl flex-1 px-6 py-16">
          <Reveal>
            <div className="card p-8">
            <h1 className="font-display text-3xl text-ink">Booking confirmed</h1>
            <p className="mt-2 text-slate-600">
              Thanks, {confirmation.full_name}! We&apos;ll confirm your appointment within one business day.
            </p>
            <div className="mt-6 flex flex-col gap-3 rounded-xl bg-brand-50 p-4 text-sm text-brand-700 md:flex-row md:items-center md:justify-between">
              <p>
                Booking ID: <span className="font-semibold">{confirmation.id}</span>
              </p>
              <button className="button-outline" onClick={handleCopy}>
                Copy booking ID
              </button>
            </div>
            <div className="mt-6 grid gap-4 text-sm text-slate-700 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Appointment</p>
                <p className="mt-2 text-base font-semibold text-ink">
                  {formatLongDateTime(confirmation.date, confirmation.time_window)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {confirmation.is_recurring ? `Recurring: ${confirmation.recurrence_pattern}` : 'One-time cleaning'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Service</p>
                <p className="mt-2 text-base font-semibold text-ink">{confirmation.service_type}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Beds: {confirmation.bedrooms ?? '—'} | Baths: {confirmation.bathrooms ?? '—'} | Sq ft:{' '}
                  {confirmation.square_feet ?? '—'}
                </p>
                {confirmation.estimated_price ? (
                  <p className="mt-2 text-sm text-brand-700">
                    Estimated price: ${confirmation.estimated_price}
                  </p>
                ) : null}
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Location</p>
                <p className="mt-2 text-sm text-ink">
                  {confirmation.address}
                  <br />
                  {confirmation.city}, {confirmation.state} {confirmation.zip}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Contact</p>
                <p className="mt-2 text-sm text-ink">{confirmation.email}</p>
                <p className="mt-1 text-sm text-slate-600">{formatPhone(confirmation.phone)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs uppercase tracking-wide text-slate-500">Notes</p>
                <p className="mt-2 text-sm text-slate-600">{confirmation.notes || 'None'}</p>
              </div>
            </div>
            <div className="mt-8">
              <button className="button" onClick={() => setConfirmation(null)}>
                Book another cleaning
              </button>
            </div>
            </div>
          </Reveal>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="mx-auto max-w-5xl flex-1 px-6 py-12">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div>
            <h1 className="font-display text-3xl text-ink">Book your cleaning</h1>
            <p className="mt-3 text-slate-600">
              Complete the form and we will confirm availability within one business day.
            </p>
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label">Full name *</label>
                  <input
                    className="input"
                    value={form.full_name}
                    onChange={(event) => updateField('full_name', event.target.value)}
                    placeholder="Jamie Rivera"
                  />
                  {errors.full_name && <p className="mt-1 text-xs text-rose-500">{errors.full_name}</p>}
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    placeholder="jamie@email.com"
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label">Phone *</label>
                  <input
                    className="input"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    placeholder="(555) 555-0123"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
                </div>
                <div>
                  <label className="label">Street address *</label>
                  <input
                    className="input"
                    value={form.address}
                    onChange={(event) => updateField('address', event.target.value)}
                    placeholder="123 Main St"
                  />
                  {errors.address && <p className="mt-1 text-xs text-rose-500">{errors.address}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="label">City *</label>
                  <input
                    className="input"
                    value={form.city}
                    onChange={(event) => updateField('city', event.target.value)}
                    placeholder="Knoxville"
                  />
                  {errors.city && <p className="mt-1 text-xs text-rose-500">{errors.city}</p>}
                </div>
                <div>
                  <label className="label">State *</label>
                  <input
                    className="input"
                    value={form.state}
                    onChange={(event) => updateField('state', event.target.value)}
                    placeholder="TN"
                  />
                  {errors.state && <p className="mt-1 text-xs text-rose-500">{errors.state}</p>}
                </div>
                <div>
                  <label className="label">ZIP *</label>
                  <input
                    className="input"
                    value={form.zip}
                    onChange={(event) => updateField('zip', event.target.value)}
                    placeholder="37919"
                  />
                  {errors.zip && <p className="mt-1 text-xs text-rose-500">{errors.zip}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label">Service type *</label>
                  <select
                    className="input select-input"
                    value={form.service_type}
                    onChange={(event) => updateField('service_type', event.target.value)}
                  >
                    <option value="" disabled>
                      Select a service
                    </option>
                    {serviceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {errors.service_type && <p className="mt-1 text-xs text-rose-500">{errors.service_type}</p>}
                </div>
                <div>
                  <label className="label">Preferred date *</label>
                  <DatePicker
                    value={form.date}
                    minDate={minDate}
                    onChange={(value) => updateField('date', value)}
                  />
                  <p className="mt-2 text-xs text-slate-500">Select a date at least 24 hours out.</p>
                  {errors.date && <p className="mt-1 text-xs text-rose-500">{errors.date}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label">Time window *</label>
                  <select
                    className="input select-input"
                    value={form.time_window}
                    onChange={(event) => updateField('time_window', event.target.value)}
                  >
                    <option value="" disabled>
                      Select a time window
                    </option>
                    {timeWindows.map((option) => {
                      const isBooked = bookedWindows.includes(option);
                      return (
                        <option key={option} value={option} disabled={isBooked}>
                          {option} {isBooked ? '(Booked)' : ''}
                        </option>
                      );
                    })}
                  </select>
                  {errors.time_window && <p className="mt-1 text-xs text-rose-500">{errors.time_window}</p>}
                </div>
                <div>
                  <label className="label">Recurring schedule</label>
                  <select
                    className="input select-input"
                    value={form.recurrence_pattern}
                    onChange={(event) => updateField('recurrence_pattern', event.target.value)}
                  >
                    {recurrenceOptions.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="label">Bedrooms</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={form.bedrooms}
                    onChange={(event) => updateField('bedrooms', event.target.value)}
                    placeholder="2"
                  />
                </div>
                <div>
                  <label className="label">Square footage</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={form.square_feet}
                    onChange={(event) => updateField('square_feet', event.target.value)}
                    placeholder="1800"
                  />
                </div>
                <div>
                  <label className="label">Bathrooms</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.bathrooms}
                    onChange={(event) => updateField('bathrooms', event.target.value)}
                    placeholder="1.5"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="label">Notes</label>
                  <textarea
                    className="input min-h-[120px] resize-y"
                    value={form.notes}
                    onChange={(event) => updateField('notes', event.target.value)}
                    placeholder="Pets on site, gate code, etc."
                    rows={4}
                  />
                </div>
              </div>
              <div>
                <label className="label">Agreement *</label>
                <div className="mt-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                  By booking, you agree to allow Clean Sweep to access the property during the scheduled window and
                  understand that cancellations require 24-hour notice.
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.agreement_accepted}
                    onChange={(event) => updateField('agreement_accepted', event.target.checked)}
                  />
                  I accept the service agreement.
                </label>
                {errors.agreement_accepted && (
                  <p className="mt-1 text-xs text-rose-500">{errors.agreement_accepted}</p>
                )}
              </div>
              <div>
                <label className="label">Signature *</label>
                <SignaturePad onChange={(value) => updateField('signature_image', value ?? '')} />
                {errors.signature_image && (
                  <p className="mt-1 text-xs text-rose-500">{errors.signature_image}</p>
                )}
              </div>
              <button className="button w-full" type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit booking request'}
              </button>
            </form>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <aside className="card h-fit p-6">
            <h2 className="text-lg font-semibold text-ink">What happens next?</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>We review your request within one business day.</li>
              <li>You receive a confirmation email and SMS with final timing.</li>
              <li>Our team arrives fully equipped and insured.</li>
            </ul>
            <div className="mt-6 rounded-xl bg-brand-50 p-4 text-sm text-brand-700">
              Need something custom? Call (423) 470-1429.
            </div>
            </aside>
          </Reveal>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};
