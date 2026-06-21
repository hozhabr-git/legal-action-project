import dayjs from 'dayjs';
import jalaliPlugin from 'jalali-plugin-dayjs';

dayjs.extend(jalaliPlugin);

export function toJalali(date: Date | string, format = 'YYYY/MM/DD'): string {
  return dayjs(date).calendar('jalali').format(format);
}

export function toJalaliDateTime(date: Date | string): string {
  return dayjs(date).calendar('jalali').format('YYYY/MM/DD HH:mm');
}

export function fromJalali(jalaliDate: string): Date {
  return dayjs(jalaliDate, { jalali: true }).toDate();
}

export function formatRelativeJalali(date: Date | string): string {
  const now = dayjs();
  const target = dayjs(date);
  const diffDays = now.diff(target, 'day');

  if (diffDays === 0) return 'امروز';
  if (diffDays === 1) return 'دیروز';
  if (diffDays < 7) return `${diffDays} روز پیش`;
  return toJalali(date);
}

export { dayjs };
