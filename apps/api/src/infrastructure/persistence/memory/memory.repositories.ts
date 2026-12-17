import type { DonationRequest, Pledge } from '@wasl/shared';
import type { Clock } from '../../../application/ports';
import type { DonationRequestRepository, RequestFilter } from '../../../domain/repositories';
import type { PledgeRepository } from '../../../domain/repositories';

/**
 * مستودعات الذاكرة — للاختبارات ووضع التجربة السريع.
 * تنفذ العقود نفسها التي ينفذها SQLite دون أي تغيير في النطاق.
 */
export class InMemoryDonationRequestRepository implements DonationRequestRepository {
  private readonly items = new Map<string, DonationRequest>();

  save(request: DonationRequest): void {
    this.items.set(request.id, { ...request });
  }

  findById(id: string): DonationRequest | null {
    return this.items.get(id) ?? null;
  }

  list(filter: RequestFilter): DonationRequest[] {
    return [...this.items.values()]
      .filter((request) => {
        if (filter.status && request.status !== filter.status) {
          return false;
        }
        if (filter.cityId && request.cityId !== filter.cityId) {
          return false;
        }
        if (filter.bloodType && request.bloodType !== filter.bloodType) {
          return false;
        }
        if (filter.urgency && request.urgency !== filter.urgency) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  findRecentDuplicate(params: {
    hospitalName: string;
    contactPhone: string;
    bloodType: DonationRequest['bloodType'];
    windowDays: number;
    clock: Clock;
  }): DonationRequest | null {
    const cutoffMs = new Date(`${params.clock.todayIso()}T00:00:00Z`).getTime() - params.windowDays * 86_400_000;
    for (const request of this.items.values()) {
      const created = new Date(`${request.createdAt}T00:00:00Z`).getTime();
      if (
        created >= cutoffMs &&
        request.hospitalName.trim() === params.hospitalName.trim() &&
        request.contactPhone === params.contactPhone &&
        request.bloodType === params.bloodType
      ) {
        return request;
      }
    }
    return null;
  }

  statusCounts(): Record<DonationRequest['status'], number> {
    const counts: Record<DonationRequest['status'], number> = { pending: 0, approved: 0, rejected: 0, fulfilled: 0 };
    for (const request of this.items.values()) {
      counts[request.status] += 1;
    }
    return counts;
  }

  clear(): void {
    this.items.clear();
  }
}

export class InMemoryPledgeRepository implements PledgeRepository {
  private readonly items: Pledge[] = [];

  save(pledge: Pledge): void {
    this.items.push({ ...pledge });
  }

  listByRequest(requestId: string): Pledge[] {
    return this.items
      .filter((pledge) => pledge.requestId === requestId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  countAll(): number {
    return this.items.length;
  }

  sumUnitsByRequestId(requestId: string): number {
    return this.items.filter((p) => p.requestId === requestId).reduce((total, p) => total + p.units, 0);
  }
}
