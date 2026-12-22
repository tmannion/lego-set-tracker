import { fromDateString } from '@/lib/validateSet';

// LEGO usually retires sets at the end of June or December, and fan sites flag "retiring soon"
// about 3 months ahead. 90 days matches that; change it here if it shows too early or late.
export const RETIRING_SOON_DAYS = 90;

export type RetirementStatus = 'retired' | 'soon' | null;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from today until the retire date (0 = today, negative = already passed). */
export function getDaysLeft(retirementDate: string, today: Date = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((fromDateString(retirementDate).getTime() - start.getTime()) / DAY_MS);
}

/** "retired" if the date has passed, "soon" if it is within RETIRING_SOON_DAYS, else null. */
export function getRetirementStatus(retirementDate?: string, today: Date = new Date()): RetirementStatus {
  if (!retirementDate) return null;
  const days = getDaysLeft(retirementDate, today);
  if (days < 0) return 'retired';
  if (days <= RETIRING_SOON_DAYS) return 'soon';
  return null;
}
