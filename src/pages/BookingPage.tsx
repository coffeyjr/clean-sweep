import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { supabase } from '../lib/supabaseClient';
import { Booking } from '../types';
import toast from 'react-hot-toast';
import { Reveal } from '../components/Reveal';
import { DatePicker } from '../components/DatePicker';
import { formatLongDateTime } from '../lib/dateFormat';
import { formatPhone } from '../lib/formatPhone';

const serviceOptions = ['Standard Clean', 'Deep Clean', 'Move In/Out', 'Office Refresh'];
const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];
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
  has_pets: '',
  pet_dogs: '',
  pet_cats: '',
  pet_other: '',
  pet_other_details: '',
  product_sensitivity: '',
  product_sensitivity_details: '',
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
  const [showMobileEstimate, setShowMobileEstimate] = useState(false);
  const minDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  }, []);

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
    const pets = searchParams.get('pets');
    const dogs = searchParams.get('dogs');
    const cats = searchParams.get('cats');
    const other = searchParams.get('other');
    const otherDetails = searchParams.get('other_details');

    setForm((prev) => ({
      ...prev,
      service_type: service && serviceOptions.includes(service) ? service : prev.service_type,
      bedrooms: beds ?? prev.bedrooms,
      bathrooms: baths ?? prev.bathrooms,
      square_feet: sqft ?? prev.square_feet,
      estimated_price: estimate ?? prev.estimated_price,
      has_pets: pets === 'yes' || pets === 'no' ? pets : prev.has_pets,
      pet_dogs: dogs ?? prev.pet_dogs,
      pet_cats: cats ?? prev.pet_cats,
      pet_other: other ?? prev.pet_other,
      pet_other_details: otherDetails ?? prev.pet_other_details,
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
    if (!form.has_pets) nextErrors.has_pets = 'Please select an option.';
    if (!form.product_sensitivity) nextErrors.product_sensitivity = 'Please select an option.';
    if (!form.date) nextErrors.date = 'Choose a preferred date.';
    if (!form.time_window) nextErrors.time_window = 'Choose a time window.';
    if (!form.service_type) nextErrors.service_type = 'Select a service.';
    if (form.has_pets === 'yes') {
      const dogCount = form.pet_dogs.trim() ? Number(form.pet_dogs) : 0;
      const catCount = form.pet_cats.trim() ? Number(form.pet_cats) : 0;
      const otherCount = form.pet_other.trim() ? Number(form.pet_other) : 0;
      const hasAny = dogCount + catCount + otherCount > 0;
      if (Number.isNaN(dogCount) || dogCount < 0) {
        nextErrors.pet_dogs = 'Enter a valid number.';
      }
      if (Number.isNaN(catCount) || catCount < 0) {
        nextErrors.pet_cats = 'Enter a valid number.';
      }
      if (Number.isNaN(otherCount) || otherCount < 0) {
        nextErrors.pet_other = 'Enter a valid number.';
      }
      if (!hasAny) {
        nextErrors.pet_dogs = 'Please add at least one pet.';
      }
      if (otherCount > 0 && !form.pet_other_details.trim()) {
        nextErrors.pet_other_details = 'Please describe the other pets.';
      }
    }
    if (form.product_sensitivity === 'yes' && !form.product_sensitivity_details.trim()) {
      nextErrors.product_sensitivity_details = 'Please share any product sensitivities.';
    }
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

  const estimate = useMemo(() => {
    const perBed = 25;
    const perBath = 50;
    const sqftRateByService: Record<string, number> = {
      'Standard Clean': 0.15,
      'Deep Clean': 0.2,
      'Move In/Out': 0.22,
      'Office Refresh': 0.15
    };
    const baseFeeByService: Record<string, number> = {
      'Standard Clean': 120,
      'Deep Clean': 180,
      'Move In/Out': 200,
      'Office Refresh': 120
    };
    const perSqft = sqftRateByService[form.service_type] ?? 0.15;
    const baseFee = baseFeeByService[form.service_type] ?? 0;
    const petBaseFee = 50;
    const petIncludedCount = 2;
    const petExtraFee = 10;

    const beds = form.bedrooms.trim() ? Number(form.bedrooms) : 0;
    const baths = form.bathrooms.trim() ? Number(form.bathrooms) : 0;
    const sqft = form.square_feet.trim() ? Number(form.square_feet) : 0;

    const safeBeds = Number.isNaN(beds) ? 0 : Math.max(0, beds);
    const safeBaths = Number.isNaN(baths) ? 0 : Math.max(0, baths);
    const safeSqft = Number.isNaN(sqft) ? 0 : Math.max(0, sqft);
    const dogs = form.has_pets === 'yes' && form.pet_dogs.trim() ? Number(form.pet_dogs) : 0;
    const cats = form.has_pets === 'yes' && form.pet_cats.trim() ? Number(form.pet_cats) : 0;
    const other = form.has_pets === 'yes' && form.pet_other.trim() ? Number(form.pet_other) : 0;
    const petCount = [dogs, cats, other].reduce(
      (sum, value) => sum + (Number.isNaN(value) ? 0 : Math.max(0, value)),
      0
    );
    const petFee =
      form.has_pets === 'yes'
        ? petBaseFee + Math.max(0, petCount - petIncludedCount) * petExtraFee
        : 0;

    const base =
      baseFee +
      safeBeds * perBed +
      safeBaths * perBath +
      safeSqft * perSqft +
      petFee;
    const estimateValue = Math.max(0, Math.round(base));
    const low = Math.round(estimateValue * 0.9);
    const high = Math.round(estimateValue * 1.1);
    return { estimate: estimateValue, low, high };
  }, [
    form.bedrooms,
    form.bathrooms,
    form.square_feet,
    form.service_type,
    form.has_pets,
    form.pet_dogs,
    form.pet_cats,
    form.pet_other
  ]);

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
    const estimatedPriceValue = estimate.estimate || formattedEstimatedPrice;
    const petDogsValue = form.pet_dogs.trim() ? Number(form.pet_dogs) : null;
    const petCatsValue = form.pet_cats.trim() ? Number(form.pet_cats) : null;
    const petOtherValue = form.pet_other.trim() ? Number(form.pet_other) : null;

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
        has_pets: form.has_pets === 'yes',
        pet_dogs: petDogsValue,
        pet_cats: petCatsValue,
        pet_other: petOtherValue,
        pet_other_details: form.pet_other_details.trim() || null,
        product_sensitivity: form.product_sensitivity === 'yes',
        product_sensitivity_details: form.product_sensitivity_details.trim() || null,
        date: form.date,
        time_window: form.time_window,
        notes: form.notes || null,
        status: 'new',
        agreement_accepted: false,
        signature: null,
        signature_image: null,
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
      has_pets: form.has_pets === 'yes',
      pet_dogs: petDogsValue,
      pet_cats: petCatsValue,
      pet_other: petOtherValue,
      pet_other_details: form.pet_other_details.trim() || null,
      product_sensitivity: form.product_sensitivity === 'yes',
      product_sensitivity_details: form.product_sensitivity_details.trim() || null,
      date: form.date,
      time_window: form.time_window,
      notes: form.notes || null,
      status: 'new',
      agreement_accepted: false,
      signature: null,
      signature_image: null,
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
    const estimateRange = confirmation.estimated_price
      ? `${Math.round(confirmation.estimated_price * 0.9)}–${Math.round(confirmation.estimated_price * 1.1)}`
      : null;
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
            <h1 className="font-display text-3xl text-ink">Request received</h1>
            <p className="mt-2 text-slate-600">
              Thanks, {confirmation.full_name}! We&apos;ll schedule an onsite evaluation and confirm your appointment
              within one business day.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Your estimate is preliminary. Final pricing is confirmed after the onsite evaluation.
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
                <p className="mt-1 text-sm text-slate-600">
                  Pets:{' '}
                  {confirmation.has_pets
                    ? [
                        confirmation.pet_dogs ? `Dogs: ${confirmation.pet_dogs}` : null,
                        confirmation.pet_cats ? `Cats: ${confirmation.pet_cats}` : null,
                        confirmation.pet_other
                          ? `Other: ${confirmation.pet_other}${confirmation.pet_other_details ? ` (${confirmation.pet_other_details})` : ''}`
                          : null
                      ]
                        .filter(Boolean)
                        .join(', ')
                    : 'No'}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Product sensitivity:{' '}
                  {confirmation.product_sensitivity
                    ? confirmation.product_sensitivity_details || 'Yes'
                    : 'No'}
                </p>
                {estimateRange ? (
                  <p className="mt-2 text-sm text-brand-700">
                    Estimated price: ${estimateRange}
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
              <div className="flex flex-wrap gap-3">
                <Link to="/" className="button">
                  Done
                </Link>
              <button className="button-outline" onClick={() => setConfirmation(null)}>
                  Request another cleaning
              </button>
              </div>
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
            <h1 className="font-display text-3xl text-ink">Request your cleaning</h1>
            <p className="mt-3 text-slate-600">
              Complete the form and we will confirm availability within one business day.
            </p>
            <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700 lg:hidden">
              <p className="text-xs uppercase tracking-[0.25em] text-brand-600">Estimated price</p>
              {estimate.estimate > 0 ? (
                <>
                  <p className="mt-2 text-2xl font-semibold text-ink">
                    ${estimate.low} – ${estimate.high}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Estimate updates with beds, baths, square footage, and pets.
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  Add home details to see an estimated range.
                </p>
              )}
              <p className="mt-2 text-xs text-slate-600">
                Final pricing confirmed after onsite evaluation.
              </p>
            </div>
            <form id="booking-form" className="mt-8 space-y-6" onSubmit={handleSubmit}>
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
                    disableWeekends
                    onChange={(value) => updateField('date', value)}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Weekdays only. Select a date at least 3 days (72 hours) out.
                  </p>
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
                <div>
                  <label className="label">Do you have pets? *</label>
                  <select
                    className="input select-input"
                    value={form.has_pets}
                    onChange={(event) => {
                      const value = event.target.value;
                      updateField('has_pets', value);
                      if (value !== 'yes') {
                        updateField('pet_dogs', '');
                        updateField('pet_cats', '');
                        updateField('pet_other', '');
                        updateField('pet_other_details', '');
                      }
                    }}
                  >
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option value="no">No pets</option>
                    <option value="yes">Yes</option>
                  </select>
                  {errors.has_pets && <p className="mt-1 text-xs text-rose-500">{errors.has_pets}</p>}
                </div>
                {form.has_pets === 'yes' ? (
                  <div>
                    <label className="label">Pets in the home *</label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-600">Dogs</label>
                        <input
                          className="input mt-2"
                          type="number"
                          min="0"
                          value={form.pet_dogs}
                          onChange={(event) => updateField('pet_dogs', event.target.value)}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600">Cats</label>
                        <input
                          className="input mt-2"
                          type="number"
                          min="0"
                          value={form.pet_cats}
                          onChange={(event) => updateField('pet_cats', event.target.value)}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600">Other</label>
                        <input
                          className="input mt-2"
                          type="number"
                          min="0"
                          value={form.pet_other}
                          onChange={(event) => updateField('pet_other', event.target.value)}
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="mt-3">
                      <label className="text-xs font-semibold text-slate-600">Other details</label>
                      <input
                        className="input mt-2"
                        value={form.pet_other_details}
                        onChange={(event) => updateField('pet_other_details', event.target.value)}
                        placeholder="Ex: birds, reptiles, etc."
                        disabled={!form.pet_other.trim() || Number(form.pet_other) < 1}
                      />
                    </div>
                    {errors.pet_dogs && <p className="mt-1 text-xs text-rose-500">{errors.pet_dogs}</p>}
                    {errors.pet_cats && <p className="mt-1 text-xs text-rose-500">{errors.pet_cats}</p>}
                    {errors.pet_other && <p className="mt-1 text-xs text-rose-500">{errors.pet_other}</p>}
                    {errors.pet_other_details && (
                      <p className="mt-1 text-xs text-rose-500">{errors.pet_other_details}</p>
                    )}
                  </div>
                ) : null}
              </div>
              <div className="grid gap-4">
                <div>
                  <label className="label">Sensitive to cleaning products? *</label>
                  <select
                    className="input select-input"
                    value={form.product_sensitivity}
                    onChange={(event) => {
                      const value = event.target.value;
                      updateField('product_sensitivity', value);
                      if (value !== 'yes') {
                        updateField('product_sensitivity_details', '');
                      }
                    }}
                  >
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                  {errors.product_sensitivity && (
                    <p className="mt-1 text-xs text-rose-500">{errors.product_sensitivity}</p>
                  )}
                </div>
                {form.product_sensitivity === 'yes' ? (
                  <div>
                    <label className="label">Sensitivity details *</label>
                    <input
                      className="input"
                      value={form.product_sensitivity_details}
                      onChange={(event) => updateField('product_sensitivity_details', event.target.value)}
                      placeholder="Example: avoid bleach or strong fragrances"
                    />
                    {errors.product_sensitivity_details && (
                      <p className="mt-1 text-xs text-rose-500">{errors.product_sensitivity_details}</p>
                    )}
                  </div>
                ) : null}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="label">Notes</label>
                  <textarea
                    className="input min-h-[120px] resize-y"
                    value={form.notes}
                    onChange={(event) => updateField('notes', event.target.value)}
                    placeholder="Gate code, parking notes, special requests, etc."
                    rows={4}
                  />
                </div>
              </div>
              <button className="button w-full hidden lg:inline-flex" type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit booking request'}
              </button>
            </form>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <aside className="lg:sticky lg:top-24 space-y-4">
            <div className="card h-fit p-6">
              <h2 className="text-lg font-semibold text-ink">What happens next?</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li>We review your request within one business day.</li>
                <li>We schedule a quick onsite evaluation to finalize pricing.</li>
                <li>Appointments are weekdays only, 8:00 AM - 5:00 PM.</li>
              </ul>
              <div className="mt-6 rounded-xl bg-brand-50 p-4 text-sm text-brand-700">
                Payment is typically by cash or check at the time of service.
              </div>
              <button
                className="button mt-6 w-full lg:hidden"
                type="submit"
                form="booking-form"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit booking request'}
              </button>
              <div className="mt-6 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700">
                <p className="text-xs uppercase tracking-[0.25em] text-brand-600">Estimated price</p>
                {estimate.estimate > 0 ? (
                  <>
                    <p className="mt-2 text-3xl font-semibold text-ink">
                      ${estimate.low} – ${estimate.high}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      Updates live based on service type, beds, baths, square footage, and a $50 pet fee (up to 2
                      pets) + $10 each additional pet.
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-slate-600">
                    Add home details to see an estimated range.
                  </p>
                )}
                <p className="mt-4 text-xs text-slate-600">
                  Final pricing confirmed after onsite evaluation.
                </p>
              </div>
            </div>
            </aside>
          </Reveal>
        </div>
      </main>
      <PublicFooter />

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-soft backdrop-blur lg:hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left"
          onClick={() => setShowMobileEstimate((prev) => !prev)}
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-slate-500">Estimate</p>
            <p className="text-sm font-semibold text-ink">
              {estimate.estimate > 0 ? `$${estimate.low} – $${estimate.high}` : 'Add details to see range'}
            </p>
          </div>
          <span className="text-xl text-brand-700">{showMobileEstimate ? '−' : '+'}</span>
        </button>
        {showMobileEstimate ? (
          <div className="px-5 pb-4 text-xs text-slate-600">
            <p>Updates live with beds, baths, square footage, and pets.</p>
            <p className="mt-2">Final pricing confirmed after onsite evaluation.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};
