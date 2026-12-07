import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageSEO } from '../components/PageSEO';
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
const contactMethodOptions = [
  { label: 'No preference', value: '' },
  { label: 'Call', value: 'Call' },
  { label: 'Text', value: 'Text' },
  { label: 'Email', value: 'Email' }
];
const homeAccessOptions = [
  { label: 'Select an option (optional)', value: '' },
  { label: 'I will be home', value: 'I will be home' },
  { label: 'Door code', value: 'Door code' },
  { label: 'Key under mat', value: 'Key under mat' },
  { label: 'Key pickup/drop-off', value: 'Key pickup/drop-off' }
];
const serviceHelperText: Record<string, string> = {
  'Standard Clean': 'Great for recurring upkeep. Most homes fit our standard checklist and scheduling windows.',
  'Deep Clean': 'Deep cleans usually take longer and may require an onsite walkthrough before final confirmation.',
  'Move In/Out': 'Empty homes allow faster cleaning and easier scheduling for turnover timelines.',
  'Office Refresh': 'Best for shared workspaces. We can prioritize high-traffic zones and after-hours windows.'
};
const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];
const recurrenceOptions = [
  { label: 'One-time cleaning', value: '' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Bi-weekly', value: 'biweekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Bi-monthly', value: 'bimonthly' },
  { label: 'Quarterly', value: 'quarterly' }
];
const addOnOptions = ['Inside Oven', 'Inside Fridge', 'Interior Windows', 'Laundry Fold', 'Pet Hair Treatment'];

const formatPhoneInput = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};

const initialState = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: 'TN',
  zip: '',
  preferred_contact_method: '',
  home_access_method: '',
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
  const [fullyBookedDates, setFullyBookedDates] = useState<Set<string>>(new Set());
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [bookingIdCopied, setBookingIdCopied] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [resendingLink, setResendingLink] = useState(false);
  const [resendLinkSent, setResendLinkSent] = useState(false);
  const notesRef = useRef<HTMLTextAreaElement | null>(null);
  const progressSteps = useMemo(
    () => ['Contact', 'Schedule', 'Home', 'Submit'],
    []
  );
  const minDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    if (confirmation) return;
    if (searchParams.get('preview') !== 'confirmation') return;

    const now = new Date();
    const previewDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4)
      .toISOString()
      .slice(0, 10);

    setConfirmation({
      id: 'preview-booking-id',
      created_at: now.toISOString(),
      full_name: 'Preview Customer',
      email: 'hello@riseandshinetn.com',
      phone: '(423) 555-0123',
      address: '123 Main St',
      city: 'Greeneville',
      state: 'TN',
      zip: '37743',
      square_feet: 1800,
      service_type: 'Standard Clean',
      bedrooms: 3,
      bathrooms: 2,
      has_pets: true,
      pet_dogs: 1,
      pet_cats: 1,
      pet_other: 0,
      pet_other_details: null,
      product_sensitivity: false,
      product_sensitivity_details: null,
      date: previewDate,
      time_window: '8:00 AM - 12:00 PM',
      notes: 'Preview mode booking for UI testing.',
      status: 'new',
      agreement_accepted: false,
      signature: null,
      signature_image: null,
      is_recurring: false,
      recurrence_pattern: null,
      recurrence_series_id: null
    });
  }, [searchParams, confirmation]);

  useEffect(() => {
    if (confirmation) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [confirmation]);

  useEffect(() => {
    const notesEl = notesRef.current;
    if (!notesEl) return;
    notesEl.style.height = 'auto';
    notesEl.style.height = `${Math.max(notesEl.scrollHeight, 120)}px`;
  }, [form.notes]);

  const updateField = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    const service = searchParams.get('service');
    const beds = searchParams.get('beds');
    const baths = searchParams.get('baths');
    const sqft = searchParams.get('sqft');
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
      has_pets: pets === 'yes' || pets === 'no' ? pets : prev.has_pets,
      pet_dogs: dogs ?? prev.pet_dogs,
      pet_cats: cats ?? prev.pet_cats,
      pet_other: other ?? prev.pet_other,
      pet_other_details: otherDetails ?? prev.pet_other_details,
      recurrence_pattern: prev.recurrence_pattern
    }));
  }, [searchParams]);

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
      if (error) {
        console.error('Booked slots error:', error);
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
      const windows = (data ?? []).map((row) => row.time_window);
      setBookedWindows(windows);
      setFullyBookedDates((prev) => {
        const next = new Set(prev);
        if (!form.date) return next;
        const distinctWindows = new Set(windows);
        if (distinctWindows.size >= timeWindows.length) {
          next.add(form.date);
        } else {
          next.delete(form.date);
        }
        return next;
      });
    };
    loadBooked();
  }, [form.date]);

  useEffect(() => {
    if (!form.time_window) return;
    if (!bookedWindows.includes(form.time_window)) return;
    setForm((prev) => ({ ...prev, time_window: '' }));
  }, [bookedWindows, form.time_window]);

  const contactComplete = useMemo(
    () =>
      Boolean(
        form.full_name.trim() &&
          form.email.trim() &&
          form.phone.trim() &&
          form.address.trim() &&
          form.city.trim() &&
          form.state.trim() &&
          form.zip.trim()
      ),
    [form.full_name, form.email, form.phone, form.address, form.city, form.state, form.zip]
  );

  const scheduleComplete = useMemo(
    () => Boolean(form.service_type && form.date && form.time_window),
    [form.service_type, form.date, form.time_window]
  );

  const homeComplete = useMemo(() => {
    if (!form.has_pets || !form.product_sensitivity) return false;
    if (form.has_pets === 'yes') {
      const dogs = form.pet_dogs.trim() ? Number(form.pet_dogs) : 0;
      const cats = form.pet_cats.trim() ? Number(form.pet_cats) : 0;
      const other = form.pet_other.trim() ? Number(form.pet_other) : 0;
      const invalidNumber = [dogs, cats, other].some((value) => Number.isNaN(value) || value < 0);
      const hasAny = dogs + cats + other > 0;
      if (invalidNumber || !hasAny) return false;
      if (other > 0 && !form.pet_other_details.trim()) return false;
    }
    if (form.product_sensitivity === 'yes' && !form.product_sensitivity_details.trim()) return false;
    return true;
  }, [
    form.has_pets,
    form.pet_dogs,
    form.pet_cats,
    form.pet_other,
    form.pet_other_details,
    form.product_sensitivity,
    form.product_sensitivity_details
  ]);

  const completedSteps = useMemo(() => {
    const readyToSubmit = contactComplete && scheduleComplete && homeComplete;
    return [contactComplete, scheduleComplete, homeComplete, readyToSubmit];
  }, [contactComplete, scheduleComplete, homeComplete]);

  const activeStep = useMemo(() => {
    if (!contactComplete) return 0;
    if (!scheduleComplete) return 1;
    if (!homeComplete) return 2;
    return 3;
  }, [contactComplete, scheduleComplete, homeComplete]);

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

  const isRecurring = useMemo(() => form.recurrence_pattern !== '', [form.recurrence_pattern]);

  const summaryDate = useMemo(() => {
    if (!form.date) return 'Not selected';
    const parsed = new Date(`${form.date}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return form.date;
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }, [form.date]);

  const summaryTimeWindow = useMemo(() => {
    if (!form.time_window) return 'Not selected';
    if (form.time_window.startsWith('8:00 AM')) return 'Morning';
    if (form.time_window.startsWith('1:00 PM')) return 'Afternoon';
    return form.time_window;
  }, [form.time_window]);

  const summaryRecurrence = useMemo(() => {
    if (!isRecurring) return 'One-time';
    const match = recurrenceOptions.find((option) => option.value === form.recurrence_pattern);
    return match?.label || 'Recurring';
  }, [isRecurring, form.recurrence_pattern]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    const submitStartedAt = Date.now();

    const bookingId = crypto.randomUUID();
    const recurrenceSeriesId = isRecurring ? bookingId : null;
    const petDogsValue = form.pet_dogs.trim() ? Number(form.pet_dogs) : null;
    const petCatsValue = form.pet_cats.trim() ? Number(form.pet_cats) : null;
    const petOtherValue = form.pet_other.trim() ? Number(form.pet_other) : null;
    const preferredContactNote = form.preferred_contact_method
      ? `Preferred contact method: ${form.preferred_contact_method}`
      : '';
    const homeAccessNote = form.home_access_method ? `Home access: ${form.home_access_method}` : '';
    const addOnsNote =
      selectedAddOns.length > 0 ? `Add-ons requested: ${selectedAddOns.join(', ')}` : '';
    const submittedNotes = [preferredContactNote, homeAccessNote, addOnsNote, form.notes.trim()]
      .filter(Boolean)
      .join('\n');

    const { error } = await supabase
      .from('bookings')
      .insert({
        id: bookingId,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        state: 'TN',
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
        notes: submittedNotes || null,
        status: 'new',
        agreement_accepted: false,
        signature: null,
        signature_image: null,
        is_recurring: isRecurring,
        recurrence_pattern: isRecurring ? form.recurrence_pattern : null,
        recurrence_series_id: recurrenceSeriesId
      });

    if (error) {
      const elapsed = Date.now() - submitStartedAt;
      if (elapsed < 700) {
        await new Promise((resolve) => setTimeout(resolve, 700 - elapsed));
      }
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

    const elapsed = Date.now() - submitStartedAt;
    if (elapsed < 700) {
      await new Promise((resolve) => setTimeout(resolve, 700 - elapsed));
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
      state: 'TN',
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
      notes: submittedNotes || null,
      status: 'new',
      agreement_accepted: false,
      signature: null,
      signature_image: null,
      is_recurring: isRecurring,
      recurrence_pattern: isRecurring ? form.recurrence_pattern : null,
      recurrence_series_id: recurrenceSeriesId
    });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    setForm(initialState);
    setSelectedAddOns([]);
    setErrors({});
    setSubmitting(false);
  };

  if (confirmation) {
    const noteLines = (confirmation.notes ?? '')
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    const structuredNotes = noteLines
      .map((line) => {
        const separatorIndex = line.indexOf(':');
        if (separatorIndex === -1) return null;
        const label = line.slice(0, separatorIndex).trim();
        const value = line.slice(separatorIndex + 1).trim();
        if (!label || !value) return null;
        return { label, value };
      })
      .filter(Boolean) as Array<{ label: string; value: string }>;
    const freeformNotes = noteLines.filter((line) => !line.includes(':'));
    const appointmentDate = new Date(`${confirmation.date}T00:00:00`);
    const [windowStartRaw = '8:00 AM', windowEndRaw = '12:00 PM'] = (confirmation.time_window || '')
      .split('-')
      .map((part) => part.trim());
    const to24Hour = (timeValue: string) => {
      const match = timeValue.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
      if (!match) return { hours: 8, minutes: 0 };
      const hours12 = Number(match[1]);
      const minutes = Number(match[2]);
      const meridiem = match[3].toUpperCase();
      const hours24 = (hours12 % 12) + (meridiem === 'PM' ? 12 : 0);
      return { hours: hours24, minutes };
    };
    const startTime = to24Hour(windowStartRaw);
    const endTime = to24Hour(windowEndRaw);
    const eventStart = new Date(appointmentDate);
    eventStart.setHours(startTime.hours, startTime.minutes, 0, 0);
    const eventEnd = new Date(appointmentDate);
    eventEnd.setHours(endTime.hours, endTime.minutes, 0, 0);
    const formatCalendarDate = (dateValue: Date) => {
      const year = dateValue.getUTCFullYear();
      const month = String(dateValue.getUTCMonth() + 1).padStart(2, '0');
      const day = String(dateValue.getUTCDate()).padStart(2, '0');
      const hours = String(dateValue.getUTCHours()).padStart(2, '0');
      const minutes = String(dateValue.getUTCMinutes()).padStart(2, '0');
      const seconds = String(dateValue.getUTCSeconds()).padStart(2, '0');
      return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
    };
    const calendarTitle = `${confirmation.service_type} - Cleaning Appointment`;
    const calendarLocation = `${confirmation.address}, ${confirmation.city}, ${confirmation.state} ${confirmation.zip}`;
    const calendarDescription = [
      'Rise & Shine Housekeeping booking request',
      `Booking ID: ${confirmation.id}`,
      `Requested by: ${confirmation.full_name}`,
      `Service: ${confirmation.service_type}`,
      `Appointment: ${confirmation.date} at ${confirmation.time_window}`,
      `Location: ${calendarLocation}`
    ].join('\n');
    const googleCalendarUrl =
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(calendarTitle)}` +
      `&dates=${formatCalendarDate(eventStart)}/${formatCalendarDate(eventEnd)}` +
      `&details=${encodeURIComponent(calendarDescription)}` +
      `&location=${encodeURIComponent(calendarLocation)}`;
    const handleDownloadIcs = () => {
      const nowStamp = formatCalendarDate(new Date());
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//CleanSweep//Booking//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:${confirmation.id}@riseandshinehousekeeping`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${formatCalendarDate(eventStart)}`,
        `DTEND:${formatCalendarDate(eventEnd)}`,
        `SUMMARY:${calendarTitle}`,
        `DESCRIPTION:${calendarDescription.replace(/\n/g, '\\n')}`,
        `LOCATION:${calendarLocation}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ];
      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cleaning-${confirmation.id}.ics`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    };
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(confirmation.id);
        setBookingIdCopied(true);
        window.setTimeout(() => setBookingIdCopied(false), 1200);
        toast.success('Booking ID copied.');
      } catch (error) {
        console.error('Clipboard error:', error);
        toast.error('Unable to copy. Please select and copy manually.');
      }
    };
    const handleResendManageLink = async () => {
      if (!confirmation) return;
      setResendingLink(true);
      const { data, error } = await supabase.functions.invoke('send-booking-email', {
        body: { action: 'resend-manage-link', booking_id: confirmation.id, email: confirmation.email }
      });
      if (error || !(data as { ok?: boolean } | null)?.ok) {
        const message = (data as { error?: string } | null)?.error ?? 'Unable to send your manage link right now. Please contact us directly.';
        toast.error(message);
        setResendingLink(false);
        return;
      }
      setResendLinkSent(true);
      setResendingLink(false);
    };

    return (
      <div className="min-h-screen bg-white flex flex-col">
        <PageSEO
          title="Request a Cleaning"
          description="Request house cleaning in Greene County, TN. Fill out a short form and we'll follow up within one business day to confirm your service, date, and scope."
          path="/book"
          noindex={true}
        />
        <PublicHeader />
        <main id="main-content" className="mx-auto max-w-4xl flex-1 px-5 py-12 sm:px-6 sm:py-16">
          <Reveal>
            <div className="card p-8">
            <div className="mb-5 flex justify-center">
              <div className="relative inline-flex h-16 w-16 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inline-flex h-full w-full rounded-full bg-accent-500/30 animate-ping"
                />
                <span
                  aria-hidden="true"
                  className="absolute inline-flex h-[72px] w-[72px] rounded-full border border-accent-500/40"
                />
                <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent-500/15 text-[#3d6020] shadow-sm">
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              </div>
            </div>
            <h1 className="font-display text-2xl text-ink sm:text-3xl">Request received</h1>
            <p className="mt-2 text-slate-600">
              Thanks, {confirmation.full_name}! We&apos;ll schedule an onsite evaluation and confirm your appointment
              within one business day.
            </p>
            <div className="mt-6 flex max-w-full items-start justify-between gap-4 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-700">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.16em] text-brand-600">Booking ID</p>
                <p className="mt-1 break-all font-mono text-[13px] font-semibold text-ink">{confirmation.id}</p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-200 bg-white text-brand-700 transition hover:border-brand-300 hover:bg-brand-100"
                aria-label="Copy booking ID"
                title={bookingIdCopied ? 'Copied!' : 'Copy booking ID'}
              >
                {bookingIdCopied ? (
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.25">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </button>
            </div>
            {bookingIdCopied ? <p className="mt-2 text-xs font-medium text-[#3d6020]">Copied!</p> : null}

            <div className="mt-6 card p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Next Steps</p>
              <ol className="mt-4 space-y-3">
                {[
                  'We review your request (within 1 business day).',
                  'Confirm details and schedule an onsite evaluation if needed.',
                  'Confirm your appointment details and time window.'
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700/10 text-xs font-bold text-brand-700">
                      {index + 1}
                    </span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-6 grid gap-4 text-sm text-slate-700 md:grid-cols-2">
              <div className="card p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Appointment</p>
                <p className="mt-2 text-base font-semibold text-ink">
                  {formatLongDateTime(confirmation.date, confirmation.time_window)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {confirmation.is_recurring ? `Recurring: ${confirmation.recurrence_pattern}` : 'One-time cleaning'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-md border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
                  >
                    Add to Google Calendar
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="inline-flex items-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
                  >
                    Download .ics
                  </button>
                </div>
              </div>
              <div className="card p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Service</p>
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
              </div>
              <div className="card p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Service Address</p>
                <p className="mt-2 text-sm text-ink">
                  {confirmation.address}
                  <br />
                  {confirmation.city}, {confirmation.state} {confirmation.zip}
                </p>
                <a
                  className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-brand-700 underline-offset-4 hover:underline"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${confirmation.address}, ${confirmation.city}, ${confirmation.state} ${confirmation.zip}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span aria-hidden="true">📍</span>
                  Open in Google Maps
                </a>
              </div>
              <div className="card p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Your Details</p>
                <div className="mt-2 space-y-2 text-sm text-slate-700">
                  <p>
                    <span className="text-slate-500">Name:</span>{' '}
                    <span className="break-words font-medium text-ink">{confirmation.full_name}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Email:</span>{' '}
                    <span className="break-all font-medium text-ink">{confirmation.email}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Phone:</span>{' '}
                    <span className="font-medium text-ink">{formatPhone(confirmation.phone)}</span>
                  </p>
                </div>
              </div>
              <div className="card p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Company Contact</p>
                <div className="mt-2 space-y-2 text-sm">
                  <a
                    className="flex items-center gap-2 font-medium text-ink underline-offset-4 hover:underline"
                    href="tel:+14234701429"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z"
                      />
                    </svg>
                    (423) 470-1429
                  </a>
                  <a
                    className="flex items-center gap-2 font-medium text-ink underline-offset-4 hover:underline"
                    href="mailto:hello@riseandshinetn.com"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16v12H4z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                    </svg>
                    hello@riseandshinetn.com
                  </a>
                  <div className="flex items-center gap-2 text-slate-600">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                    Mon–Fri 8AM–5PM
                  </div>
                </div>
              </div>
              <div className="card p-5 md:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Notes</p>
                {noteLines.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">None</p>
                ) : (
                  <div className="mt-2 space-y-3">
                    {structuredNotes.length > 0 ? (
                      <ul className="grid gap-2 md:grid-cols-2">
                        {structuredNotes.map((item) => (
                          <li key={`${item.label}-${item.value}`} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                              {item.label}
                            </p>
                            <p className="mt-1 text-sm text-ink">{item.value}</p>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {freeformNotes.length > 0 ? (
                      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          Additional notes
                        </p>
                        <p className="mt-1 text-sm text-slate-700">{freeformNotes.join(' ')}</p>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-8">
              <div className="flex flex-wrap gap-3">
                <Link to="/" className="button">
                  Back to Home
                </Link>
                <button
                  type="button"
                  className="button-outline"
                  onClick={() => {
                    setResendLinkSent(false);
                    setShowManageModal(true);
                  }}
                >
                  Manage your request
                </button>
              <button className="button-outline" onClick={() => setConfirmation(null)}>
                  Request another cleaning
              </button>
              </div>
            </div>
            </div>
          </Reveal>
        </main>
        <PublicFooter />

        {showManageModal ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Manage your request"
            onClick={() => setShowManageModal(false)}
          >
            <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-ink">Manage your request</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    For security, updates are made through a secure manage link sent to your email — not this
                    Booking ID.
                  </p>
                </div>
                <button
                  type="button"
                  className="text-slate-500 transition hover:text-slate-700"
                  onClick={() => setShowManageModal(false)}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              {resendLinkSent ? (
                <>
                  <div className="mt-5 rounded-xl border border-accent-500/30 bg-accent-500/10 p-4 text-sm text-[#3d6020]">
                    Check your inbox at <strong>{confirmation.email}</strong> — we just emailed your secure manage
                    link.
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" className="button" onClick={() => setShowManageModal(false)}>
                      Done
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-5">
                    <p className="label mb-0">We&apos;ll email a secure manage link to</p>
                    <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-ink">
                      {confirmation.email}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Not your email, or need to change it? <a href="tel:+14234701429" className="font-medium text-brand-700 underline-offset-2 hover:underline">Call or text us</a> and we&apos;ll help directly.
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" className="button" onClick={handleResendManageLink} disabled={resendingLink}>
                      {resendingLink ? 'Sending...' : 'Send me the link'}
                    </button>
                    <button type="button" className="button-outline" onClick={() => setShowManageModal(false)}>
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageSEO
        title="Request a Cleaning"
        description="Request house cleaning in Greene County, TN. Fill out a short form and we'll follow up within one business day to confirm your service, date, and scope."
        path="/book"
        noindex={true}
      />
      <PublicHeader />
      <main id="main-content" className="home-page w-full max-w-full flex-1 pb-40 lg:pb-12">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-5xl px-5 pt-12 pb-10 sm:px-6">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">Book Online</p>
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    Request your cleaning
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    Complete the form and we&apos;ll confirm availability within one business day.
                    No payment required today.
                  </p>
                </div>
                <div className="home-about-image max-h-72">
                  <img
                    src="/cleaning-pictures/619536859_122109863397206845_4754482213750700177_n.jpg"
                    alt="Bright kitchen counters after cleaning"
                    className="h-72 w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <div className="mx-auto w-full max-w-5xl px-5 sm:px-6">
          {/* On desktop, keep items aligned to the top (not stretched). If the sidebar stretches to the full
              height of the left column, sticky has no visible effect because the element can’t "move". */}
          <div className="w-full max-w-full flex flex-col gap-8 lg:flex-row lg:items-start">
          <Reveal className="lg:flex-1">
            <div>
            <div className="mt-4 card p-5 lg:hidden">
              <h2 className="text-base font-semibold text-ink">What happens next?</h2>
              <ul className="mt-3 space-y-2">
                {[
                  'We review your request within one business day.',
                  'Quick onsite evaluation if needed.',
                  'Confirm appointment details and service window.'
                ].map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-600">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 text-xs text-brand-700">
                Payment note: cash or check is typically collected at the time of service.
              </div>
            </div>

            <form id="booking-form" className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                  Contact
                </h2>
                <span className="h-px w-full bg-slate-200 sm:flex-1" aria-hidden="true" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="full_name" className="label">Full name <span aria-hidden="true">*</span></label>
                  <input
                    id="full_name"
                    className="input"
                    value={form.full_name}
                    onChange={(event) => updateField('full_name', event.target.value)}
                    placeholder="Jamie Rivera"
                    autoComplete="name"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.full_name}
                    aria-describedby={errors.full_name ? 'full_name-error' : undefined}
                  />
                  {errors.full_name && <p id="full_name-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.full_name}</p>}
                </div>
                <div>
                  <label htmlFor="email" className="label">Email <span aria-hidden="true">*</span></label>
                  <input
                    id="email"
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    placeholder="hello@riseandshinetn.com"
                    autoComplete="email"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && <p id="email-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.email}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="label">Phone <span aria-hidden="true">*</span></label>
                  <input
                    id="phone"
                    className="input"
                    value={form.phone}
                    onChange={(event) => updateField('phone', formatPhoneInput(event.target.value))}
                    placeholder="(555) 555-0123"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                  />
                  {errors.phone && <p id="phone-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
                </div>
                <div>
                  <label htmlFor="preferred_contact_method" className="label">Preferred contact method</label>
                  <select
                    id="preferred_contact_method"
                    className="input select-input"
                    value={form.preferred_contact_method}
                    onChange={(event) => updateField('preferred_contact_method', event.target.value)}
                  >
                    {contactMethodOptions.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-slate-500">
                    We&apos;ll use this first when confirming your request.
                  </p>
                </div>
              </div>
              <div>
                <label htmlFor="home_access_method" className="label">How should we access your home?</label>
                <select
                  id="home_access_method"
                  className="input select-input"
                  value={form.home_access_method}
                  onChange={(event) => updateField('home_access_method', event.target.value)}
                >
                  {homeAccessOptions.map((option) => (
                    <option key={option.label} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="address" className="label">Street address <span aria-hidden="true">*</span></label>
                  <input
                    id="address"
                    className="input"
                    value={form.address}
                    onChange={(event) => updateField('address', event.target.value)}
                    placeholder="123 Main St"
                    autoComplete="street-address"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.address}
                    aria-describedby={errors.address ? 'address-error' : undefined}
                  />
                  {errors.address && <p id="address-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.address}</p>}
                </div>
                <div>
                  <label htmlFor="city" className="label">City <span aria-hidden="true">*</span></label>
                  <input
                    id="city"
                    className="input"
                    value={form.city}
                    onChange={(event) => updateField('city', event.target.value)}
                    placeholder="Greeneville"
                    autoComplete="address-level2"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.city}
                    aria-describedby={errors.city ? 'city-error' : undefined}
                  />
                  {errors.city && <p id="city-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.city}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="state" className="label">State <span aria-hidden="true">*</span></label>
                  <input
                    id="state"
                    className="input cursor-not-allowed bg-slate-50"
                    value="TN"
                    readOnly
                    aria-readonly="true"
                  />
                </div>
                <div>
                  <label htmlFor="zip" className="label">ZIP <span aria-hidden="true">*</span></label>
                  <input
                    id="zip"
                    className="input"
                    value={form.zip}
                    onChange={(event) => updateField('zip', event.target.value.replace(/\D/g, '').slice(0, 5))}
                    placeholder="37743"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={5}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.zip}
                    aria-describedby={errors.zip ? 'zip-error' : undefined}
                  />
                  {errors.zip && <p id="zip-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.zip}</p>}
                </div>
              </div>
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                  Schedule
                </h2>
                <span className="h-px w-full bg-slate-200 sm:flex-1" aria-hidden="true" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="service_type" className="label">Service type <span aria-hidden="true">*</span></label>
                  <select
                    id="service_type"
                    className="input select-input"
                    value={form.service_type}
                    onChange={(event) => updateField('service_type', event.target.value)}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.service_type}
                    aria-describedby={errors.service_type ? 'service_type-error' : undefined}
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
                  <p className="mt-1 text-xs text-slate-500">
                    Not sure which to choose? Pick your best fit and we can adjust after review.
                  </p>
                  {form.service_type ? (
                    <p className="mt-2 rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 text-xs text-brand-700">
                      {serviceHelperText[form.service_type] ?? ''}
                    </p>
                  ) : null}
                  {errors.service_type && <p id="service_type-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.service_type}</p>}
                </div>
                <div>
                  <label htmlFor="date" className="label">Preferred date <span aria-hidden="true">*</span></label>
                  <DatePicker
                    id="date"
                    value={form.date}
                    minDate={minDate}
                    disableWeekends
                    onChange={(value) => updateField('date', value)}
                    isDateDisabled={(dateValue) => fullyBookedDates.has(dateValue)}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Need a sooner date? Submit anyway and we&apos;ll confirm available options.
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Weekdays only. Select a date at least 3 days (72 hours) out.
                  </p>
                  {errors.date && <p id="date-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.date}</p>}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="time_window" className="label">Time window <span aria-hidden="true">*</span></label>
                  <select
                    id="time_window"
                    className="input select-input"
                    value={form.time_window}
                    onChange={(event) => updateField('time_window', event.target.value)}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.time_window}
                    aria-describedby={errors.time_window ? 'time_window-error' : undefined}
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
                  <p className="mt-1 text-xs text-slate-500">
                    Morning windows usually fill the fastest.
                  </p>
                  {errors.time_window && <p id="time_window-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.time_window}</p>}
                </div>
                <div>
                  <label htmlFor="recurrence_pattern" className="label">Recurring schedule</label>
                  <select
                    id="recurrence_pattern"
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
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                  Home
                </h2>
                <span className="h-px w-full bg-slate-200 sm:flex-1" aria-hidden="true" />
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label htmlFor="bedrooms" className="label">Bedrooms</label>
                  <input
                    id="bedrooms"
                    className="input"
                    type="number"
                    min="0"
                    value={form.bedrooms}
                    onChange={(event) => updateField('bedrooms', event.target.value)}
                    placeholder="2"
                  />
                </div>
                <div>
                  <label htmlFor="square_feet" className="label">Square footage</label>
                  <input
                    id="square_feet"
                    className="input"
                    type="number"
                    min="0"
                    value={form.square_feet}
                    onChange={(event) => updateField('square_feet', event.target.value)}
                    placeholder="1800"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Helps us plan time and supplies accurately.
                  </p>
                </div>
                <div>
                  <label htmlFor="bathrooms" className="label">Bathrooms</label>
                  <input
                    id="bathrooms"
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
                  <label htmlFor="has_pets" className="label">Do you have pets? <span aria-hidden="true">*</span></label>
                  <select
                    id="has_pets"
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
                    required
                    aria-required="true"
                    aria-invalid={!!errors.has_pets}
                    aria-describedby={errors.has_pets ? 'has_pets-error' : undefined}
                  >
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option value="no">No pets</option>
                    <option value="yes">Yes</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500">
                    We use pet-safe products whenever possible.
                  </p>
                  {errors.has_pets && <p id="has_pets-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.has_pets}</p>}
                </div>
                {form.has_pets === 'yes' ? (
                  <div>
                    <p className="label">Pets in the home <span aria-hidden="true">*</span></p>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div>
                        <label htmlFor="pet_dogs" className="text-xs font-semibold text-slate-600">Dogs</label>
                        <input
                          id="pet_dogs"
                          className="input mt-2"
                          type="number"
                          min="0"
                          value={form.pet_dogs}
                          onChange={(event) => updateField('pet_dogs', event.target.value)}
                          placeholder="0"
                          aria-invalid={!!errors.pet_dogs}
                          aria-describedby={errors.pet_dogs ? 'pet_dogs-error' : undefined}
                        />
                      </div>
                      <div>
                        <label htmlFor="pet_cats" className="text-xs font-semibold text-slate-600">Cats</label>
                        <input
                          id="pet_cats"
                          className="input mt-2"
                          type="number"
                          min="0"
                          value={form.pet_cats}
                          onChange={(event) => updateField('pet_cats', event.target.value)}
                          placeholder="0"
                          aria-invalid={!!errors.pet_cats}
                          aria-describedby={errors.pet_cats ? 'pet_cats-error' : undefined}
                        />
                      </div>
                      <div>
                        <label htmlFor="pet_other" className="text-xs font-semibold text-slate-600">Other</label>
                        <input
                          id="pet_other"
                          className="input mt-2"
                          type="number"
                          min="0"
                          value={form.pet_other}
                          onChange={(event) => updateField('pet_other', event.target.value)}
                          placeholder="0"
                          aria-invalid={!!errors.pet_other}
                          aria-describedby={errors.pet_other ? 'pet_other-error' : undefined}
                        />
                      </div>
                    </div>
                    <div className="mt-3">
                      <label htmlFor="pet_other_details" className="text-xs font-semibold text-slate-600">Other details</label>
                      <input
                        id="pet_other_details"
                        className="input mt-2"
                        value={form.pet_other_details}
                        onChange={(event) => updateField('pet_other_details', event.target.value)}
                        placeholder="Ex: birds, reptiles, etc."
                        disabled={!form.pet_other.trim() || Number(form.pet_other) < 1}
                        aria-invalid={!!errors.pet_other_details}
                        aria-describedby={errors.pet_other_details ? 'pet_other_details-error' : undefined}
                      />
                    </div>
                    {errors.pet_dogs && <p id="pet_dogs-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.pet_dogs}</p>}
                    {errors.pet_cats && <p id="pet_cats-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.pet_cats}</p>}
                    {errors.pet_other && <p id="pet_other-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.pet_other}</p>}
                    {errors.pet_other_details && (
                      <p id="pet_other_details-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.pet_other_details}</p>
                    )}
                  </div>
                ) : null}
              </div>
              <div className="grid gap-4">
                <div>
                  <label htmlFor="product_sensitivity" className="label">Sensitive to cleaning products? <span aria-hidden="true">*</span></label>
                  <select
                    id="product_sensitivity"
                    className="input select-input"
                    value={form.product_sensitivity}
                    onChange={(event) => {
                      const value = event.target.value;
                      updateField('product_sensitivity', value);
                      if (value !== 'yes') {
                        updateField('product_sensitivity_details', '');
                      }
                    }}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.product_sensitivity}
                    aria-describedby={errors.product_sensitivity ? 'product_sensitivity-error' : undefined}
                  >
                    <option value="" disabled>
                      Select an option
                    </option>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                  {errors.product_sensitivity && (
                    <p id="product_sensitivity-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.product_sensitivity}</p>
                  )}
              </div>
              {form.product_sensitivity === 'yes' ? (
                <div>
                  <label htmlFor="product_sensitivity_details" className="label">Sensitivity details <span aria-hidden="true">*</span></label>
                  <input
                    id="product_sensitivity_details"
                    className="input"
                    value={form.product_sensitivity_details}
                    onChange={(event) => updateField('product_sensitivity_details', event.target.value)}
                    placeholder="Example: avoid bleach or strong fragrances"
                    aria-invalid={!!errors.product_sensitivity_details}
                    aria-describedby={errors.product_sensitivity_details ? 'product_sensitivity_details-error' : undefined}
                  />
                  {errors.product_sensitivity_details && (
                    <p id="product_sensitivity_details-error" role="alert" className="mt-1 text-xs text-rose-500">{errors.product_sensitivity_details}</p>
                  )}
                </div>
              ) : null}
            </div>
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                Add-ons
              </h2>
              <span className="h-px w-full bg-slate-200 sm:flex-1" aria-hidden="true" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                  <label className="label">Optional add-ons</label>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {addOnOptions.map((option) => {
                      const checked = selectedAddOns.includes(option);
                      return (
                        <label
                          key={option}
                          className={`group grid cursor-pointer grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-1 rounded-2xl border px-4 py-3 text-sm transition ${
                            checked
                              ? 'border-brand-300 bg-brand-50 text-brand-700 shadow-sm'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-brand-200 hover:bg-slate-50'
                          }`}
                        >
                          <span className="inline-flex items-start gap-3">
                            <input
                              type="checkbox"
                              className="peer sr-only"
                              checked={checked}
                              onChange={(event) => {
                                if (event.target.checked) {
                                  setSelectedAddOns((prev) => [...prev, option]);
                                } else {
                                  setSelectedAddOns((prev) => prev.filter((item) => item !== option));
                                }
                              }}
                            />
                            <span
                              className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                                checked ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-transparent'
                              }`}
                              aria-hidden="true"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className={`h-4 w-4 transition ${checked ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.6"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </span>
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold leading-snug text-ink">{option}</span>
                          </span>
                          <span className="col-span-2 col-start-2 mt-0.5 block text-xs leading-snug text-slate-600">
                            Optional add-on request.
                          </span>
                        </label>
                      );
                    })}
                  </div>
                <p className="mt-2 text-xs text-slate-500">
                  Add-ons can still be adjusted before final confirmation.
                </p>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
                Submit
              </h2>
              <span className="h-px w-full bg-slate-200 sm:flex-1" aria-hidden="true" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="notes" className="label">Notes</label>
                <textarea
                    id="notes"
                    ref={notesRef}
                    className="input min-h-[120px] resize-y"
                    value={form.notes}
                    onChange={(event) => updateField('notes', event.target.value)}
                    placeholder="Gate code, parking notes, special requests, etc."
                    rows={4}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Examples: gate code, pets, parking instructions, areas to focus on.
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Summary</p>
                <div className="mt-2 space-y-1 text-sm text-slate-700">
                  <p>
                    <span className="font-semibold text-ink">{form.service_type || 'Service not selected'}</span>
                  </p>
                  <p>
                    {form.bedrooms || '—'} bed / {form.bathrooms || '—'} bath
                  </p>
                  <p>{summaryRecurrence}</p>
                  <p>Preferred date: {summaryDate}</p>
                  <p>Time window: {summaryTimeWindow}</p>
                  <p>Add-ons: {selectedAddOns.length > 0 ? selectedAddOns.join(', ') : 'None'}</p>
                  <p>Contact method: {form.preferred_contact_method || 'No preference'}</p>
                  <p>Home access: {form.home_access_method || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.03em] text-slate-600 lg:hidden">
                {['No payment required today', 'Fully insured', 'Confirmation within 1 business day'].map((item) => (
                  <span key={item} className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap px-1.5 py-0.5">
                    <span aria-hidden="true">✓</span>
                    {item}
                  </span>
                ))}
              </div>

              <button className="button w-full hidden lg:inline-flex" type="submit" disabled={submitting}>
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  'Request My Cleaning'
                )}
              </button>
              <div className="hidden lg:flex lg:flex-nowrap lg:items-center lg:gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-slate-600">
                {['No payment required today', 'Fully insured', 'Confirmation within 1 business day'].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-transparent px-1.5 py-0.5"
                  >
                    <span aria-hidden="true">✓</span>
                    {item}
                  </span>
                ))}
              </div>
            </form>
            </div>
          </Reveal>
          <aside className="hidden lg:block lg:w-[420px] lg:shrink-0 sticky top-24 space-y-4">
            <Reveal delay={120}>
              <div className="card h-fit p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">Form progress</p>
                  <p className="text-xs font-medium text-slate-600">
                    Step {activeStep + 1} of {progressSteps.length}
                  </p>
                </div>
                <div
                  className="mt-3 h-2 rounded-full bg-brand-100"
                  role="progressbar"
                  aria-label="Form completion"
                  aria-valuenow={activeStep + 1}
                  aria-valuemin={1}
                  aria-valuemax={progressSteps.length}
                  aria-valuetext={`Step ${activeStep + 1} of ${progressSteps.length}: ${progressSteps[activeStep]}`}
                >
                  <div
                    className="h-2 rounded-full bg-brand-700 transition-all duration-300"
                    style={{ width: `${(activeStep / (progressSteps.length - 1)) * 100}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-nowrap gap-1.5">
                  {progressSteps.map((step, index) => (
                    <span
                      key={step}
                      className={`inline-flex min-w-0 flex-1 items-center justify-center overflow-hidden text-ellipsis whitespace-nowrap rounded-full border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.04em] leading-none ${
                        index === activeStep
                          ? 'border-brand-300 bg-brand-50 text-brand-700'
                          : completedSteps[index]
                            ? 'border-accent-500/40 bg-accent-500/10 text-[#3d6020]'
                            : 'border-slate-200 bg-white text-slate-500'
                      }`}
                    >
                      {completedSteps[index] ? `✓ ${step}` : step}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="card h-fit p-6">
                <h2 className="text-lg font-semibold text-ink">What happens next?</h2>
                <ul className="mt-4 space-y-3">
                  {[
                    'We review your request within one business day.',
                    'Quick onsite evaluation if needed.',
                    'Confirm appointment details and service window.'
                  ].map((step, index) => (
                    <li key={step} className="flex items-start gap-3 text-sm text-slate-600">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <span className="pt-1">{step}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 text-xs text-brand-700">
                  Payment note: cash or check is typically collected at the time of service.
                </div>
              </div>
            </Reveal>
          </aside>
          </div>
        </div>
      </main>
      <PublicFooter />

      <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        <div className="mx-auto max-w-5xl px-4 pb-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-soft backdrop-blur">
            <div className="min-w-0 text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
              Ready to submit your request?
            </div>

            <button
              className="button shrink-0 px-4 py-2 text-xs"
              type="submit"
              form="booking-form"
              disabled={submitting}
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Request My Cleaning'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
