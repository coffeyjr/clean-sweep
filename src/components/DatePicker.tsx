import { useEffect, useMemo, useRef, useState } from 'react';

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

type DatePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  minDate?: Date;
  maxDate?: Date;
  disableWeekends?: boolean;
  disabled?: boolean;
  isDateDisabled?: (dateValue: string) => boolean;
};

export const DatePicker = ({
  id,
  value,
  onChange,
  minDate,
  maxDate,
  disableWeekends,
  disabled,
  isDateDisabled
}: DatePickerProps) => {
  const today = startOfDay(new Date());
  const min = minDate ? startOfDay(minDate) : today;
  const max = maxDate ? startOfDay(maxDate) : null;
  const selectedDate = value ? new Date(`${value}T00:00:00`) : null;

  const [viewDate, setViewDate] = useState(() => selectedDate ?? today);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [openUp, setOpenUp] = useState(false);
  const [alignRight, setAlignRight] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const desiredPopoverWidth = 320;
    const viewportPadding = 12;
    const spaceRight = window.innerWidth - rect.left;
    setOpenUp(spaceBelow < 360);
    setAlignRight(spaceRight < desiredPopoverWidth + viewportPadding);
  }, [open]);

  const { days, startOffset, monthLabel } = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();
    const offset = firstDay.getDay();
    const label = firstDay.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    return {
      days: totalDays,
      startOffset: offset,
      monthLabel: label
    };
  }, [viewDate]);

  const goToPrevious = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNext = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const isBeforeMin = (day: number) => {
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    return date < min;
  };

  const isAfterMax = (day: number) => {
    if (!max) return false;
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    return date > max;
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return (
      selectedDate.getFullYear() === viewDate.getFullYear() &&
      selectedDate.getMonth() === viewDate.getMonth() &&
      selectedDate.getDate() === day
    );
  };

  const isWeekend = (day: number) => {
    if (!disableWeekends) return false;
    const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    const dayOfWeek = date.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6;
  };

  return (
    <div className="date-picker-wrapper w-full max-w-full" ref={containerRef}>
      <div className="flex w-full items-center gap-2">
        <button
          id={id}
          type="button"
          className={`input date-input flex-1 text-left ${disabled ? 'cursor-not-allowed bg-slate-100 text-slate-500' : ''}`}
          onClick={() => {
            if (disabled) return;
            setOpen((prev) => !prev);
          }}
          disabled={disabled}
        >
          {value ? new Date(`${value}T00:00:00`).toLocaleDateString() : 'Select a date'}
        </button>
      </div>
      {open && (
        <div className={`date-picker-popover ${openUp ? 'popover-up' : ''} ${alignRight ? 'popover-right' : ''}`}>
          <div className="date-picker">
            <div className="date-picker-header">
              <button type="button" className="date-picker-nav" onClick={goToPrevious}>
                ‹
              </button>
              <div className="date-picker-label">{monthLabel}</div>
              <button type="button" className="date-picker-nav" onClick={goToNext}>
                ›
              </button>
            </div>
            <div className="date-picker-grid">
              {weekdayLabels.map((day) => (
                <div key={day} className="date-picker-weekday">
                  {day}
                </div>
              ))}
              {Array.from({ length: startOffset }).map((_, index) => (
                <div key={`empty-${index}`} className="date-picker-empty" />
              ))}
              {Array.from({ length: days }).map((_, index) => {
                const day = index + 1;
                const dateValue = formatDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), day));
                const disabled =
                  isBeforeMin(day) || isAfterMax(day) || isWeekend(day) || Boolean(isDateDisabled?.(dateValue));
                const selected = isSelected(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`date-picker-day ${selected ? 'selected' : ''}`}
                    disabled={disabled}
                    onClick={() => {
                      onChange(dateValue);
                      setOpen(false);
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
