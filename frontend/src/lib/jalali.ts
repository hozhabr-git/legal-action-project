import dayjs from 'dayjs';
import jalaliPlugin from 'jalali-plugin-dayjs';

dayjs.extend(jalaliPlugin);

export const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

/** ISO YYYY-MM-DD → Jalali display YYYY/MM/DD */
export function isoToJalali(iso: string | undefined | null): string {
  if (!iso) return '';
  return dayjs(iso.slice(0, 10)).calendar('jalali').format('YYYY/MM/DD');
}

/** Jalali YYYY/MM/DD or YYYY-MM-DD → ISO YYYY-MM-DD for API */
export function jalaliToIso(jalali: string): string {
  if (!jalali) return '';
  const normalized = jalali.replace(/\//g, '-');
  return dayjs(normalized, { jalali: true }).format('YYYY-MM-DD');
}

export function todayIso(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function addDaysIso(days: number): string {
  return dayjs().add(days, 'day').format('YYYY-MM-DD');
}

export function currentJalaliYear(): number {
  return dayjs().calendar('jalali').year();
}

export function daysInJalaliMonth(year: number, month: number): number {
  return dayjs(`${year}/${month}/1`, { jalali: true }).daysInMonth();
}

export function isoToJalaliParts(iso: string | undefined | null): {
  year: number;
  month: number;
  day: number;
} | null {
  if (!iso) return null;
  const d = dayjs(iso.slice(0, 10)).calendar('jalali');
  return { year: d.year(), month: d.month() + 1, day: d.date() };
}

export function jalaliPartsToIso(year: number, month: number, day: number): string {
  return dayjs(`${year}/${month}/${day}`, { jalali: true }).format('YYYY-MM-DD');
}

/** Prefer ISO from API; fall back to Jalali string for edit forms */
export function toFormIsoDate(iso?: string, jalali?: string | null): string {
  if (iso) return iso.slice(0, 10);
  if (jalali) return jalaliToIso(jalali);
  return '';
}

export const JALALI_WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

export function toPersianDigits(value: number | string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  return String(value).replace(/\d/g, (d) => persian[Number(d)]);
}

/** Saturday-first month grid for Jalali calendar UI */
export function buildJalaliMonthGrid(year: number, month: number): (number | null)[] {
  const first = dayjs(`${year}/${month}/1`, { jalali: true }).calendar('jalali');
  const daysInMonth = first.daysInMonth();
  const startOffset = (first.day() + 1) % 7;
  const grid: (number | null)[] = Array(startOffset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) grid.push(d);
  return grid;
}

export function isSameJalaliDay(iso: string, year: number, month: number, day: number): boolean {
  const parts = isoToJalaliParts(iso);
  if (!parts) return false;
  return parts.year === year && parts.month === month && parts.day === day;
}

export function isTodayJalali(year: number, month: number, day: number): boolean {
  const today = isoToJalaliParts(todayIso());
  if (!today) return false;
  return today.year === year && today.month === month && today.day === day;
}

export function defaultJalaliView(): { year: number; month: number } {
  const today = isoToJalaliParts(todayIso());
  return today ? { year: today.year, month: today.month } : { year: currentJalaliYear(), month: 1 };
}
