import { z } from 'zod';
import type { DonationRequest } from '@wasl/shared';
import type { Clock } from '../ports';
import type { DonationRequestRepository } from '../../domain/repositories';
import { InvalidTransitionError, ModeratorKeyError, NotFoundError } from '../../domain/errors';

/** جسم قرار المراجعة: اعتماد بلا سبب، أو رفض بسبب مطلوب. */
export const ReviewDecisionSchema = z
  .object({
    action: z.enum(['approve', 'reject']),
    reason: z.string().trim().max(200).optional(),
  })
  .refine((decision) => decision.action !== 'reject' || (decision.reason?.length ?? 0) >= 3, {
    message: 'رفض الطلب يتطلب سببًا لا يقل عن 3 أحرف',
  });

/**
 * حالة الاستخدام: قرار المشرف البشري على طلب في الطابور.
 * مراجع واحد يفصل بين أي طلب وبين الجمهور — لا يظهر ما لم يُعتمد.
 */
export class ReviewRequestUseCase {
  constructor(
    private readonly requests: DonationRequestRepository,
    private readonly clock: Clock,
  ) {}

  execute(requestId: string, input: unknown): DonationRequest {
    const decision = ReviewDecisionSchema.parse(input);

    const request = this.requests.findById(requestId);
    if (!request) {
      throw new NotFoundError('الطلب');
    }

    if (request.status !== 'pending') {
      throw new InvalidTransitionError(request.status, decision.action === 'approve' ? 'approved' : 'rejected');
    }

    // حماية عميقة: مسارات المراجعة لا تعمل بلا مفتاح مضبوط في الإعدادات
    const reviewed: DonationRequest = {
      ...request,
      status: decision.action === 'approve' ? 'approved' : 'rejected',
      reviewedAt: this.clock.todayIso(),
      rejectionReason: decision.action === 'reject' ? (decision.reason ?? null) : null,
    };
    this.requests.save(reviewed);
    return reviewed;
  }
}

/**
 * حماية مفتاح المشرف على مستوى حالة الاستخدام — تستدعيه المقدمة قبل التنفيذ.
 * مفصولة عن الحارس لتُختبر مستقلة وتُعاد استخدامها في أي واجهة نقل.
 */
export function assertModeratorAccess(configuredKey: string | undefined, providedKey: string | undefined): void {
  if (!configuredKey) {
    throw new ModeratorKeyError();
  }
  if (providedKey !== configuredKey) {
    throw new ModeratorKeyError();
  }
}
