import { DEFAULT_DUE_DAYS } from './constants';
import type { UrgencyLevel } from './schemas';

/**
 * منطق الاستعجال — ترتيب الحالات عند العرض والمطابقة.
 * الحالات الحرجة (طوارئ وعمليات خلال 24 ساعة) تتصدر دائمًا،
 * ثم العالية (72 ساعة)، ثم العادية (أسبوع).
 */

export const URGENCY_META: Record<
  UrgencyLevel,
  { score: number; labelAr: string; slaHours: number; tailwind: string }
> = {
  critical: { score: 3, labelAr: 'حرجة', slaHours: 24, tailwind: 'bg-red-600' },
  high: { score: 2, labelAr: 'عالية', slaHours: 72, tailwind: 'bg-amber-500' },
  normal: { score: 1, labelAr: 'عادية', slaHours: 168, tailwind: 'bg-sky-600' },
};

/** تاريخ الاستحقاق الفعلي: المعطى إن وجد، وإلا 7 أيام من اليوم المرجعي. */
export function resolveDueDate(dueDate: string | undefined, todayIso: string): string {
  if (dueDate) {
    return dueDate;
  }
  const base = new Date(`${todayIso}T00:00:00Z`);
  const ms = base.getTime() + DEFAULT_DUE_DAYS * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** هل تجاوز الطلب تاريخ استحقاقه؟ */
export function isPastDue(dueDate: string, todayIso: string): boolean {
  const due = new Date(`${dueDate}T23:59:59Z`).getTime();
  const now = new Date(`${todayIso}T00:00:00Z`).getTime();
  return due < now;
}

/** أيام متبقية حتى الاستحقاق (0 إذا اليوم أو متقادم). */
export function daysUntilDue(dueDate: string, todayIso: string): number {
  const due = new Date(`${dueDate}T00:00:00Z`).getTime();
  const now = new Date(`${todayIso}T00:00:00Z`).getTime();
  const diff = Math.floor((due - now) / 86_400_000);
  return diff > 0 ? diff : 0;
}

/**
 * مفتاح الفرز الموحد: الاستعجال أولًا، ثم أقرب استحقاق.
 * قيمة أكبر تعني أولوية أعلى في القائمة.
 */
export function sortScore(urgency: UrgencyLevel, dueDate: string, todayIso: string): number {
  const urgencyPart = URGENCY_META[urgency].score * 1_000;
  const duePart = Math.max(0, 30 - daysUntilDue(dueDate, todayIso));
  return urgencyPart + duePart;
}
