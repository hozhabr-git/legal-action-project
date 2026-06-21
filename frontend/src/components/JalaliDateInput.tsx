import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  PERSIAN_MONTHS,
  JALALI_WEEKDAYS,
  buildJalaliMonthGrid,
  defaultJalaliView,
  isoToJalali,
  isoToJalaliParts,
  isSameJalaliDay,
  isTodayJalali,
  jalaliPartsToIso,
  todayIso,
  toPersianDigits,
} from '../lib/jalali';

interface JalaliDateInputProps {
  value: string;
  onChange: (isoDate: string) => void;
  required?: boolean;
  id?: string;
}

export function JalaliDateInput({ value, onChange, required, id }: JalaliDateInputProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const initialView = isoToJalaliParts(value) ?? defaultJalaliView();

  const [open, setOpen] = useState(false);
  const [calendarSpacer, setCalendarSpacer] = useState(0);
  const [viewYear, setViewYear] = useState(initialView.year);
  const [viewMonth, setViewMonth] = useState(initialView.month);

  useEffect(() => {
    const parts = isoToJalaliParts(value);
    if (parts) {
      setViewYear(parts.year);
      setViewMonth(parts.month);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const grid = buildJalaliMonthGrid(viewYear, viewMonth);

  useLayoutEffect(() => {
    if (!open || !calendarRef.current) {
      setCalendarSpacer(0);
      return;
    }
    const height = calendarRef.current.offsetHeight;
    setCalendarSpacer(height + 6);
  }, [open, viewYear, viewMonth, grid.length]);

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDay = (day: number) => {
    onChange(jalaliPartsToIso(viewYear, viewMonth, day));
    setOpen(false);
  };

  const goToToday = () => {
    const t = isoToJalaliParts(todayIso());
    if (t) {
      setViewYear(t.year);
      setViewMonth(t.month);
      onChange(jalaliPartsToIso(t.year, t.month, t.day));
      setOpen(false);
    }
  };

  const displayText = value ? isoToJalali(value) : '';

  return (
    <div className="jalali-date-input" id={id} ref={wrapperRef}>
      <button
        type="button"
        className={`jalali-date-trigger${!value ? ' empty' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="jalali-date-trigger-icon" aria-hidden>📅</span>
        <span>{displayText ? toPersianDigits(displayText) : 'انتخاب تاریخ شمسی'}</span>
      </button>

      {!required && value && (
        <button type="button" className="btn-link jalali-date-clear" onClick={() => onChange('')}>
          پاک کردن
        </button>
      )}

      <div className="jalali-calendar-anchor">
        {open && (
          <div
            className="jalali-calendar-popup"
            ref={calendarRef}
            role="dialog"
            aria-label="تقویم شمسی"
          >
          <div className="jalali-calendar-header">
            <button type="button" className="jalali-cal-nav" onClick={prevMonth} aria-label="ماه قبل">
              ‹
            </button>
            <span className="jalali-calendar-title">
              {PERSIAN_MONTHS[viewMonth - 1]} {toPersianDigits(viewYear)}
            </span>
            <button type="button" className="jalali-cal-nav" onClick={nextMonth} aria-label="ماه بعد">
              ›
            </button>
          </div>

          <div className="jalali-calendar-weekdays">
            {JALALI_WEEKDAYS.map((d) => (
              <span key={d} className="jalali-calendar-weekday">{d}</span>
            ))}
          </div>

          <div className="jalali-calendar-grid">
            {grid.map((day, i) =>
              day === null ? (
                <span key={`e-${i}`} className="jalali-calendar-day empty" />
              ) : (
                <button
                  key={`d-${day}`}
                  type="button"
                  className={[
                    'jalali-calendar-day',
                    isSameJalaliDay(value, viewYear, viewMonth, day) ? 'selected' : '',
                    isTodayJalali(viewYear, viewMonth, day) ? 'today' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => selectDay(day)}
                >
                  {toPersianDigits(day)}
                </button>
              ),
            )}
          </div>

          <div className="jalali-calendar-footer">
            <button type="button" className="btn-link jalali-calendar-today" onClick={goToToday}>
              امروز
            </button>
          </div>
          </div>
        )}
      </div>

      {open && calendarSpacer > 0 && (
        <div className="jalali-calendar-spacer" style={{ height: calendarSpacer }} aria-hidden />
      )}
    </div>
  );
}
