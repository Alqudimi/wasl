import type { DonationRequest } from '@wasl/shared';
import type { Clock } from '../ports';
import type { DonationRequestRepository, RequestFilter } from '../../domain/repositories';
import { isPastDue, resolveDueDate } from '@wasl/shared';

/**
 * حالة الاستخدام: القوائم العامة — المعتمدة فقط، مع وسم المتقادم.
 * القوائم العامة تعرض المعتمد والمكتمل فقط؛ المنتظر والالمرفوض للمراجعين حصرًا.
 */
export class ListOpenRequestsUseCase {
  constructor(
    private readonly requests: DonationRequestRepository,
    private readonly clock: Clock,
  ) {}

  execute(filter: RequestFilter, includeFulfilled = false): DonationRequest[] {
    const today = this.clock.todayIso();
    const statuses: DonationRequest['status'][] = includeFulfilled ? ['approved', 'fulfilled'] : ['approved'];
    const results: DonationRequest[] = [];
    for (const status of statuses) {
      results.push(...this.requests.list({ ...filter, status }));
    }
    return results.map((request) => this.withFreshStatus(request, today));
  }

  /** طابور المراجعة — الطلبات المنتظرة فقط، بترتيب الإدخال الأحدث أولًا. */
  queuePending(): DonationRequest[] {
    return this.requests.list({ status: 'pending' });
  }

  /** يوسم الطلبات التي تجاوزت استحقاقها دون اكتمال تواجدًا «مكتملة» لتختفي من المفتوحة. */
  private withFreshStatus(request: DonationRequest, todayIso: string): DonationRequest {
    if (request.status !== 'approved') {
      return request;
    }
    const due = resolveDueDate(request.dueDate, request.createdAt);
    return isPastDue(due, todayIso) ? { ...request, status: 'fulfilled' } : request;
  }
}
