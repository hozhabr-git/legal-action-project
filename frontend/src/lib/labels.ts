/** Persian labels for enum values (API still uses English keys). */

export const PRIORITY_LABELS: Record<string, string> = {
  LOW: 'کم',
  MEDIUM: 'متوسط',
  HIGH: 'بالا',
  URGENT: 'فوری',
};

export const CASE_STATUS_LABELS: Record<string, string> = {
  OPEN: 'باز',
  IN_PROGRESS: 'در حال بررسی',
  PENDING: 'معلق',
  CLOSED: 'بسته',
  ARCHIVED: 'بایگانی',
};

export const CASE_TYPE_LABELS: Record<string, string> = {
  CIVIL: 'حقوقی',
  CRIMINAL: 'کیفری',
  COMMERCIAL: 'تجاری',
  LABOR: 'کار',
  ADMINISTRATIVE: 'اداری',
  OTHER: 'سایر',
};

export const CONTRACT_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'پیش‌نویس',
  ACTIVE: 'فعال',
  EXPIRED: 'منقضی',
  TERMINATED: 'فسخ شده',
  RENEWAL_PENDING: 'در انتظار تمدید',
};

export const CONTRACT_TYPE_LABELS: Record<string, string> = {
  SERVICE: 'خدمات',
  EMPLOYMENT: 'استخدام',
  NDA: 'محرمانگی',
  LEASE: 'اجاره',
  PROCUREMENT: 'تدارکات',
  OTHER: 'سایر',
};

export const NOTICE_STATUS_LABELS: Record<string, string> = {
  RECEIVED: 'دریافت شده',
  UNDER_REVIEW: 'در حال بررسی',
  RESPONDED: 'پاسخ داده شده',
  CLOSED: 'بسته',
};

export const NOTICE_TYPE_LABELS: Record<string, string> = {
  COURT: 'دادگاه',
  REGULATORY: 'نظارتی',
  INTERNAL: 'داخلی',
  COUNTERPARTY: 'طرف مقابل',
};

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: 'انجام نشده',
  IN_PROGRESS: 'در حال انجام',
  DONE: 'انجام شده',
  CANCELLED: 'لغو شده',
};

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  CONTRACT: 'قرارداد',
  EVIDENCE: 'مدرک',
  CORRESPONDENCE: 'مکاتبه',
  COURT_FILING: 'ثبت دادگاه',
  NOTICE: 'ابلاغیه',
  OTHER: 'سایر',
};

export const ENTITY_TYPE_LABELS: Record<string, string> = {
  CASE: 'پرونده',
  CONTRACT: 'قرارداد',
  NOTICE: 'ابلاغیه',
  DEADLINE: 'مهلت',
  TASK: 'وظیفه',
  DOCUMENT: 'سند',
  DISCUSSION: 'گفتگو',
  FINANCIAL_RECORD: 'سابقه مالی',
  USER: 'کاربر',
};

export const ROLE_LABELS: Record<string, string> = {
  LEGAL_ADMIN: 'مدیر حقوقی',
  LEGAL_MANAGER: 'مدیر پرونده',
  LEGAL_COUNSEL: 'مشاور حقوقی',
  VIEWER: 'بیننده',
};

export const FINANCIAL_TYPE_LABELS: Record<string, string> = {
  INCOME: 'درآمد',
  EXPENSE: 'هزینه',
};

export const ACTIVITY_ACTION_LABELS: Record<string, string> = {
  CREATE: 'ایجاد',
  UPDATE: 'ویرایش',
  DELETE: 'حذف',
  LOGIN: 'ورود',
  UPLOAD: 'بارگذاری',
  DOWNLOAD: 'دانلود',
  REASSIGN: 'انتقال',
  STATUS_CHANGED: 'تغییر وضعیت',
  OFFBOARD: 'خروج از سازمان',
};

export function t(map: Record<string, string>, key: string): string {
  return map[key] ?? key;
}

export function optionsFromLabels(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}
