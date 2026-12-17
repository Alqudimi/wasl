import {
  EligibilityQuerySchema,
  evaluateEligibility,
  type EligibilityQuery,
  type EligibilityResult,
} from '@wasl/shared';
import type { Clock } from '../ports';

/**
 * حالة الاستخدام: تقييم أهلية التبرع عبر الـ API.
 * استعلام صرف — لا يخزن أي بيانات عن المستفسر: خصوصية بلا استثناء.
 */
export class EvaluateEligibilityUseCase {
  constructor(private readonly clock: Clock) {}

  execute(input: unknown): EligibilityResult {
    const query: EligibilityQuery = EligibilityQuerySchema.parse(input);
    return evaluateEligibility(query, new Date(`${this.clock.todayIso()}T00:00:00Z`));
  }
}
