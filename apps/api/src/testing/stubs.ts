import type { Clock, IdGenerator } from '../application/ports';
import { InMemoryDonationRequestRepository, InMemoryPledgeRepository } from '../infrastructure/persistence/memory/memory.repositories';
import type { DonationRequest } from '@wasl/shared';

/** ساعة ثابتة للاختبارات — اليوم كله تاريخ واحد تتحكم به الاختبارة. */
export class FixedClock implements Clock {
  constructor(private readonly iso: string) {}

  todayIso(): string {
    return this.iso;
  }

  nowIso(): string {
    return `${this.iso}T08:00:00.000Z`;
  }
}

/** مولد معرفات تسلسلي متوقع — يجعل تأكيدات الاختبار حتمية. */
export class SequenceIds implements IdGenerator {
  private counter = 0;

  next(): string {
    this.counter += 1;
    return `id-${String(this.counter).padStart(3, '0')}`;
  }
}

interface TestEnv {
  clock: FixedClock;
  ids: SequenceIds;
  requests: InMemoryDonationRequestRepository;
  pledges: InMemoryPledgeRepository;
}

/** مصنع بيئة اختبار كاملة: ساعة ثابتة + مستودعات ذاكرة + معرفات متسلسلة. */
export function testEnv(todayIso = '2026-12-17'): TestEnv {
  const clock = new FixedClock(todayIso);
  const ids = new SequenceIds();
  const requests = new InMemoryDonationRequestRepository();
  const pledges = new InMemoryPledgeRepository();
  return { clock, ids, requests, pledges };
}

/** طلب معتمد جاهز للاختبارات — يقبل التعديلات الممرة في خصائصه. */
export function seedRequest(overrides: Partial<DonationRequest> = {}): DonationRequest {
  return {
    id: overrides.id ?? 'req-1',
    hospitalName: 'مستشفى الاختبار العام',
    cityId: 'sanaa',
    bloodType: 'O-',
    unitsNeeded: 2,
    urgency: 'high',
    contactName: 'قسم الاستقبال',
    contactPhone: '+967 700 111 222',
    submittedBy: 'hospital',
    status: 'approved',
    pledgedUnits: 0,
    createdAt: '2026-12-16',
    reviewedAt: '2026-12-16',
    rejectionReason: null,
    ...overrides,
  };
}
