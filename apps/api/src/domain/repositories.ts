import type { DonationRequest, Pledge } from '@wasl/shared';
import type { Clock } from '../application/ports';

/**
 * عقود المستودعات — الواجهات التي يحتاجها النطاق فقط،
 * وأي محرك ثبات (ذاكرة أو SQLite) ينفذها دون أن يعرف النطاق بذلك.
 */
export interface DonationRequestRepository {
  save(request: DonationRequest): void;
  findById(id: string): DonationRequest | null;
  list(filter: RequestFilter): DonationRequest[];
  findRecentDuplicate(params: {
    hospitalName: string;
    contactPhone: string;
    bloodType: DonationRequest['bloodType'];
    windowDays: number;
    clock: Clock;
  }): DonationRequest | null;
  statusCounts(): Record<DonationRequest['status'], number>;
}

export interface PledgeRepository {
  save(pledge: Pledge): void;
  listByRequest(requestId: string): Pledge[];
  countAll(): number;
  sumUnitsByRequestId(requestId: string): number;
}

export interface RequestFilter {
  status?: DonationRequest['status'];
  cityId?: string;
  bloodType?: DonationRequest['bloodType'];
  urgency?: DonationRequest['urgency'];
}
