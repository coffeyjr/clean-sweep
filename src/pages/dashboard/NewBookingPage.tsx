import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { supabase } from '../../lib/supabaseClient';
import type { BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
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
  square_feet: '',
  service_type: '',
  bedrooms: '',
  bathrooms: '',
  date: '',
  time_window: '',
  notes: '',
  status: 'new' as BookingStatus,
  recurrence_pattern: '',
  estimated_price: '',
  final_price: '',
  agreement_accepted: true,
  signature: ''
};

type FormState = typeof initialState;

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
      const rangeEnd = new Date(minDate);
      rangeEnd.setFullYear(rangeEnd.getFullYear() + 1);
      const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
      };

      const { data, error } = await supabase
        .from('booked_slots')
        .select('date, time_window')
        .gte('date', formatDate(rangeStart))
        .lte('date', formatDate(rangeEnd));
      if (error) {
        console.error('Booked slots lookup error:', error);
        return;
      }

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
        if (windows.size >= timeWindows.length) {
          nextFullyBooked.add(date);
        }
      }
      setFullyBookedDates(nextFullyBooked);
    };

    loadFullyBookedDates();
  }, [minDate]);

  useEffect(() => {
    const loadBookedWindows = async () => {
      if (!form.date) {
        setBookedWindows([]);
        return;
      }
      const { data, error } = await supabase
        .from('booked_slots')
        .select('time_window')
        .eq('date', form.date);
      if (error) {
        console.error('Booked slots lookup error:', error);
        return;
      }
      setBookedWindows((data ?? []).map((row) => row.time_window));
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
        nextErrors.pet_dogs = 'Enter at least one pet.';
      }
      if (otherCount > 0 && !form.pet_other_details.trim()) {
        nextErrors.pet_other_details = 'Describe the other pets.';
      }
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

  const formattedPetDogs = useMemo(() => {
    if (!form.pet_dogs) return null;
    const value = Number(form.pet_dogs);
    return Number.isNaN(value) ? null : value;
  }, [form.pet_dogs]);

  const formattedPetCats = useMemo(() => {
    if (!form.pet_cats) return null;
    const value = Number(form.pet_cats);
    return Number.isNaN(value) ? null : value;
  }, [form.pet_cats]);

  const formattedPetOther = useMemo(() => {
    if (!form.pet_other) return null;
    const value = Number(form.pet_other);
    return Number.isNaN(value) ? null : value;
  }, [form.pet_other]);

  const formattedEstimatedPrice = useMemo(() => {
    if (!form.estimated_price) return null;
    const value = Number(form.estimated_price);
    return Number.isNaN(value) ? null : value;
  }, [form.estimated_price]);

  const formattedFinalPrice = useMemo(() => {
    if (!form.final_price) return null;
    const value = Number(form.final_price);
    return Number.isNaN(value) ? null : value;
  }, [form.final_price]);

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
      estimated_price: formattedEstimatedPrice,
      final_price: formattedFinalPrice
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100/70 to-white">
      <DashboardHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-display text-3xl text-ink">Create request</h1>
        <p className="mt-2 text-sm text-slate-600">Use this form to add a request on behalf of a client.</p>
        <Reveal>
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Full name *</label>
              <input
                className="input"
                value={form.full_name}
                onChange={(event) => updateField('full_name', event.target.value)}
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
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
            </div>
            <div>
              <label className="label">Street address *</label>
              <input
                className="input"
                value={form.address}
                onChange={(event) => updateField('address', event.target.value)}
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
              />
              {errors.city && <p className="mt-1 text-xs text-rose-500">{errors.city}</p>}
            </div>
            <div>
              <label className="label">State *</label>
              <input
                className="input"
                value={form.state}
                onChange={(event) => updateField('state', event.target.value)}
              />
              {errors.state && <p className="mt-1 text-xs text-rose-500">{errors.state}</p>}
            </div>
            <div>
              <label className="label">ZIP *</label>
              <input
                className="input"
                value={form.zip}
                onChange={(event) => updateField('zip', event.target.value)}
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
                isDateDisabled={(dateValue) => fullyBookedDates.has(dateValue)}
              />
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
                {timeWindows.map((option) => (
                  <option key={option} value={option} disabled={bookedWindows.includes(option)}>
                    {bookedWindows.includes(option) ? `${option} (Booked)` : option}
                  </option>
                ))}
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
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Status</label>
              <select
                className="input select-input"
                value={form.status}
                onChange={(event) => updateField('status', event.target.value)}
              >
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Estimated price (optional)</label>
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                value={form.estimated_price}
                onChange={(event) => updateField('estimated_price', event.target.value)}
              />
            </div>
            <div>
              <label className="label">Final price (optional)</label>
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                value={form.final_price}
                onChange={(event) => updateField('final_price', event.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="label">Bedrooms (optional)</label>
              <input
                className="input"
                type="number"
                min="0"
                value={form.bedrooms}
                onChange={(event) => updateField('bedrooms', event.target.value)}
              />
            </div>
            <div>
              <label className="label">Square footage (optional)</label>
              <input
                className="input"
                type="number"
                min="0"
                value={form.square_feet}
                onChange={(event) => updateField('square_feet', event.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="label">Bathrooms (optional)</label>
              <input
                className="input"
                type="number"
                min="0"
                step="0.5"
                value={form.bathrooms}
                onChange={(event) => updateField('bathrooms', event.target.value)}
              />
            </div>
            <div>
              <label className="label">Pets</label>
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
                <option value="">Unknown</option>
                <option value="no">No pets</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div>
              <label className="label">Pets in the home</label>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Dogs</label>
                  <input
                    className="input mt-2"
                    type="number"
                    min="0"
                    value={form.pet_dogs}
                    onChange={(event) => updateField('pet_dogs', event.target.value)}
                    disabled={form.has_pets !== 'yes'}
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
                    disabled={form.has_pets !== 'yes'}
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
                    disabled={form.has_pets !== 'yes'}
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="text-xs font-semibold text-slate-600">Other details</label>
                <input
                  className="input mt-2"
                  value={form.pet_other_details}
                  onChange={(event) => updateField('pet_other_details', event.target.value)}
                  disabled={form.has_pets !== 'yes' || !form.pet_other.trim() || Number(form.pet_other) < 1}
                  placeholder="Ex: birds, reptiles, etc."
                />
              </div>
              {errors.pet_dogs && <p className="mt-1 text-xs text-rose-500">{errors.pet_dogs}</p>}
              {errors.pet_cats && <p className="mt-1 text-xs text-rose-500">{errors.pet_cats}</p>}
              {errors.pet_other && <p className="mt-1 text-xs text-rose-500">{errors.pet_other}</p>}
              {errors.pet_other_details && (
                <p className="mt-1 text-xs text-rose-500">{errors.pet_other_details}</p>
              )}
            </div>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <input
              className="input"
              value={form.notes}
              onChange={(event) => updateField('notes', event.target.value)}
            />
          </div>
          <div>
            <label className="label">Agreement accepted</label>
            <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.agreement_accepted}
                onChange={(event) => updateField('agreement_accepted', event.target.checked)}
              />
              Client accepted the agreement.
            </label>
          </div>
          <div>
            <label className="label">Signature (optional)</label>
            <input
              className="input"
              value={form.signature}
              onChange={(event) => updateField('signature', event.target.value)}
              placeholder="Type signature if provided"
            />
          </div>
          <div className="flex gap-3">
            <button className="button" type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Create request'}
            </button>
            <button className="button-outline" type="button" onClick={() => navigate('/dashboard')}>
              Cancel
            </button>
          </div>
          </form>
        </Reveal>
      </main>
    </div>
  );
};
