import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DashboardHeader } from '../../components/DashboardHeader';
import { DatePicker } from '../../components/DatePicker';
import { supabase } from '../../lib/supabaseClient';
import type { Booking, BookingStatus } from '../../types';
import { formatShortDate } from '../../lib/dateFormat';
import { formatPhone } from '../../lib/formatPhone';

const serviceOptions = ['all', 'Standard Clean', 'Deep Clean', 'Move In/Out', 'Office Refresh'];
const stageFilterOptions: Array<{ value: StageFilter; label: string }> = [
  { value: 'all', label: 'All stages' },
  { value: 'request_received', label: 'Request Received' },
  { value: 'onsite_evaluation', label: 'Onsite Evaluation' },
  { value: 'awaiting_approval', label: 'Awaiting Approval' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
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

// ─── Helpers ───────────────────────────────────────────────────────────────────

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

const getStageStyle = (stageLabel: string) => {
  switch (stageLabel) {
    case 'request received':
      return {
        pill: 'bg-blue-50 text-blue-700 border border-blue-200',
        accent: 'border-l-blue-400',
        metricActive: 'bg-blue-600 text-white shadow-sm',
        metricInactive: 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50',
        metricDot: 'bg-blue-400',
      };
    case 'onsite evaluation':
      return {
        pill: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
        accent: 'border-l-cyan-400',
        metricActive: 'bg-cyan-600 text-white shadow-sm',
        metricInactive: 'bg-white text-cyan-700 border-cyan-200 hover:bg-cyan-50',
        metricDot: 'bg-cyan-400',
      };
    case 'awaiting approval':
      return {
        pill: 'bg-amber-50 text-amber-700 border border-amber-200',
        accent: 'border-l-amber-400',
        metricActive: 'bg-amber-500 text-white shadow-sm',
        metricInactive: 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50',
        metricDot: 'bg-amber-400',
      };
    case 'confirmed':
      return {
        pill: 'bg-brand-50 text-brand-700 border border-brand-200',
        accent: 'border-l-brand-700',
        metricActive: 'bg-brand-700 text-white shadow-sm',
        metricInactive: 'bg-white text-brand-700 border-brand-200 hover:bg-brand-50',
        metricDot: 'bg-brand-700',
      };
    case 'in progress':
      return {
        pill: 'bg-accent-500/10 text-[#3d6020] border border-accent-500/30',
        accent: 'border-l-accent-500',
        metricActive: 'bg-accent-500 text-white shadow-sm',
        metricInactive: 'bg-white text-[#3d6020] border-accent-500/40 hover:bg-accent-500/10',
        metricDot: 'bg-accent-500',
      };
    case 'completed':
      return {
        pill: 'bg-slate-100 text-slate-600 border border-slate-200',
        accent: 'border-l-slate-300',
        metricActive: 'bg-slate-700 text-white shadow-sm',
        metricInactive: 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
        metricDot: 'bg-slate-400',
      };
    case 'cancelled':
      return {
        pill: 'bg-rose-50 text-rose-600 border border-rose-200',
        accent: 'border-l-rose-300',
        metricActive: 'bg-rose-600 text-white shadow-sm',
        metricInactive: 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50',
        metricDot: 'bg-rose-400',
      };
    default:
      return {
        pill: 'bg-slate-100 text-slate-600 border border-slate-200',
        accent: 'border-l-slate-200',
        metricActive: 'bg-slate-900 text-white shadow-sm',
        metricInactive: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
        metricDot: 'bg-slate-300',
      };
  }
};

// ─── Component ────────────────────────────────────────────────────────────────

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
    cancelled: 0,
  });
  const prevFilterKeyRef = useRef('');
  const filtersSectionRef = useRef<HTMLElement | null>(null);
  const shouldScrollListRef = useRef(false);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / pageSize)), [totalCount, pageSize]);
  const startDateBound = useMemo(() => (endDate ? new Date(`${endDate}T00:00:00`) : undefined), [endDate]);
  const endDateBound = useMemo(() => (startDate ? new Date(`${startDate}T00:00:00`) : undefined), [startDate]);

  const hasActiveFilters = useMemo(() => {
    return (
      (stage !== 'request_received' && stage !== 'all') ||
      (stage === 'all' && status !== 'all') ||
      serviceType !== 'all' ||
      !!startDate ||
      !!endDate ||
      !!search.trim()
    );
  }, [stage, status, serviceType, startDate, endDate, search]);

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

    return { preferredContact, homeAccess, addOns, remainingText: remaining.join('\n') };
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

  const parseFinalPriceInput = (raw: string): { value: number | null; error: string | null } => {
    const trimmed = raw.trim();
    if (!trimmed) return { value: null, error: 'Enter a final service total.' };
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) return { value: null, error: 'Enter a valid number.' };
    if (parsed < 0) return { value: null, error: 'Final service total cannot be negative.' };
    return { value: parsed, error: null };
  };

  const getOnsiteRequiredEffective = (booking: Booking) => {
    const hasPriorBooking = hasPriorBookingById[booking.id];
    const defaultOnsiteRequired =
      booking.is_recurring
        ? false
        : hasPriorBooking === null || hasPriorBooking === undefined
          ? true
          : !hasPriorBooking;
    return booking.onsite_eval_required ?? defaultOnsiteRequired;
  };

  const getNextStep = (booking: Booking) => {
    if (booking.status === 'cancelled') return 'Request cancelled.';
    if (booking.status === 'completed') return 'Cleaning completed.';
    if (booking.status === 'in_progress') return 'Mark completed when finished.';
    if (booking.approval_requested_at && booking.final_price_approved !== true)
      return 'Waiting for customer approval.';
    if (booking.final_price_approved === true && booking.status !== 'confirmed')
      return 'Mark confirmed to lock the appointment.';
    if (booking.status === 'confirmed') return 'Perform cleaning during the scheduled window.';
    const onsiteRequiredEffective = getOnsiteRequiredEffective(booking);
    if (onsiteRequiredEffective) {
      if (!booking.onsite_eval_date) return 'Schedule onsite evaluation.';
      return 'Complete onsite eval, then set the final service total.';
    }
    return 'Set the final service total and send approval.';
  };

  const getNextQuickAction = (booking: Booking): QuickAction | null => {
    if (booking.status === 'completed' || booking.status === 'cancelled') return null;
    if (booking.status === 'new') {
      if (booking.approval_requested_at && booking.final_price_approved !== true) return null;
      if (booking.final_price_approved === true)
        return { kind: 'status', label: 'Confirm', next: 'confirmed', title: 'Mark as confirmed' };
      const onsiteRequiredEffective = getOnsiteRequiredEffective(booking);
      if (onsiteRequiredEffective && !booking.onsite_eval_date)
        return { kind: 'details', label: 'Schedule onsite', title: 'Schedule onsite evaluation', focus: 'onsite' };
      return { kind: 'details', label: 'Set service total', title: 'Set the final service total', focus: 'serviceTotal' };
    }
    if (booking.status === 'in_progress')
      return { kind: 'status', label: 'Complete', next: 'completed', title: 'Mark as completed' };
    if (booking.status === 'confirmed')
      return { kind: 'status', label: 'In progress', next: 'in_progress', title: 'Mark as in progress' };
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
    if (!quickOnsiteDate) { toast.error('Select an onsite evaluation date.'); return; }
    if (!quickOnsiteTimeWindow) { toast.error('Select an onsite evaluation time window.'); return; }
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
    if (validationError || value == null) { toast.error(validationError ?? 'Enter a valid number.'); return; }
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
    if (validationError || value == null) { toast.error(validationError ?? 'Enter a valid service total first.'); return; }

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
      body: { action: 'request-approval', booking_id: quickServiceTotalBooking.id },
    });

    if (invokeError || !data?.ok) {
      const contextBody = (invokeError as any)?.context?.body;
      const parsed =
        typeof contextBody === 'string'
          ? (() => { try { return JSON.parse(contextBody); } catch { return null; } })()
          : contextBody && typeof contextBody === 'object'
            ? contextBody
            : null;
      toast.error(
        (data as any)?.error ?? (parsed as any)?.error ?? (invokeError as any)?.message ?? 'Unable to send approval email.'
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
    if (serviceType !== 'all') q = q.eq('service_type', serviceType);
    if (startDate) q = q.gte('date', startDate);
    if (endDate) q = q.lte('date', endDate);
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
      q = q.not('approval_requested_at', 'is', null).or('final_price_approved.is.null,final_price_approved.eq.false');
    } else if (stage === 'confirmed') {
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
        base().eq('status', 'cancelled'),
      ]);
      const [receivedRes, onsiteRes, awaitingRes, confirmedRes, inProgressRes, completedRes, cancelledRes] = queries as any[];
      setSummaryCounts({
        requestReceived: receivedRes.count ?? 0,
        onsiteEvaluation: onsiteRes.count ?? 0,
        awaitingApproval: awaitingRes.count ?? 0,
        confirmed: confirmedRes.count ?? 0,
        inProgress: inProgressRes.count ?? 0,
        completed: completedRes.count ?? 0,
        cancelled: cancelledRes.count ?? 0,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const loadBookings = async () => {
    setLoading(true);
    let query = supabase.from('bookings').select('*', { count: 'exact' }).order('date', { ascending: true });
    query = applyBaseFilters(query);
    if (stage === 'all') {
      if (status !== 'all') query = query.eq('status', status);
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
      if (isRangeError && page > 1) { setPage(1); setLoading(false); return; }
      console.error(error);
      toast.error('Unable to load requests.');
      setLoading(false);
      return;
    }

    const rows = ((data as Booking[]) || []).filter(Boolean);
    setBookings(rows);
    setTotalCount(count ?? 0);

    if (!rows.length) { setHasPriorBookingById({}); setLoading(false); return; }

    const uniqueEmails = Array.from(new Set(rows.map((b) => b.email).filter(Boolean)));
    const emailPriorMapEntries = await Promise.all(
      uniqueEmails.map(async (email) => {
        const { count: emailCount, error: emailError } = await supabase
          .from('bookings')
          .select('id', { count: 'exact', head: true })
          .eq('email', email);
        if (emailError) { console.error(emailError); return [email, null] as const; }
        return [email, (emailCount ?? 0) > 1] as const;
      })
    );
    const emailPriorMap = Object.fromEntries(emailPriorMapEntries) as Record<string, boolean | null>;
    const perBookingMap = Object.fromEntries(
      rows.map((b) => [b.id, emailPriorMap[b.email] ?? null])
    ) as Record<string, boolean | null>;
    setHasPriorBookingById(perBookingMap);
    setLoading(false);
  };

  useEffect(() => {
    const filterKey = [status, stage, serviceType, startDate, endDate, search, pageSize].join('|');
    const filtersChanged = prevFilterKeyRef.current !== '' && prevFilterKeyRef.current !== filterKey;
    prevFilterKeyRef.current = filterKey;
    if (filtersChanged && page > 1) { setPage(1); return; }
    loadBookings();
  }, [status, stage, serviceType, startDate, endDate, search, page, pageSize]);

  useEffect(() => {
    if (!shouldScrollListRef.current) return;
    requestAnimationFrame(() => { scrollToResultsTop(); shouldScrollListRef.current = false; });
  }, [page, pageSize]);

  useEffect(() => { loadSummary(); }, [serviceType, startDate, endDate, search]);

  // ─── Metric card data ──────────────────────────────────────────────────────
  const metricCards = [
    { key: 'request_received' as StageFilter, stageLabel: 'request received', label: 'Received', count: summaryCounts.requestReceived },
    { key: 'onsite_evaluation' as StageFilter, stageLabel: 'onsite evaluation', label: 'Onsite Eval', count: summaryCounts.onsiteEvaluation },
    { key: 'awaiting_approval' as StageFilter, stageLabel: 'awaiting approval', label: 'Awaiting Approval', count: summaryCounts.awaitingApproval },
    { key: 'confirmed' as StageFilter, stageLabel: 'confirmed', label: 'Confirmed', count: summaryCounts.confirmed },
    { key: 'in_progress' as StageFilter, stageLabel: 'in progress', label: 'In Progress', count: summaryCounts.inProgress },
    { key: 'completed' as StageFilter, stageLabel: 'completed', label: 'Completed', count: summaryCounts.completed },
    { key: 'cancelled' as StageFilter, stageLabel: 'cancelled', label: 'Cancelled', count: summaryCounts.cancelled },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader />

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">

        {/* ── Page header ── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">Booking Requests</h1>
            <p className="mt-0.5 text-sm text-slate-500">{totalCount} total {totalCount === 1 ? 'request' : 'requests'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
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
              {generating ? 'Generating…' : 'Generate recurring'}
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              onClick={loadBookings}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.05 11a8 8 0 1 1 .27 2.4" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {/* ── Metric cards ── */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {metricCards.map((card) => {
            const style = getStageStyle(card.stageLabel);
            const active = stage === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => {
                  if (active) { applyStageSelection('all'); return; }
                  applyStageSelection(card.key);
                }}
                disabled={summaryLoading}
                title={`Filter: ${card.label}`}
                className={`group relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                  active ? style.metricActive : style.metricInactive
                } ${summaryLoading ? 'opacity-60' : 'cursor-pointer'}`}
              >
                <span className={`inline-block h-2 w-2 rounded-full ${active ? 'bg-white/60' : style.metricDot} mb-2`} />
                <span className={`block text-2xl font-bold tabular-nums leading-none ${active ? 'text-white' : ''}`}>
                  {summaryLoading ? '—' : card.count}
                </span>
                <span className={`mt-1.5 block text-[11px] font-semibold leading-snug ${active ? 'text-white/85' : 'opacity-80'}`}>
                  {card.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Filter bar ── */}
        <section ref={filtersSectionRef} className="mt-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="m21 21-4.35-4.35" />
                </svg>
                <input
                  className="input h-10 w-full pl-9 text-sm"
                  placeholder="Search by name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Stage */}
              <select
                className="input select-input h-10 min-w-0 text-sm sm:w-44"
                value={stage}
                onChange={(e) => applyStageSelection(e.target.value as StageFilter)}
              >
                {stageFilterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>

              {/* Service */}
              <select
                className="input select-input h-10 min-w-0 text-sm sm:w-40"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                {serviceOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt === 'all' ? 'All services' : opt}</option>
                ))}
              </select>

              {/* Expand dates */}
              <button
                type="button"
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition ${
                  filtersOpen || startDate || endDate
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
                onClick={() => setFiltersOpen((p) => !p)}
                aria-expanded={filtersOpen}
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                Dates
                {(startDate || endDate) && (
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-brand-700 text-[9px] font-bold text-white">1</span>
                )}
              </button>

              {/* Reset */}
              {hasActiveFilters && (
                <button
                  type="button"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                  onClick={resetAll}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Date range panel */}
            {filtersOpen && (
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">From</label>
                  <DatePicker
                    value={startDate}
                    maxDate={startDateBound}
                    onChange={(value) => {
                      setStartDate(value);
                      if (endDate && value && endDate < value) setEndDate(value);
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">To</label>
                  <DatePicker value={endDate} minDate={endDateBound} onChange={setEndDate} />
                </div>
              </div>
            )}

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {stage !== 'all' && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 transition hover:bg-brand-100"
                    onClick={() => { setStage('all'); setStatus('all'); }}
                  >
                    Stage: {formatStageLabel(stage)}
                    <span aria-hidden="true" className="text-accent-500">×</span>
                  </button>
                )}
                {stage === 'all' && status !== 'all' && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                    onClick={() => setStatus('all')}
                  >
                    Status: {formatStatusLabel(status)}
                    <span aria-hidden="true" className="text-slate-500">×</span>
                  </button>
                )}
                {serviceType !== 'all' && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 transition hover:bg-brand-100"
                    onClick={() => setServiceType('all')}
                  >
                    {serviceType}
                    <span aria-hidden="true" className="text-accent-500">×</span>
                  </button>
                )}
                {(startDate || endDate) && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                    onClick={() => { setStartDate(''); setEndDate(''); }}
                  >
                    {startDate ? formatShortDate(startDate) : 'Any'} – {endDate ? formatShortDate(endDate) : 'Any'}
                    <span aria-hidden="true" className="text-amber-500">×</span>
                  </button>
                )}
                {search.trim() && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    onClick={() => setSearch('')}
                  >
                    "{search.trim()}"
                    <span aria-hidden="true" className="text-slate-400">×</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ── Booking list ── */}
        <section className="mt-4 space-y-2">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: Math.min(5, pageSize) }).map((_, idx) => (
                <div key={idx} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-soft">
                  <div className="flex items-center gap-4 border-l-4 border-l-slate-200 px-5 py-4">
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-40 rounded bg-slate-200" />
                      <div className="flex gap-2">
                        <div className="h-5 w-28 rounded-full bg-slate-100" />
                        <div className="h-5 w-36 rounded-full bg-slate-100" />
                      </div>
                      <div className="h-3 w-52 rounded bg-slate-100" />
                    </div>
                    <div className="hidden items-center gap-2 md:flex">
                      <div className="h-6 w-24 rounded-full bg-slate-200" />
                      <div className="h-8 w-28 rounded-xl bg-slate-100" />
                      <div className="h-8 w-8 rounded-xl bg-slate-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/70 bg-white p-10 shadow-soft">
              <div className="mx-auto flex max-w-sm flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path strokeLinecap="round" d="m21 21-4.35-4.35" />
                  </svg>
                </div>
                <h2 className="mt-4 text-base font-semibold text-ink">No requests found</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  {hasActiveFilters
                    ? 'Nothing matches your current filters.'
                    : 'No booking requests yet.'}
                </p>
                {hasActiveFilters && (
                  <button type="button" className="button mt-5 px-5" onClick={resetAll}>
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            bookings.map((booking, index) => {
              const notesParsed = parseStructuredNotes(booking.notes);
              const stageLabel = getStageLabel(booking);
              const stageStyle = getStageStyle(stageLabel);
              const expanded = expandedId === booking.id;
              const mapsQuery = `${booking.address}, ${booking.city}, ${booking.state} ${booking.zip}`;
              const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
              const manageLink = getManageLink(booking);
              const manageExpired = isManageLinkExpired(booking);
              const isTerminal = booking.status === 'completed' || booking.status === 'cancelled';
              const nextQuickAction = getNextQuickAction(booking);
              const nextStep = getNextStep(booking);
              const priceLabel = booking.final_price != null ? `$${booking.final_price}` : null;

              return (
                <div
                  key={booking.id}
                  className="dashboard-row overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-soft"
                  style={{ animationDelay: `${Math.min(index, 20) * 20}ms` }}
                >
                  {/* ─ Row header ─ */}
                  <div className={`border-l-[3px] ${stageStyle.accent}`}>
                    <div className="px-4 py-3.5 sm:px-5">
                      {/* Mobile */}
                      <div className="md:hidden">
                        <button
                          type="button"
                          className="w-full text-left"
                          onClick={() => setExpandedId((p) => (p === booking.id ? null : booking.id))}
                          aria-expanded={expanded}
                        >
                          <div className="flex min-w-0 items-start justify-between gap-3">
                            <p className="min-w-0 truncate text-sm font-semibold text-ink">{booking.full_name}</p>
                            <span className={`badge shrink-0 text-[11px] ${stageStyle.pill}`}>{stageLabel}</span>
                          </div>
                          <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                              {booking.service_type}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatShortDate(booking.date)} · {booking.time_window}
                            </span>
                          </div>
                          {priceLabel && (
                            <p className="mt-1 text-xs font-semibold tabular-nums text-slate-700">Total: {priceLabel}</p>
                          )}
                          <p className="mt-1 text-[11px] leading-snug text-slate-500">{nextStep}</p>
                        </button>
                        <div className="mt-2.5 flex items-center gap-2">
                          <a href={`mailto:${booking.email}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-brand-700" title="Email">
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" /><path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" /></svg>
                          </a>
                          {booking.phone && (
                            <a href={`sms:${booking.phone}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-brand-700" title="Text">
                              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" /></svg>
                            </a>
                          )}
                          {!isTerminal && nextQuickAction && (
                            <button type="button" className="button-outline ml-auto h-8 px-3 text-xs" onClick={() => void handleNextQuickAction(booking, nextQuickAction)} title={nextQuickAction.title}>
                              {nextQuickAction.label}
                            </button>
                          )}
                          <button type="button" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500" onClick={() => setExpandedId((p) => (p === booking.id ? null : booking.id))} aria-expanded={expanded}>
                            <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} fill="none" aria-hidden="true">
                              <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      {/* Desktop */}
                      <div className="hidden md:flex md:min-w-0 md:items-center md:gap-4">
                        {/* Left: name + meta */}
                        <button
                          type="button"
                          className="min-w-0 flex-1 text-left"
                          onClick={() => setExpandedId((p) => (p === booking.id ? null : booking.id))}
                          aria-expanded={expanded}
                          aria-controls={`booking-detail-${booking.id}`}
                        >
                          <div className="flex min-w-0 items-baseline gap-2">
                            <p className="min-w-0 truncate text-sm font-semibold text-ink">{booking.full_name}</p>
                            {priceLabel && (
                              <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">{priceLabel}</span>
                            )}
                          </div>
                          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                              {booking.service_type}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatShortDate(booking.date)} · {booking.time_window}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-snug text-slate-400">{nextStep}</p>
                        </button>

                        {/* Right: stage + contact + actions */}
                        <div className="flex shrink-0 items-center gap-2">
                          <span className={`badge whitespace-nowrap text-[11px] ${stageStyle.pill}`}>{stageLabel}</span>

                          <span className="h-5 w-px bg-slate-200" aria-hidden="true" />

                          {/* Contact icons */}
                          <a
                            href={`mailto:${booking.email}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                            onClick={(e) => e.stopPropagation()}
                            title={`Email ${booking.email}`}
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                            </svg>
                          </a>
                          <button
                            type="button"
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border bg-white transition ${
                              !booking.phone
                                ? 'cursor-not-allowed border-slate-100 text-slate-300'
                                : 'border-slate-200 text-slate-500 hover:border-brand-200 hover:text-brand-700'
                            }`}
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (!booking.phone) return;
                              const isSmall = window.matchMedia('(max-width: 767px)').matches;
                              if (isSmall) { window.location.href = `sms:${booking.phone}`; return; }
                              await navigator.clipboard.writeText(booking.phone);
                              toast.success('Phone number copied.');
                            }}
                            title={booking.phone ? `Text / copy ${formatPhone(booking.phone)}` : 'No phone on file'}
                            disabled={!booking.phone}
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border bg-white transition ${
                              !manageLink || manageExpired
                                ? 'cursor-not-allowed border-slate-100 text-slate-300'
                                : 'border-slate-200 text-slate-500 hover:border-brand-200 hover:text-brand-700'
                            }`}
                            onClick={(e) => { e.stopPropagation(); void handleCopyManageLink(manageLink, manageExpired); }}
                            title={!manageLink ? 'No manage link' : manageExpired ? 'Manage link expired' : 'Copy manage link'}
                            aria-disabled={!manageLink || manageExpired}
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h11v11H9z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                            </svg>
                          </button>

                          <span className="h-5 w-px bg-slate-200" aria-hidden="true" />

                          {/* Next quick action */}
                          {!isTerminal && nextQuickAction ? (
                            <button
                              type="button"
                              className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                              onClick={(e) => { e.stopPropagation(); void handleNextQuickAction(booking, nextQuickAction); }}
                              title={nextQuickAction.title}
                            >
                              {nextQuickAction.label}
                            </button>
                          ) : (
                            <div className="w-24" />
                          )}

                          {/* Open detail */}
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/bookings/${booking.id}`); }}
                            title="Open full request"
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </button>

                          {/* Expand */}
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                            onClick={() => setExpandedId((p) => (p === booking.id ? null : booking.id))}
                            title={expanded ? 'Collapse' : 'Expand details'}
                            aria-expanded={expanded}
                            aria-controls={`booking-detail-${booking.id}`}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className={`h-4 w-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                              fill="none"
                              aria-hidden="true"
                            >
                              <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ─ Expanded detail ─ */}
                  {expanded && (
                    <div
                      id={`booking-detail-${booking.id}`}
                      className="dash-slide-down border-t border-slate-100 bg-slate-50/60 px-4 py-3.5 sm:px-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        {/* Info strip */}
                        <div className="flex min-w-0 flex-wrap items-start gap-x-5 gap-y-2 text-sm">
                          {/* Contact */}
                          <div className="flex min-w-0 flex-col gap-1">
                            <a
                              href={`mailto:${booking.email}`}
                              className="flex items-center gap-1.5 text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                            >
                              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                              </svg>
                              <span className="min-w-0 truncate">{booking.email}</span>
                            </a>
                            {booking.phone && (
                              <a
                                href={`tel:${booking.phone.replace(/\D/g, '')}`}
                                className="flex items-center gap-1.5 text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                              >
                                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.7 5.3c-.4 1.3-.1 3 .8 4.8 1.2 2.4 3.3 4.9 5.8 7.4 2.5 2.5 5 4.6 7.4 5.8 1.8.9 3.5 1.2 4.8.8.7-.2 1.1-1 1.3-1.7l.4-1.6a2 2 0 0 0-1.1-2.3l-2.5-1.1a2 2 0 0 0-2.5.8l-.6 1c-.3.5-.9.7-1.4.5-1.5-.6-3.3-2-5.4-4.1-2.1-2.1-3.5-3.9-4.1-5.4-.2-.5 0-1.1.5-1.4l1-.6a2 2 0 0 0 .8-2.5L6.8 3.9A2 2 0 0 0 4.5 2.8L2.9 3.2c-.7.2-1.5.6-1.8 2.1Z" />
                                </svg>
                                <span className="whitespace-nowrap">{formatPhone(booking.phone)}</span>
                              </a>
                            )}
                          </div>

                          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

                          {/* Address + home size */}
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <a
                              href={mapsHref}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 font-medium text-brand-700 underline-offset-2 hover:underline"
                            >
                              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
                              </svg>
                              <span className="min-w-0 truncate">{booking.address}, {booking.city}</span>
                            </a>
                            <p className="pl-5 text-xs text-slate-400">
                              {booking.bedrooms ?? '—'} bd · {booking.bathrooms ?? '—'} ba · {booking.square_feet ?? '—'} sq ft
                              {booking.has_pets ? ' · Pets' : ''}
                            </p>
                          </div>

                          {/* Notes snippet */}
                          {(notesParsed.preferredContact || notesParsed.homeAccess || notesParsed.addOns || notesParsed.remainingText) && (
                            <>
                              <div className="hidden h-8 w-px bg-slate-200 sm:block" />
                              <div className="flex min-w-0 flex-wrap gap-1">
                                {notesParsed.preferredContact && (
                                  <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">
                                    Contact: <strong>{notesParsed.preferredContact}</strong>
                                  </span>
                                )}
                                {notesParsed.homeAccess && (
                                  <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">
                                    Access: <strong>{notesParsed.homeAccess}</strong>
                                  </span>
                                )}
                                {notesParsed.addOns && (
                                  <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">
                                    Add-ons: <strong>{notesParsed.addOns}</strong>
                                  </span>
                                )}
                                {notesParsed.remainingText && !notesParsed.preferredContact && !notesParsed.homeAccess && !notesParsed.addOns && (
                                  <span className="max-w-[200px] truncate text-xs text-slate-500" title={notesParsed.remainingText}>
                                    {notesParsed.remainingText}
                                  </span>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex shrink-0 items-center gap-2">
                          {!isTerminal && nextQuickAction && (
                            <button
                              type="button"
                              className="button-outline h-8 px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                              onClick={() => void handleNextQuickAction(booking, nextQuickAction)}
                              title={nextQuickAction.title}
                            >
                              {nextQuickAction.label}
                            </button>
                          )}
                          <button
                            type="button"
                            className="button h-8 px-4 text-xs"
                            onClick={() => navigate(`/dashboard/bookings/${booking.id}`)}
                          >
                            Open request
                          </button>
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`mailto:${booking.email}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                              title={`Email ${booking.full_name}`}
                            >
                              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5h16v11H4v-11Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
                              </svg>
                            </a>
                            {booking.phone && (
                              <a
                                href={`sms:${booking.phone}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                                title={`Text ${booking.full_name}`}
                              >
                                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                                </svg>
                              </a>
                            )}
                            <button
                              type="button"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-brand-200 hover:text-brand-700"
                              onClick={() => setExpandedId(null)}
                              title="Collapse"
                            >
                              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                                <path d="M6 15l6-6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* ── Pagination ── */}
          {!loading && bookings.length > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white px-5 py-3.5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} of {totalCount}
              </p>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-500">
                  Per page
                  <select
                    className="input select-input h-8 w-16 py-1 text-center text-xs"
                    value={pageSize}
                    onChange={(e) => { shouldScrollListRef.current = true; setPageSize(Number(e.target.value)); }}
                  >
                    {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
                <span className="text-xs text-slate-400">Page {page} of {totalPages}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    className="button-outline h-8 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => { shouldScrollListRef.current = true; setPage((p) => Math.max(1, p - 1)); }}
                    disabled={page === 1}
                  >
                    Prev
                  </button>
                  <button
                    className="button-outline h-8 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => { shouldScrollListRef.current = true; setPage((p) => Math.min(totalPages, p + 1)); }}
                    disabled={page >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ── Quick onsite modal ── */}
      {quickOnsiteBooking && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Quick action</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">Schedule onsite evaluation</h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {quickOnsiteBooking.full_name} · {formatShortDate(quickOnsiteBooking.date)} · {quickOnsiteBooking.time_window}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                onClick={() => { if (quickSaving) return; setQuickOnsiteBooking(null); setQuickOnsiteDate(''); setQuickOnsiteTimeWindow(''); }}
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
                  maxDate={quickOnsiteBooking.date ? new Date(new Date(`${quickOnsiteBooking.date}T00:00:00`).getTime() - 86400000) : undefined}
                  onChange={(value) => { setQuickOnsiteDate(value); if (!value) setQuickOnsiteTimeWindow(''); }}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Time window</label>
                <select className="input select-input h-11 w-full" value={quickOnsiteTimeWindow} onChange={(e) => setQuickOnsiteTimeWindow(e.target.value)}>
                  <option value="">Select time</option>
                  {timeWindows.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button type="button" className="button-outline h-10 px-4" onClick={() => { if (quickSaving) return; setQuickOnsiteBooking(null); setQuickOnsiteDate(''); setQuickOnsiteTimeWindow(''); }} disabled={quickSaving}>Cancel</button>
              <button type="button" className="button h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50" onClick={handleQuickOnsiteSave} disabled={quickSaving || !quickOnsiteDate || !quickOnsiteTimeWindow}>
                {quickSaving ? 'Saving…' : 'Save onsite evaluation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Quick service total modal ── */}
      {quickServiceTotalBooking && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Quick action</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">Set service total</h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  {quickServiceTotalBooking.full_name} · {formatShortDate(quickServiceTotalBooking.date)} · {quickServiceTotalBooking.time_window}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                onClick={() => { if (quickSaving || quickSendingApproval) return; setQuickServiceTotalBooking(null); setQuickFinalPrice(''); }}
                title="Close"
              >
                ×
              </button>
            </div>
            <div className="mt-5">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Service total ($)</label>
              <input className="input h-11 w-full" type="number" min="0" step="1" placeholder="Enter amount" value={quickFinalPrice} onChange={(e) => setQuickFinalPrice(e.target.value)} />
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button type="button" className="button-outline h-10 px-4" onClick={() => { if (quickSaving || quickSendingApproval) return; setQuickServiceTotalBooking(null); setQuickFinalPrice(''); }} disabled={quickSaving || quickSendingApproval}>Cancel</button>
              <button type="button" className="button-outline h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50" onClick={handleQuickFinalPriceSave} disabled={quickSaving || quickSendingApproval}>
                {quickSaving ? 'Saving…' : 'Save total'}
              </button>
              <button type="button" className="button h-10 px-4 disabled:cursor-not-allowed disabled:opacity-50" onClick={handleQuickSaveAndSendApproval} disabled={quickSaving || quickSendingApproval}>
                {quickSendingApproval ? 'Sending…' : 'Save + send approval'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
