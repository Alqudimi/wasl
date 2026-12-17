import type { PlatformStats } from '@wasl/shared';
import type { DonationRequestRepository, PledgeRepository } from '../../domain/repositories';

/**
 * حالة الاستخدام: إحصاءات المنصة الكلية — لوحة الشفافية.
 * أرقام مولدة من المستودعات مباشرة، بلا تخمين ولا إحصاء يدوي.
 */
export class GetStatsUseCase {
  constructor(
    private readonly requests: DonationRequestRepository,
    private readonly pledges: PledgeRepository,
  ) {}

  execute(): PlatformStats {
    const counts = this.requests.statusCounts();

    let unitsNeededTotal = 0;
    let unitsPledgedTotal = 0;
    let criticalOpen = 0;

    for (const request of this.requests.list({})) {
      if (request.status === 'approved' || request.status === 'fulfilled') {
        unitsNeededTotal += request.unitsNeeded;
        unitsPledgedTotal += Math.min(request.pledgedUnits, request.unitsNeeded);
        if (request.status === 'approved' && request.urgency === 'critical') {
          criticalOpen += 1;
        }
      }
    }

    return {
      openRequests: counts.approved,
      pendingReview: counts.pending,
      fulfilledRequests: counts.fulfilled,
      rejectedRequests: counts.rejected,
      pledgesCount: this.pledges.countAll(),
      unitsNeededTotal,
      unitsPledgedTotal,
      criticalOpen,
    };
  }
}
