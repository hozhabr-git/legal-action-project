/** Filters aligned with dashboard stat definitions. */

export const OPEN_CASE_STATUSES = ['OPEN', 'IN_PROGRESS', 'PENDING'] as const;

export const PENDING_NOTICE_STATUSES = ['RECEIVED', 'UNDER_REVIEW'] as const;

export function isOpenCase(status: string): boolean {
  return (OPEN_CASE_STATUSES as readonly string[]).includes(status);
}

export function isPendingNotice(status: string): boolean {
  return (PENDING_NOTICE_STATUSES as readonly string[]).includes(status);
}
