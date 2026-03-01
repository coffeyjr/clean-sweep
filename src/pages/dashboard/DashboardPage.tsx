import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { DatePicker } from '../../components/DatePicker';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { Reveal } from '../../components/Reveal';
import { formatShortDate } from '../../lib/dateFormat';
import { formatPhone } from '../../lib/formatPhone';

const serviceOptions = ['all', 'Standard Clean', 'Deep Clean', 'Move In/Out', 'Office Refresh'];
const stageFilterOptions: Array<{ value: StageFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'request_received', label: 'Request Received' },
  { value: 'onsite_evaluation', label: 'Onsite Evaluation' },
  { value: 'awaiting_approval', label: 'Awaiting Approval' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];
type StageFilter =
  | 'all'
  | 'request_received'
  | 'onsite_evaluation'
  | 'awaiting_approval'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

type QuickAction =
  | { kind: 'status'; label: string; title: string; next: BookingStatus }
  | { kind: 'details'; label: string; title: string; focus: 'onsite' | 'serviceTotal' };

export const DashboardPage = () => {
  const navigate = useNavigate();
  const timeWindows = ['8:00 AM - 12:00 PM', '1:00 PM - 5:00 PM'];
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'all' | BookingStatus>('new');
  const [stage, setStage] = useState<StageFilter>('request_received');
  const [serviceType, setServiceType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [generating, setGenerating] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [hasPriorBookingById, setHasPriorBookingById] = useState<Record<string, boolean | null>>({});
  const [quickOnsiteBooking, setQuickOnsiteBooking] = useState<Booking | null>(null);
  const [quickOnsiteDate, setQuickOnsiteDate] = useState('');
  const [quickOnsiteTimeWindow, setQuickOnsiteTimeWindow] = useState('');
  const [quickServiceTotalBooking, setQuickServiceTotalBooking] = useState<Booking | null>(null);
  const [quickFinalPrice, setQuickFinalPrice] = useState('');
  const [quickSaving, setQuickSaving] = useState(false);
  const [quickSendingApproval, setQuickSendingApproval] = useState(false);
  const [summaryCounts, setSummaryCounts] = useState({
    requestReceived: 0,
    onsiteEvaluation: 0,
    awaitingApproval: 0,
    confirmed: 0,
    inProgress: 0,
    completed: 0,
    cancelled: 0
  });
  const prevFilterKeyRef = useRef('');
  const filtersSectionRef = useRef<HTMLElement | null>(null);
  const shouldScrollListRef = useRef(false);

  const filteredCount = useMemo(() => totalCount, [totalCount]);
  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / pageSize)), [totalCount, pageSize]);
  const startDateBound = useMemo(() => (endDate ? new Date(`${endDate}T00:00:00`) : undefined), [endDate]);
  const endDateBound = useMemo(() => (startDate ? new Date(`${startDate}T00:00:00`) : undefined), [startDate]);

  const activeFilterParts = useMemo(() => {
    const parts: string[] = [];
    if (stage !== 'request_received' && stage !== 'all') parts.push(`Stage: ${formatStageLabel(stage)}`);
    if (stage === 'all' && status !== 'all') parts.push(`Status: ${formatStatusLabel(status)}`);
    if (serviceType !== 'all') parts.push(`Service: ${serviceType}`);
    if (startDate || endDate) {
      const fromLabel = startDate ? formatShortDate(startDate) : 'Any';
      const toLabel = endDate ? formatShortDate(endDate) : 'Any';
      parts.push(`Date range: From ${fromLabel} to ${toLabel}`);
    }
    if (search.trim()) parts.push(`Search: ${search.trim()}`);
    return parts;
  }, [stage, status, serviceType, startDate, endDate, search]);

  const hasActiveFilters = activeFilterParts.length > 0;

  const applyStageSelection = (nextStage: StageFilter) => {
    setStage(nextStage);
    if (nextStage === 'all') setStatus('all');
    else if (nextStage === 'request_received') setStatus('new');
    else if (nextStage === 'onsite_evaluation') setStatus('new');
    else if (nextStage === 'awaiting_approval') setStatus('all');
    else if (nextStage === 'confirmed') setStatus('confirmed');
    else if (nextStage === 'in_progress') setStatus('in_progress');
    else if (nextStage === 'completed') setStatus('completed');
    else if (nextStage === 'cancelled') setStatus('cancelled');
  };

  const scrollToResultsTop = () => {
    if (!filtersSectionRef.current) return;
    const y = window.scrollY + filtersSectionRef.current.getBoundingClientRect().top - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
  };

  const getManageLink = (booking: Booking) =>
    booking.manage_token ? `${window.location.origin}/manage?token=${booking.manage_token}` : null;

  const isManageLinkExpired = (booking: Booking) => {
    if (!booking.manage_token_expires_at) return false;
    return new Date(booking.manage_token_expires_at).getTime() <= Date.now();
  };

  const handleCopyManageLink = async (manageLink: string | null, manageExpired: boolean) => {
    if (!manageLink) {
      toast.error('No manage link available.');
      return;
    }
    if (manageExpired) {
      toast.error('Manage link has expired.');
      return;
    }
    try {
      await navigator.clipboard.writeText(manageLink);
      toast.success('Manage link copied.');
    } catch {
      toast.error('Unable to copy manage link.');
    }
  };

  const handleQuickStatusUpdate = async (booking: Booking, next: BookingStatus) => {
    if (booking.status === 'completed') {
      toast.error('Completed requests cannot be changed from quick actions.');
      return;
    }
    if (booking.status === 'cancelled') {
      toast.error('Cancelled requests cannot be changed from quick actions.');
      return;
    }
    if (next === booking.status) {
      toast.error('This request is already in that status.');
      return;
    }
    if (next === 'confirmed' && !booking.final_price_approved) {
      toast.error('Final service total must be approved before confirming.');
      return;
    }
    if (next === 'in_progress' && booking.status !== 'confirmed') {
      toast.error('Mark as confirmed before moving to in progress.');
      return;
    }
    if (next === 'completed' && booking.status !== 'in_progress') {
      toast.error('Mark as in progress before completing.');
      return;
    }

    const expiresAt = next === 'completed' ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : null;
    const { error } = await supabase
      .from('bookings')
      .update({ status: next, manage_token_expires_at: expiresAt })
      .eq('id', booking.id);

    if (error) {
      console.error(error);
      toast.error('Unable to update status.');
      return;
    }

    toast.success('Status updated.');
    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, status: next, manage_token_expires_at: expiresAt } : b))
    );
    await loadBookings();
    await loadSummary();
  };

  const parseStructuredNotes = (raw: string | null | undefined) => {
    const lines = (raw ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    let preferredContact = '';
    let homeAccess = '';
    let addOns = '';
    const remaining: string[] = [];

    for (const line of lines) {
      if (/^Preferred contact method\s*:/i.test(line)) {
        preferredContact = line.replace(/^Preferred contact method\s*:\s*/i, '').trim();
        continue;
      }
      if (/^Home access\s*:/i.test(line)) {
        homeAccess = line.replace(/^Home access\s*:\s*/i, '').trim();
        continue;
      }
      if (/^Add-?ons requested\s*:/i.test(line)) {
        addOns = line.replace(/^Add-?ons requested\s*:\s*/i, '').trim();
        continue;
      }
      if (/^Add-?ons\s*:/i.test(line)) {
        addOns = line.replace(/^Add-?ons\s*:\s*/i, '').trim();
        continue;
      }
      remaining.push(line);
    }

    return {
      preferredContact,
      homeAccess,
      addOns,
      remainingText: remaining.join('\n')
    };
  };

  const getStageLabel = (booking: Booking) => {
    if (booking.status === 'cancelled') return 'cancelled';
    if (booking.status === 'completed') return 'completed';
    if (booking.status === 'in_progress') return 'in progress';
    if (booking.approval_requested_at && booking.final_price_approved !== true) return 'awaiting approval';
    if (booking.status === 'confirmed') return 'confirmed';
    if (booking.onsite_eval_date) return 'onsite evaluation';
    return 'request received';
  };

  const getStagePillClass = (booking: Booking) => {
    const label = getStageLabel(booking);
    if (label === 'cancelled') return 'bg-rose-100 text-rose-700';
    if (label === 'completed') return 'bg-green-100 text-green-800';
    return 'bg-blue-100 text-blue-800';
  };

  const parseFinalPriceInput = (raw: string): { value: number | null; error: string | null } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { value: null, error: 'Enter a final service total.' };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      return { value: null, error: 'Enter a valid number.' };
    }
    if (parsed < 0) {
      return { value: null, error: 'Final service total cannot be negative.' };
    }
    return { value: parsed, error: null };
  };

  const getOnsiteRequiredEffective = (booking: Booking) => {
    const hasPriorBooking = hasPriorBookingById[booking.id];
    const defaultOnsiteRequired =
      booking.is_recurring ? false : hasPriorBooking === null || hasPriorBooking === undefined ? true : !hasPriorBooking;
    return booking.onsite_eval_required ?? defaultOnsiteRequired;
  };

  const getNextStep = (booking: Booking) => {
    if (booking.status === 'cancelled') return 'Next step: Request cancelled.';
    if (booking.status === 'completed') return 'Next step: Completed.';
    if (booking.status === 'in_progress') return 'Next step: Mark completed when finished.';

    // Service total approval requested but not signed yet.
    if (booking.approval_requested_at && booking.final_price_approved !== true) {
      return 'Next step: Waiting for customer approval.';
    }

    // If the customer approved the service total but the request isn't marked confirmed yet.
    if (booking.final_price_approved === true && booking.status !== 'confirmed') {
      return 'Next step: Mark confirmed to lock the appointment.';
    }

    // Confirmed but not started.
    if (booking.status === 'confirmed') {
      return 'Next step: Perform cleaning during the scheduled window.';
    }

    const onsiteRequiredEffective = getOnsiteRequiredEffective(booking);

    if (onsiteRequiredEffective) {
      if (!booking.onsite_eval_date) return 'Next step: Schedule onsite evaluation.';
      return 'Next step: Complete onsite evaluation, then set the final service total.';
    }
    return 'Next step: Set the final service total and send approval.';
  };

  const getNextQuickAction = (booking: Booking): QuickAction | null => {
    if (booking.status === 'completed' || booking.status === 'cancelled') return null;

    if (booking.status === 'new') {
      if (booking.approval_requested_at && booking.final_price_approved !== true) {
        return null;
      }

      if (booking.final_price_approved === true) {
        return { kind: 'status', label: 'Confirm', next: 'confirmed', title: 'Mark as confirmed' };
      }

      const onsiteRequiredEffective = getOnsiteRequiredEffective(booking);

      if (onsiteRequiredEffective && !booking.onsite_eval_date) {
        return {
          kind: 'details',
          label: 'Schedule onsite eval',
          title: 'Open request and jump to onsite scheduling',
          focus: 'onsite'
        };
      }
      return {
        kind: 'details',
        label: 'Set service total',
        title: 'Open request and jump to the service total section',
        focus: 'serviceTotal'
      };
    }

    if (booking.status === 'in_progress') {
      return { kind: 'status', label: 'Complete', next: 'completed', title: 'Mark as completed' };
    }
    if (booking.status === 'confirmed') {
      return { kind: 'status', label: 'In progress', next: 'in_progress', title: 'Mark as in progress' };
    }
    return null;
  };

  const handleNextQuickAction = async (booking: Booking, action: QuickAction) => {
    if (action.kind === 'status') {
      await handleQuickStatusUpdate(booking, action.next);
      return;
    }
    if (action.focus === 'onsite') {
      setQuickOnsiteBooking(booking);
      setQuickOnsiteDate(booking.onsite_eval_date ?? '');
      setQuickOnsiteTimeWindow(booking.onsite_eval_time_window ?? '');
      return;
    }
    setQuickServiceTotalBooking(booking);
    setQuickFinalPrice(booking.final_price != null ? String(booking.final_price) : '');
  };

  const handleQuickOnsiteSave = async () => {
    if (!quickOnsiteBooking) return;
    if (!quickOnsiteDate) {
      toast.error('Select an onsite evaluation date.');
      return;
    }
    if (!quickOnsiteTimeWindow) {
      toast.error('Select an onsite evaluation time window.');
      return;
    }
    if (quickOnsiteBooking.date && quickOnsiteDate >= quickOnsiteBooking.date) {
      toast.error('Onsite evaluation must be before the cleaning date.');
      return;
    }

    setQuickSaving(true);
    const { error } = await supabase
      .from('bookings')
      .update({ onsite_eval_date: quickOnsiteDate, onsite_eval_time_window: quickOnsiteTimeWindow })
      .eq('id', quickOnsiteBooking.id);

    if (error) {
      console.error(error);
      toast.error('Unable to save onsite evaluation.');
      setQuickSaving(false);
      return;
    }

    toast.success('Onsite evaluation saved.');
    setQuickOnsiteBooking(null);
    setQuickOnsiteDate('');
    setQuickOnsiteTimeWindow('');
    setQuickSaving(false);
    await loadBookings();
    await loadSummary();
  };

  const handleQuickFinalPriceSave = async () => {
    if (!quickServiceTotalBooking) return;
    const { value, error: validationError } = parseFinalPriceInput(quickFinalPrice);
    if (validationError || value == null) {
      toast.error(validationError ?? 'Enter a valid number.');
      return;
    }

    setQuickSaving(true);
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ final_price: value })
      .eq('id', quickServiceTotalBooking.id);
    if (updateError) {
      console.error(updateError);
      toast.error('Unable to save the final service total.');
      setQuickSaving(false);
      return;
    }
    toast.success('Final service total saved.');
    setQuickSaving(false);
    await loadBookings();
    await loadSummary();
  };

  const handleQuickSaveAndSendApproval = async () => {
    if (!quickServiceTotalBooking) return;
    const onsiteRequiredEffective = getOnsiteRequiredEffective(quickServiceTotalBooking);
    if (
      onsiteRequiredEffective &&
      (!quickServiceTotalBooking.onsite_eval_date || !quickServiceTotalBooking.onsite_eval_time_window)
    ) {
      toast.error('Schedule onsite evaluation before requesting approval.');
      return;
    }

    const { value, error: validationError } = parseFinalPriceInput(quickFinalPrice);
    if (validationError || value == null) {
      toast.error(validationError ?? 'Enter a valid service total first.');
      return;
    }

    setQuickSendingApproval(true);
    const { error: priceError } = await supabase
      .from('bookings')
      .update({ final_price: value })
      .eq('id', quickServiceTotalBooking.id);
    if (priceError) {
      console.error(priceError);
      toast.error('Unable to save the final service total.');
      setQuickSendingApproval(false);
      return;
    }

    const { data, error: invokeError } = await supabase.functions.invoke('send-booking-email', {
      body: { action: 'request-approval', booking_id: quickServiceTotalBooking.id }
    });

    if (invokeError || !data?.ok) {
      const contextBody = (invokeError as any)?.context?.body;
      const parsed =
        typeof contextBody === 'string'
          ? (() => {
              try {
                return JSON.parse(contextBody);
              } catch {
                return null;
              }
            })()
          : contextBody && typeof contextBody === 'object'
            ? contextBody
            : null;
      toast.error(
        (data as any)?.error ??
          (parsed as any)?.error ??
          (invokeError as any)?.message ??
          'Unable to send approval email.'
      );
      setQuickSendingApproval(false);
      return;
    }

    const approvalTimestamp = new Date().toISOString();
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ approval_requested_at: approvalTimestamp })
      .eq('id', quickServiceTotalBooking.id);

    if (updateError) {
      toast.error('Approval email sent, but status could not be updated.');
    } else {
      toast.success('Approval email sent.');
    }

    setQuickServiceTotalBooking(null);
    setQuickFinalPrice('');
    setQuickSendingApproval(false);
    await loadBookings();
    await loadSummary();
  };

  const resetAll = () => {
    setStage('all');
    setStatus('all');
    setServiceType('all');
    setStartDate('');
    setEndDate('');
    setSearch('');
    setFiltersOpen(false);
    setExpandedId(null);
  };

  const applyBaseFilters = (query: any) => {
    let q = query;
    if (serviceType !== 'all') {
      q = q.eq('service_type', serviceType);
    }
    if (startDate) {
      q = q.gte('date', startDate);
    }
    if (endDate) {
      q = q.lte('date', endDate);
    }
    if (search.trim()) {
      const term = search.trim();
      q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
    }
    return q;
  };

  const applyStageFilter = (query: any) => {
    let q = query;
    if (stage === 'request_received') {
      q = q.eq('status', 'new').is('onsite_eval_date', null).is('approval_requested_at', null);
    } else if (stage === 'onsite_evaluation') {
      q = q.eq('status', 'new').not('onsite_eval_date', 'is', null).is('approval_requested_at', null);
    } else if (stage === 'awaiting_approval') {
      // Treat NULL as "not approved" (older rows may not have this set explicitly).
      q = q.not('approval_requested_at', 'is', null).or('final_price_approved.is.null,final_price_approved.eq.false');
    } else if (stage === 'confirmed') {
      // Confirmed, excluding "awaiting approval" requests.
      q = q.eq('status', 'confirmed').or('approval_requested_at.is.null,final_price_approved.eq.true');
    } else if (stage === 'in_progress') {
      q = q.eq('status', 'in_progress');
    } else if (stage === 'completed') {
      q = q.eq('status', 'completed');
    } else if (stage === 'cancelled') {
      q = q.eq('status', 'cancelled');
    }
    return q;
  };

  const loadSummary = async () => {
    setSummaryLoading(true);
    try {
      const base = () => applyBaseFilters(supabase.from('bookings').select('id', { count: 'exact', head: true }));

      const queries = await Promise.all([
        base().eq('status', 'new').is('onsite_eval_date', null).is('approval_requested_at', null),
        base().eq('status', 'new').not('onsite_eval_date', 'is', null).is('approval_requested_at', null),
        base().not('approval_requested_at', 'is', null).or('final_price_approved.is.null,final_price_approved.eq.false'),
        base().eq('status', 'confirmed').or('approval_requested_at.is.null,final_price_approved.eq.true'),
        base().eq('status', 'in_progress'),
        base().eq('status', 'completed'),
        base().eq('status', 'cancelled')
      ]);

      const [receivedRes, onsiteRes, awaitingRes, confirmedRes, inProgressRes, completedRes, cancelledRes] = queries as any[];

      setSummaryCounts({
        requestReceived: receivedRes.count ?? 0,
        onsiteEvaluation: onsiteRes.count ?? 0,
        awaitingApproval: awaitingRes.count ?? 0,
        confirmed: confirmedRes.count ?? 0,
        inProgress: inProgressRes.count ?? 0,
        completed: completedRes.count ?? 0,
        cancelled: cancelledRes.count ?? 0
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const loadBookings = async () => {
    setLoading(true);
    let query = supabase
      .from('bookings')
      .select('*', { count: 'exact' })
      .order('date', { ascending: true });

    query = applyBaseFilters(query);

    if (stage === 'all') {
      if (status !== 'all') {
        query = query.eq('status', status);
      }
    } else {
      query = applyStageFilter(query);
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, error, count } = await query.range(from, to);

    if (error) {
      const errorCode = typeof (error as any)?.code === 'string' ? (error as any).code : '';
      const errorMessage = typeof error.message === 'string' ? error.message.toLowerCase() : '';
      const isRangeError =
        errorCode === 'PGRST103' ||
        errorMessage.includes('requested range') ||
        errorMessage.includes('range not satisfiable');

      if (isRangeError && page > 1) {
        setPage(1);
        setLoading(false);
        return;
      }

      console.error(error);
      toast.error('Unable to load requests.');
      setLoading(false);
      return;
    }

    const rows = ((data as Booking[]) || []).filter(Boolean);
    setBookings(rows);
    setTotalCount(count ?? 0);

    if (!rows.length) {
      setHasPriorBookingById({});
      setLoading(false);
      return;
    }

    const uniqueEmails = Array.from(new Set(rows.map((booking) => booking.email).filter(Boolean)));
    const emailPriorMapEntries = await Promise.all(
      uniqueEmails.map(async (email) => {
        const { count: emailCount, error: emailError } = await supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('email', email);

        if (emailError) {
          console.error(emailError);
          return [email, null] as const;
        }
        return [email, (emailCount ?? 0) > 1] as const;
      })
    );

    const emailPriorMap = Object.fromEntries(emailPriorMapEntries) as Record<string, boolean | null>;
    const perBookingMap = Object.fromEntries(
      rows.map((booking) => [booking.id, emailPriorMap[booking.email] ?? null])
    ) as Record<string, boolean | null>;
    setHasPriorBookingById(perBookingMap);
    setLoading(false);
  };

  useEffect(() => {
    const filterKey = [status, stage, serviceType, startDate, endDate, search, pageSize].join('|');
    const filtersChanged = prevFilterKeyRef.current !== '' && prevFilterKeyRef.current !== filterKey;
    prevFilterKeyRef.current = filterKey;

    // If filters changed while user is on a later page, move to page 1 first.
    // This prevents a transient out-of-range request and false error toast.
    if (filtersChanged && page > 1) {
      setPage(1);
      return;
    }

    loadBookings();
  }, [status, stage, serviceType, startDate, endDate, search, page, pageSize]);

  useEffect(() => {
    if (!shouldScrollListRef.current) return;
    // Wait for pagination state + list render to settle before scrolling.
    requestAnimationFrame(() => {
      scrollToResultsTop();
      shouldScrollListRef.current = false;
    });
  }, [page, pageSize]);

  useEffect(() => {
    loadSummary();
  }, [serviceType, startDate, endDate, search]);

  return (
    <div className="min-h-screen w-full max-w-full bg-gradient-to-b from-slate-100/70 to-white">
      <DashboardHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl text-ink">Requests</h1>
            <p className="text-sm text-slate-600">{filteredCount} matching requests</p>
          </div>
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link to="/dashboard/new" className="button w-full sm:w-auto">
              New request
            </Link>
            <button
              className="button-outline w-full sm:w-auto"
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
            <button className="button-outline w-full sm:w-auto" onClick={loadBookings}>
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 flex min-w-0 flex-wrap gap-2">
          {(
            [
              { key: 'request_received', label: 'Request received', count: summaryCounts.requestReceived },
              { key: 'onsite_evaluation', label: 'Onsite evaluation', count: summaryCounts.onsiteEvaluation },
              { key: 'awaiting_approval', label: 'Awaiting approval', count: summaryCounts.awaitingApproval },
              { key: 'confirmed', label: 'Confirmed', count: summaryCounts.confirmed },
              { key: 'in_progress', label: 'In progress', count: summaryCounts.inProgress },
              { key: 'completed', label: 'Completed', count: summaryCounts.completed },
              { key: 'cancelled', label: 'Cancelled', count: summaryCounts.cancelled }
            ] as Array<{ key: StageFilter; label: string; count: number }>
          ).map((chip) => {
            const active = stage === chip.key;
            const completedChip = chip.key === 'completed';
            const cancelledChip = chip.key === 'cancelled';
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  const wasActive = stage === chip.key;
                  if (wasActive) {
                    applyStageSelection('all');
                    return;
                  }
                  applyStageSelection(chip.key);
                }}
                className={`dashboard-stage-chip inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? completedChip
                      ? 'border-green-300 bg-green-100 text-green-800'
                      : cancelledChip
                        ? 'border-rose-300 bg-rose-100 text-rose-700'
                      : 'border-brand-700 bg-brand-700 text-white'
                    : completedChip
                      ? 'border-green-200 bg-white text-green-700 hover:bg-green-50'
                      : cancelledChip
                        ? 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-brand-200'
                }`}
                disabled={summaryLoading}
                title={summaryLoading ? 'Loading…' : `Filter: ${chip.label}`}
              >
                <span className="shrink-0 tabular-nums">{chip.count}</span>
                <span className="min-w-0 break-words [overflow-wrap:anywhere]">{chip.label}</span>
              </button>
            );
          })}

          {stage !== 'all' ? (
            <button
              type="button"
              className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              onClick={() => {
                setStage('all');
                setStatus('all');
              }}
            >
              Clear quick filter
            </button>
          ) : null}
        </div>

        <Reveal className="relative z-50">
          <section
            ref={filtersSectionRef}
            className="dashboard-filters-card relative z-30 mt-6 overflow-hidden rounded-[28px] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50/80 to-brand-50/40 p-3 shadow-[0_18px_45px_rgba(15,23,42,0.08)] md:p-5"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-brand-100/40 via-transparent to-emerald-100/30" />
            <div className="relative">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500 shadow-sm">
                    <span className="inline-flex h-2 w-2 rounded-full bg-brand-500" />
                    Filters
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <p className="text-lg font-semibold text-ink">Refine the booking queue</p>
                    <span className="inline-flex items-center rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {hasActiveFilters ? `${activeFilterParts.length} active` : 'All requests'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    Narrow requests by workflow stage, service type, dates, or customer search.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="hidden h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 lg:inline-flex"
                    onClick={resetAll}
                  >
                    Reset all
                  </button>
                  <button
                    type="button"
                    className="group inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99]"
                    onClick={() => setFiltersOpen((prev) => !prev)}
                    aria-expanded={filtersOpen}
                    aria-controls="dashboard-filters-panel"
                  >
                    {filtersOpen ? 'Collapse filters' : 'Expand filters'}
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 transition-transform duration-200 ease-out"
                      style={{ transform: filtersOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M6 9L12 15L18 9"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Stage view</p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {stage !== 'all' ? formatStageLabel(stage) : status !== 'all' ? formatStatusLabel(status) : 'All stages'}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Service</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{serviceType !== 'all' ? serviceType : 'All services'}</p>
                </div>
                <div className="rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Search</p>
                  <p className="mt-1 truncate text-sm font-semibold text-ink">{search.trim() || 'No search term'}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white/80 p-3 md:p-4">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Active filters</p>
                  <button
                    type="button"
                    className="ml-auto text-xs font-semibold text-slate-600 underline-offset-4 hover:underline lg:hidden"
                    onClick={resetAll}
                  >
                    Reset all
                  </button>
                </div>

                {hasActiveFilters ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {stage !== 'all' ? (
                      <button
                        type="button"
                        className="inline-flex min-w-0 max-w-full items-center gap-2 whitespace-normal rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-left text-xs font-semibold text-brand-800 transition hover:bg-brand-100"
                        onClick={() => {
                          setStage('all');
                          setStatus('all');
                        }}
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                          Stage: {formatStageLabel(stage)}
                        </span>
                        <span aria-hidden="true">×</span>
                      </button>
                    ) : null}

                    {stage === 'all' && status !== 'all' ? (
                      <button
                        type="button"
                        className="inline-flex min-w-0 max-w-full items-center gap-2 whitespace-normal rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        onClick={() => setStatus('all')}
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                          Status: {formatStatusLabel(status)}
                        </span>
                        <span aria-hidden="true">×</span>
                      </button>
                    ) : null}

                    {serviceType !== 'all' ? (
                      <button
                        type="button"
                        className="inline-flex min-w-0 max-w-full items-center gap-2 whitespace-normal rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-left text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                        onClick={() => setServiceType('all')}
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">Service: {serviceType}</span>
                        <span aria-hidden="true">×</span>
                      </button>
                    ) : null}

                    {startDate || endDate ? (
                      <button
                        type="button"
                        className="inline-flex min-w-0 max-w-full items-center gap-2 whitespace-normal rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-left text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                        onClick={() => {
                          setStartDate('');
                          setEndDate('');
                        }}
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                          Date range: {startDate ? formatShortDate(startDate) : 'Any'} to{' '}
                          {endDate ? formatShortDate(endDate) : 'Any'}
                        </span>
                        <span aria-hidden="true">×</span>
                      </button>
                    ) : null}

                    {search.trim() ? (
                      <button
                        type="button"
                        className="inline-flex min-w-0 max-w-full items-center gap-2 whitespace-normal rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        onClick={() => setSearch('')}
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">Search: {search.trim()}</span>
                        <span aria-hidden="true">×</span>
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">No filters applied. All current requests are visible.</p>
                )}
              </div>

              <div
                id="dashboard-filters-panel"
                className={`transition-[max-height,opacity,margin] duration-300 ease-out ${
                  filtersOpen
                    ? 'mt-4 max-h-[1000px] opacity-100 pointer-events-auto overflow-visible'
                    : 'mt-0 max-h-0 opacity-0 pointer-events-none overflow-hidden'
                }`}
                aria-hidden={!filtersOpen}
              >
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm md:p-4">
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-5">
                    <div className="min-w-0 w-full flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
                      <label className="label h-5 text-slate-600">Stage</label>
                      <select
                        className="input select-input mt-1"
                        value={stage}
                        onChange={(e) => {
                          applyStageSelection(e.target.value as StageFilter);
                        }}
                      >
                        {stageFilterOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="min-w-0 w-full flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
                      <label className="label h-5 text-slate-600">Service</label>
                      <select className="input select-input mt-1" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                        {serviceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="min-w-0 w-full flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3 lg:col-span-2 xl:col-span-2">
                      <label className="label h-5 text-slate-600">Date range</label>
                      <div className="mt-2 grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="min-w-0 w-full flex-1">
                          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                            From
                          </label>
                          <DatePicker
                            value={startDate}
                            maxDate={startDateBound}
                            onChange={(value) => {
                              setStartDate(value);
                              if (endDate && value && endDate < value) {
                                setEndDate(value);
                              }
                            }}
                          />
                        </div>
                        <div className="min-w-0 w-full flex-1">
                          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                            To
                          </label>
                          <DatePicker value={endDate} minDate={endDateBound} onChange={setEndDate} />
                        </div>
                      </div>
                    </div>
                    <div className="min-w-0 w-full flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
                      <label className="label h-5 text-slate-600">Search</label>
                      <input
                        className="input mt-1 w-full max-w-full"
                        placeholder="Name or email"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex min-w-0 w-full flex-col items-stretch gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-600">
                      {hasActiveFilters ? 'Filters are narrowing the visible requests.' : 'Use filters to focus on the requests that need attention first.'}
                    </p>
                    <button
                      type="button"
                      className="button-outline h-10 w-full shrink-0 px-4 text-sm sm:w-auto"
                      onClick={resetAll}
                    >
                      Clear all
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal delay={120}>
        <section className="mt-6 space-y-4 lg:space-y-3">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: Math.min(6, pageSize) }).map((_, idx) => (
                <div key={idx} className="card w-full overflow-hidden p-0">
                  <div className="animate-pulse px-4 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="h-4 w-44 rounded bg-slate-200" />
                        <div className="mt-3 flex flex-wrap gap-2">
                          <div className="h-7 w-40 rounded-full bg-slate-200" />
                          <div className="h-7 w-28 rounded-full bg-slate-200" />
                          <div className="h-7 w-32 rounded-full bg-slate-200" />
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <div className="h-6 w-24 rounded-full bg-slate-200" />
                          <div className="h-3 w-44 rounded bg-slate-200" />
                          <div className="h-3 w-32 rounded bg-slate-200" />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <div className="hidden h-9 w-56 rounded-xl bg-slate-200 md:block" />
                        <div className="h-7 w-28 rounded-full bg-slate-200" />
                        <div className="h-9 w-9 rounded-xl bg-slate-200" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="card p-7">
              <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 18a8 8 0 1 1 6.3-3.1l4 4" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.3 14.9 3.7 3.7" />
                  </svg>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-ink">No requests found</h2>
                <p className="mt-2 text-sm text-slate-600">
                  {hasActiveFilters ? (
                    <span className="inline-flex w-full flex-col items-center gap-2">
                      <span>Nothing matches your current filters.</span>
                      <span className="w-full max-w-xl rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          Active Filters
                        </span>
                        <span className="block space-y-1">
                          {activeFilterParts.map((part) => (
                            <span key={part} className="block break-words font-medium text-slate-700 [overflow-wrap:anywhere]">
                              • {part}
                            </span>
                          ))}
                        </span>
                      </span>
                    </span>
                  ) : (
                    'There are no requests to show right now.'
                  )}
                </p>
                {hasActiveFilters ? (
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button type="button" className="button" onClick={resetAll}>
                      Clear filters
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            bookings.map((booking, index) => {
              const notesParsed = parseStructuredNotes(booking.notes);
              const petSummary =
                booking.has_pets === null || booking.has_pets === undefined
                  ? '—'
                  : booking.has_pets
                    ? [
                        booking.pet_dogs ? `${booking.pet_dogs} dog${booking.pet_dogs === 1 ? '' : 's'}` : null,
                        booking.pet_cats ? `${booking.pet_cats} cat${booking.pet_cats === 1 ? '' : 's'}` : null,
                        booking.pet_other
                          ? `${booking.pet_other} ${booking.pet_other_details ? booking.pet_other_details : 'other'}`
                          : null
                      ]
                        .filter(Boolean)
                        .join(', ') || '—'
                    : 'No';

              const stageLabel = getStageLabel(booking);
              const expanded = expandedId === booking.id;

              const mapsQuery = `${booking.address}, ${booking.city}, ${booking.state} ${booking.zip}`;
              const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
              const manageLink = getManageLink(booking);
              const manageExpired = isManageLinkExpired(booking);
              const isTerminal = booking.status === 'completed' || booking.status === 'cancelled';
              const nextQuickAction = getNextQuickAction(booking);
              const notesExpanded = !!expandedNotes[booking.id];
              const nextStep = getNextStep(booking);
              const priceLabel = booking.final_price
                ? `Total: $${booking.final_price}`
                : 'Service total: —';

              return (
                <div
                  key={booking.id}
                  className="card dashboard-row w-full overflow-hidden p-0 text-left"
                  style={{ animationDelay: `${Math.min(index, 20) * 20}ms` }}
                >
                  <div className="w-full px-4 py-3 transition hover:bg-slate-50">
                    {/* Mobile summary */}
                    <div className="md:hidden">
                      <button
                        type="button"
                        className="w-full min-w-0 text-left"
                        onClick={() => setExpandedId((prev) => (prev === booking.id ? null : booking.id))}
                        aria-expanded={expanded}
                        aria-controls={`booking-row-${booking.id}`}
                      >
                        <div className="flex min-w-0 items-start justify-between gap-3">
                          <p className="min-w-0 truncate text-base font-semibold leading-tight text-ink">
                            {booking.full_name}
                          </p>
                          <span className={`badge shrink-0 ${getStagePillClass(booking)}`}>{stageLabel}</span>
                        </div>

                        <div className="mt-2 flex min-w-0 items-center justify-between gap-3">
                          <span className="inline-flex min-w-0 max-w-full items-center rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                            <span className="min-w-0 break-words [overflow-wrap:anywhere]">{booking.service_type}</span>
                          </span>
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600">
                            <svg
                              viewBox="0 0 24 24"
                              className={`h-4 w-4 transition-transform duration-200 ease-out ${expanded ? 'rotate-180' : ''}`}
                              fill="none"
                              aria-hidden="true"
                            >
                              <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                        </div>

                        <div className="mt-2 min-w-0 text-xs text-slate-600">
                          <span className="break-words [overflow-wrap:anywhere]">
                            {formatShortDate(booking.date)} • {booking.time_window}
                          </span>
                        </div>
                        <div className="mt-1 min-w-0 text-xs font-semibold tabular-nums text-slate-700 break-words [overflow-wrap:anywhere]">
                          {priceLabel}
                        </div>
                        <div className="mt-2 min-w-0 text-[11px] leading-snug text-slate-500 break-words [overflow-wrap:anywhere]">
                          {nextStep}
                        </div>
                      </button>

                      <div className="mt-3 flex min-w-0 flex-col gap-2">
                        <div className="flex min-w-0 items-start gap-2 text-xs text-slate-600">
                          <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                          </svg>
                          <a
                            href={`mailto:${booking.email}`}
                            className="min-w-0 break-words [overflow-wrap:anywhere] underline-offset-2 hover:text-brand-700 hover:underline"
                            title="Email customer"
                          >
                            {booking.email}
                          </a>
                        </div>
                        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600">
                          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z"
                            />
                          </svg>
                          <a
                            href={`tel:${booking.phone}`}
                            className="min-w-0 break-words [overflow-wrap:anywhere] underline-offset-2 hover:text-brand-700 hover:underline"
                            title="Call customer"
                          >
                            {formatPhone(booking.phone)}
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Desktop summary (unchanged layout) */}
                    <div className="hidden md:flex w-full items-stretch gap-3">
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      onClick={() => setExpandedId((prev) => (prev === booking.id ? null : booking.id))}
                      aria-expanded={expanded}
                      aria-controls={`booking-row-${booking.id}`}
                    >
                      <div className="flex min-w-0 items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 items-start justify-between gap-3">
                            <p className="min-w-0 truncate text-base font-semibold leading-tight text-ink">
                              {booking.full_name}
                            </p>
                          </div>

                          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-1 font-semibold text-slate-700">
                              {booking.service_type}
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="whitespace-nowrap">
                              {formatShortDate(booking.date)} • {booking.time_window}
                            </span>
                          </div>

                          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <a
                              href={`mailto:${booking.email}`}
                              className="inline-flex min-w-0 items-center gap-1 rounded-full border border-slate-200/70 bg-white/70 px-2 py-0.5 font-medium text-slate-600 transition hover:border-brand-200 hover:text-brand-700"
                              onClick={(e) => e.stopPropagation()}
                              title="Email customer"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className="h-3 w-3 shrink-0"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                              </svg>
                              <span className="min-w-0 max-w-40 truncate">{booking.email}</span>
                            </a>
                            <a
                              href={`tel:${booking.phone}`}
                              className="inline-flex items-center gap-1 rounded-full border border-slate-200/70 bg-white/70 px-2 py-0.5 font-medium text-slate-600 transition hover:border-brand-200 hover:text-brand-700"
                              onClick={(e) => e.stopPropagation()}
                              title="Call customer"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                className="h-3 w-3 shrink-0"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z"
                                />
                              </svg>
                              <span className="whitespace-nowrap">{formatPhone(booking.phone)}</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-2">
                      <div className="hidden items-center gap-1 md:flex">
                        <span className="shrink-0 whitespace-nowrap pr-1 text-xs font-semibold tabular-nums text-slate-700">
                          {priceLabel}
                        </span>
                        <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden="true" />

                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                          onClick={() => navigate(`/dashboard/bookings/${booking.id}`)}
                          title="View request"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6.5h7m-7 5h7m-7 5h7" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 6.5h.01M6.5 11.5h.01M6.5 16.5h.01" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h16v16H4z" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border bg-white transition ${
                            !manageLink || manageExpired
                              ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                              : 'border-slate-200 text-slate-600 hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700'
                          }`}
                          onClick={() => void handleCopyManageLink(manageLink, manageExpired)}
                          title={
                            !manageLink
                              ? 'No manage link available'
                              : manageExpired
                                ? 'Manage link has expired'
                                : 'Copy manage link'
                          }
                          aria-disabled={!manageLink || manageExpired}
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h11v11H9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border bg-white transition ${
                            !booking.phone
                              ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                              : 'border-slate-200 text-slate-600 hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700'
                          }`}
                          onClick={async () => {
                            if (!booking.phone) return;
                            const phone = booking.phone;
                            const isSmall = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
                            if (isSmall) {
                              window.location.href = `sms:${phone}`;
                              return;
                            }
                            await navigator.clipboard.writeText(phone);
                            toast.success('Phone number copied.');
                          }}
                          title="Text customer"
                          disabled={!booking.phone}
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                          </svg>
                        </button>

                        <a
                          href={`mailto:${booking.email}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                          title="Email customer"
                        >
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                          </svg>
                        </a>

                        {!isTerminal && nextQuickAction ? (
                          <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                            onClick={() => void handleNextQuickAction(booking, nextQuickAction)}
                            title={nextQuickAction.title}
                          >
                            {nextQuickAction.label}
                          </button>
                        ) : null}
                      </div>

                      <div className="flex max-w-[220px] min-w-0 flex-col items-end gap-1">
                        <span className={`badge ${getStagePillClass(booking)}`}>{stageLabel}</span>
                        <span className="min-w-0 text-right text-[11px] leading-snug text-slate-500 break-words [overflow-wrap:anywhere]">
                          {nextStep}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="group inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700 active:scale-[0.97]"
                        onClick={() => setExpandedId((prev) => (prev === booking.id ? null : booking.id))}
                        title={expanded ? 'Collapse' : 'Expand'}
                        aria-expanded={expanded}
                        aria-controls={`booking-row-${booking.id}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className={`h-4 w-4 will-change-transform transition-transform duration-200 ease-out group-hover:translate-y-[1px] ${
                            expanded ? 'rotate-180' : ''
                          }`}
                          fill="none"
                          aria-hidden="true"
                        >
                          <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                    </div>
                  </div>

                  {expanded ? (
                    <div
                      id={`booking-row-${booking.id}`}
                      className="dash-slide-down border-t border-slate-100 bg-slate-50 px-4 py-4"
                    >
                      <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-lg md:p-4">
                      <div className="grid gap-3 text-sm text-slate-700 md:grid-cols-2">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
                          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                            <svg
                              viewBox="0 0 24 24"
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
                            </svg>
                            Location
                          </p>
                          <a
                            className="mt-2 block break-words text-sm font-semibold text-brand-700 underline-offset-2 hover:underline"
                            href={mapsHref}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {mapsQuery}
                          </a>
                          <p className="mt-3 text-[11px] text-slate-500">
                            Created: {new Date(booking.created_at).toLocaleString()}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
                          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                            <svg
                              viewBox="0 0 24 24"
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              aria-hidden="true"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                            </svg>
                            Notes
                          </p>
                          {(notesParsed.preferredContact || notesParsed.homeAccess || notesParsed.addOns) && (
                            <div className="mt-2 flex min-w-0 flex-wrap gap-2">
                              {notesParsed.preferredContact ? (
                                <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                                  Contact:{' '}
                                  <span className="min-w-0 break-words font-medium text-slate-600 [overflow-wrap:anywhere]">
                                    {notesParsed.preferredContact}
                                  </span>
                                </span>
                              ) : null}
                              {notesParsed.homeAccess ? (
                                <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                                  Access:{' '}
                                  <span className="min-w-0 break-words font-medium text-slate-600 [overflow-wrap:anywhere]">
                                    {notesParsed.homeAccess}
                                  </span>
                                </span>
                              ) : null}
                              {notesParsed.addOns ? (
                                <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                                  Add-ons:{' '}
                                  <span className="min-w-0 break-words font-medium text-slate-600 [overflow-wrap:anywhere]">
                                    {notesParsed.addOns}
                                  </span>
                                </span>
                              ) : null}
                            </div>
                          )}

                          <div className="mt-3">
                            {notesParsed.remainingText ? (
                              <>
                                <p
                                  className={`break-words text-sm text-slate-700 ${
                                    notesExpanded ? 'whitespace-pre-wrap' : 'overflow-hidden text-ellipsis whitespace-nowrap'
                                  }`}
                                >
                                  {notesExpanded ? notesParsed.remainingText : notesParsed.remainingText.replace(/\s+/g, ' ')}
                                </p>
                                <button
                                  type="button"
                                  className="mt-2 text-xs font-semibold text-brand-700 underline-offset-4 hover:underline"
                                  onClick={() => {
                                    setExpandedNotes((prev) => ({ ...prev, [booking.id]: !prev[booking.id] }));
                                  }}
                                >
                                  {notesExpanded ? 'Show less' : 'Show more'}
                                </button>
                              </>
                            ) : (
                              <p className="text-sm text-slate-600">No additional notes provided.</p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid gap-3 text-sm text-slate-700 md:grid-cols-3">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Home</p>
                          <div className="mt-3 grid grid-cols-3 gap-3">
                            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Beds
                              </p>
                              <p className="mt-1 text-base font-semibold tabular-nums text-ink">
                                {booking.bedrooms ?? '—'}
                              </p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Baths
                              </p>
                              <p className="mt-1 text-base font-semibold tabular-nums text-ink">
                                {booking.bathrooms ?? '—'}
                              </p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Sq ft
                              </p>
                              <p className="mt-1 text-base font-semibold tabular-nums text-ink">
                                {booking.square_feet ?? '—'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Pets</p>
                          {booking.has_pets ? (
                            <>
                              <div className="mt-3 grid grid-cols-3 gap-3">
                                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                    Dogs
                                  </p>
                                  <p className="mt-1 text-base font-semibold tabular-nums text-ink">
                                    {booking.pet_dogs ?? 0}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                    Cats
                                  </p>
                                  <p className="mt-1 text-base font-semibold tabular-nums text-ink">
                                    {booking.pet_cats ?? 0}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                    Other
                                  </p>
                                  <p className="mt-1 text-base font-semibold tabular-nums text-ink">
                                    {booking.pet_other ?? 0}
                                  </p>
                                </div>
                              </div>
                              {booking.pet_other_details ? (
                                <p className="mt-3 break-words text-xs font-medium text-slate-600">
                                  Other details: {booking.pet_other_details}
                                </p>
                              ) : null}
                            </>
                          ) : (
                            <div className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Pets
                              </p>
                              <p className="mt-1 text-base font-semibold text-ink">{petSummary}</p>
                            </div>
                          )}
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Actions</p>
                          <div className="mt-3">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                              Primary actions
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="button"
                                onClick={() => navigate(`/dashboard/bookings/${booking.id}`)}
                              >
                                Open request
                              </button>
                              <button
                                type="button"
                                className="button-outline"
                                onClick={() => void handleCopyManageLink(manageLink, manageExpired)}
                                aria-disabled={!manageLink || manageExpired}
                                title={
                                  !manageLink ? 'No manage link available' : manageExpired ? 'Manage link has expired' : 'Copy manage link'
                                }
                              >
                                Copy manage link
                              </button>
                              {!isTerminal && nextQuickAction ? (
                                <button
                                  type="button"
                                  className="button-outline"
                                  onClick={() => void handleNextQuickAction(booking, nextQuickAction)}
                                  title={nextQuickAction.title}
                                >
                                  {nextQuickAction.label}
                                </button>
                              ) : null}
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-3">
                              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                Quick actions
                              </p>
                              <div className="flex items-center gap-2">
                                <a
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                                  href={`mailto:${booking.email}`}
                                  title="Email customer"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    aria-hidden="true"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                                  </svg>
                                </a>

                                {booking.phone ? (
                                  <a
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                                    href={`sms:${booking.phone}`}
                                    title="Text customer"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      aria-hidden="true"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"
                                      />
                                    </svg>
                                  </a>
                                ) : (
                                  <button
                                    type="button"
                                    className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-300"
                                    title="No phone number on file"
                                    disabled
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="h-4 w-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      aria-hidden="true"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"
                                      />
                                    </svg>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-slate-50 hover:text-brand-700"
                                  onClick={() => setExpandedId(null)}
                                  title="Collapse"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    aria-hidden="true"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 15l6-6 6 6" />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
            </span>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">
                <label className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                  <span className="shrink-0">Per page</span>
                  <select
                    className="input select-input h-11 w-20 py-2 leading-5 text-center"
                    value={pageSize}
                    onChange={(e) => {
                      shouldScrollListRef.current = true;
                      setPageSize(Number(e.target.value));
                    }}
                  >
                    {[10, 25, 50].map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="shrink-0 text-xs text-slate-500">
                  Page {page} of {totalPages}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
                <button
                  className="button-outline w-full px-3 sm:w-auto disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                  onClick={() => {
                    shouldScrollListRef.current = true;
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  disabled={page === 1}
                >
                  Prev
                </button>
                <button
                  className="button-outline w-full px-3 sm:w-auto disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500"
                  onClick={() => {
                    shouldScrollListRef.current = true;
                    setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>
        </Reveal>
      </main>

      {quickOnsiteBooking ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Quick action</p>
                <h2 className="mt-1 text-xl font-semibold text-ink">Schedule onsite evaluation</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {quickOnsiteBooking.full_name} • {formatShortDate(quickOnsiteBooking.date)} • {quickOnsiteBooking.time_window}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                onClick={() => {
                  if (quickSaving) return;
                  setQuickOnsiteBooking(null);
                  setQuickOnsiteDate('');
                  setQuickOnsiteTimeWindow('');
                }}
                title="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Date</label>
                <DatePicker
                  value={quickOnsiteDate}
                  maxDate={
                    quickOnsiteBooking.date
                      ? new Date(new Date(`${quickOnsiteBooking.date}T00:00:00`).getTime() - 24 * 60 * 60 * 1000)
                      : undefined
                  }
                  onChange={(value) => {
                    setQuickOnsiteDate(value);
                    if (!value) setQuickOnsiteTimeWindow('');
                  }}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Time window</label>
                <select
                  className="input select-input h-11 w-full"
                  value={quickOnsiteTimeWindow}
                  onChange={(event) => setQuickOnsiteTimeWindow(event.target.value)}
                >
                  <option value="">Select time</option>
                  {timeWindows.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="button-outline h-10 px-4"
                onClick={() => {
                  if (quickSaving) return;
                  setQuickOnsiteBooking(null);
                  setQuickOnsiteDate('');
                  setQuickOnsiteTimeWindow('');
                }}
                disabled={quickSaving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleQuickOnsiteSave}
                disabled={quickSaving || !quickOnsiteDate || !quickOnsiteTimeWindow}
              >
                {quickSaving ? 'Saving…' : 'Save onsite evaluation'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {quickServiceTotalBooking ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Quick action</p>
                <h2 className="mt-1 text-xl font-semibold text-ink">Set service total</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {quickServiceTotalBooking.full_name} • {formatShortDate(quickServiceTotalBooking.date)} • {quickServiceTotalBooking.time_window}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                onClick={() => {
                  if (quickSaving || quickSendingApproval) return;
                  setQuickServiceTotalBooking(null);
                  setQuickFinalPrice('');
                }}
                title="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-5">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Service total</label>
              <input
                className="input h-11 w-full"
                type="number"
                min="0"
                step="1"
                placeholder="Enter service total"
                value={quickFinalPrice}
                onChange={(event) => setQuickFinalPrice(event.target.value)}
              />
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="button-outline h-10 px-4"
                onClick={() => {
                  if (quickSaving || quickSendingApproval) return;
                  setQuickServiceTotalBooking(null);
                  setQuickFinalPrice('');
                }}
                disabled={quickSaving || quickSendingApproval}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button-outline h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleQuickFinalPriceSave}
                disabled={quickSaving || quickSendingApproval}
              >
                {quickSaving ? 'Saving…' : 'Save total'}
              </button>
              <button
                type="button"
                className="button h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleQuickSaveAndSendApproval}
                disabled={quickSaving || quickSendingApproval}
              >
                {quickSendingApproval ? 'Sending…' : 'Save + send approval'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
  const formatStatusLabel = (value: 'all' | BookingStatus) => {
    if (value === 'all') return 'All';
    if (value === 'new') return 'New';
    if (value === 'confirmed') return 'Confirmed';
    if (value === 'in_progress') return 'In Progress';
    if (value === 'completed') return 'Completed';
    if (value === 'cancelled') return 'Cancelled';
    return value;
  };

  const formatStageLabel = (value: StageFilter) => {
    if (value === 'request_received') return 'Request Received';
    if (value === 'onsite_evaluation') return 'Onsite Evaluation';
    if (value === 'awaiting_approval') return 'Awaiting Approval';
    if (value === 'in_progress') return 'In Progress';
    if (value === 'completed') return 'Completed';
    if (value === 'cancelled') return 'Cancelled';
    if (value === 'confirmed') return 'Confirmed';
    return 'All';
  };
