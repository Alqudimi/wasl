import {
  BloodTypeSchema,
  CITY_INDEX,
  matchQuality,
  resolveDueDate,
  URGENCY_META,
  type DonorMatch,
  type DonationRequest,
  type BloodType,
} from '@wasl/shared';
import { z } from 'zod';
import type { Clock } from '../ports';
import type { DonationRequestRepository } from '../../domain/repositories';

/** استعلام المطابقة: فصيلة المتبرع إلزامية، المدينة اختيارية. */
export const DonorMatchQuerySchema = z.object({
  bloodType: BloodTypeSchema,
  cityId: z.string().trim().min(2).max(40).optional(),
});

/**
 * حالة الاستخدام: «الطلبات المناسبة لفصيلتي» —
 * يفلتر الطلبات المعتمدة المفتوحة المتوافقة مع فصيلة المتبرع،
 * يرتبها بالاستعجال ثم قرب الاستحقاق، ويعلم كل نتيجة بجودة المطابقة.
 */
export class MatchDonorUseCase {
  constructor(
    private readonly requests: DonationRequestRepository,
    private readonly clock: Clock,
  ) {}

  execute(input: unknown): DonorMatch[] {
    const query = DonorMatchQuerySchema.parse(input);
    const donorType: BloodType = query.bloodType;
    const today = this.clock.todayIso();

    if (query.cityId && !CITY_INDEX.has(query.cityId)) {
      return [];
    }

    const candidates = this.requests.list({ status: 'approved', ...(query.cityId ? { cityId: query.cityId } : {}) });

    const matches: DonorMatch[] = [];
    for (const request of candidates) {
      const quality = matchQuality(donorType, request.bloodType);
      if (quality === 'none') {
        continue;
      }
      if (request.pledgedUnits >= request.unitsNeeded) {
        continue;
      }
      matches.push({
        request: this.withFreshDue(request),
        matchQuality: quality,
        sortScore: URGENCY_META[request.urgency].score * 1_000 - daysLeft(resolveDueDate(request.dueDate, request.createdAt), today),
      });
    }

    return matches.sort((a, b) => {
      if (b.sortScore !== a.sortScore) {
        return b.sortScore - a.sortScore;
      }
      // التطابق التام يتقدم على التوافق العام عند تساوي الأولوية
      const qualityWeight = (m: DonorMatch): number => (m.matchQuality === 'exact' ? 1 : 0);
      return qualityWeight(b) - qualityWeight(a);
    });
  }

  /** يعيد حساب الاستحقاق الافتراضي من تاريخ الإنشاء حتى يظل العد متسقًا. */
  private withFreshDue(request: DonationRequest): DonationRequest {
    return { ...request, dueDate: resolveDueDate(request.dueDate, request.createdAt) };
  }
}

function daysLeft(dueDate: string, todayIso: string): number {
  const due = new Date(`${dueDate}T00:00:00Z`).getTime();
  const now = new Date(`${todayIso}T00:00:00Z`).getTime();
  return Math.max(0, Math.floor((due - now) / 86_400_000));
}
