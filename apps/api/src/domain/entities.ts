import { resolveDueDate, sortScore } from '@wasl/shared';
import type { DonationRequest, Pledge } from '@wasl/shared';

/**
 * كيانات النطاق — الدوال التي تحكم قواعد الأعمال على الطلبات والتعهدات.
 * الكيانات نفسها بيانات عادية موثقة بعقود Zod المشتركة، والسلوك هنا.
 */

/** هل الطلب معتمد ومفتوح للتبرع؟ */
export function isRequestOpen(request: DonationRequest): boolean {
  return request.status === 'approved' && request.pledgedUnits < request.unitsNeeded;
}

/** الوحدات المتبقية للتغطية (لا تقل عن صفر). */
export function remainingUnits(request: DonationRequest): number {
  return Math.max(0, request.unitsNeeded - request.pledgedUnits);
}

/** مفتاح الفرز الموحد للطلب — الاستعجال أولًا ثم قرب الاستحقاق. */
export function requestSortScore(request: DonationRequest, todayIso: string): number {
  return sortScore(request.urgency, resolveDueDate(request.dueDate, request.createdAt), todayIso);
}

/** تعهد مخزن مرتبط بالطلب — النوع مستورد للتوثيق فقط. */
export type StoredPledge = Pledge;
