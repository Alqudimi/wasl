import { describe, expect, it } from 'vitest';
import { CheckCompatibilityUseCase, ListCitiesUseCase } from './compatibility.use-case';
import { EvaluateEligibilityUseCase } from './evaluate-eligibility.use-case';
import { GetStatsUseCase } from './get-stats.use-case';
import { testEnv, seedRequest } from '../../testing/stubs';
import { YEMENI_CITIES } from '@wasl/shared';

describe('توافق الفصائل عبر حالة الاستخدام', () => {
  const useCase = new CheckCompatibilityUseCase();

  it('استعلام فصيلة واحدة يرجع مستقبليها ومتبرعيها', () => {
    const result = useCase.execute('O-');
    expect(result.compatibleRecipients).toHaveLength(8);
    expect(result.compatibleDonors).toEqual(['O-']);
  });

  it('يرفض فصيلة غير قياسية بـ 400', () => {
    expect(() => useCase.execute('XO')).toThrow();
  });

  it('الجدول الكامل ثمانية أسطر وكل سطر يحمل شرحًا', () => {
    const table = useCase.fullTable();
    expect(table).toHaveLength(8);
    for (const row of table) {
      expect(row.summary.length).toBeGreaterThan(10);
    }
  });
});

describe('كتالوج المدن', () => {
  it('يرجع العشرين مدينة المعروفة', () => {
    const cities = new ListCitiesUseCase().execute();
    expect(cities).toHaveLength(YEMENI_CITIES.length);
    expect(cities.some((c) => c.id === 'sanaa' && c.hasBloodBank)).toBe(true);
    expect(cities.some((c) => c.id === 'al-mahrah' && !c.hasBloodBank)).toBe(true);
  });
});

describe('تقييم الأهلية عبر الـ API', () => {
  it('استعلام صرف بلا تخزين — نتيجة كاملة بالفحوص', () => {
    const env = testEnv('2026-12-17');
    const useCase = new EvaluateEligibilityUseCase(env.clock);
    const result = useCase.execute({ birthYear: 1995, sex: 'male', weightKg: 78 });
    expect(result.eligible).toBe(true);
    expect(result.checks.length).toBeGreaterThanOrEqual(3);
    expect(result.disclaimer).toContain('إرشادية');
  });

  it('الاستعلام ببيانات فاسدة يرفض بـ 400', () => {
    const env = testEnv();
    const useCase = new EvaluateEligibilityUseCase(env.clock);
    expect(() => useCase.execute({ birthYear: 2000, sex: 'male', weightKg: 'x' })).toThrow();
  });
});

describe('إحصاءات المنصة', () => {
  it('تجمع من المستودعات مباشرة بأرقام متسقة', () => {
    const env = testEnv('2026-12-17');
    env.requests.save(seedRequest({ id: 'a', unitsNeeded: 3, pledgedUnits: 1, urgency: 'critical' }));
    env.requests.save(seedRequest({ id: 'b', unitsNeeded: 2, pledgedUnits: 2, status: 'fulfilled' as const }));
    env.requests.save(seedRequest({ id: 'c', status: 'pending' as const, reviewedAt: null }));
    env.requests.save(seedRequest({ id: 'd', status: 'rejected' as const }));
    env.pledges.save({ id: 'p1', requestId: 'a', donorName: 'متبرع', donorPhone: '771000000', donorBloodType: 'O+', units: 1, createdAt: '2026-12-16' });

    const stats = new GetStatsUseCase(env.requests, env.pledges).execute();
    expect(stats.openRequests).toBe(1);
    expect(stats.pendingReview).toBe(1);
    expect(stats.fulfilledRequests).toBe(1);
    expect(stats.rejectedRequests).toBe(1);
    expect(stats.pledgesCount).toBe(1);
    expect(stats.unitsNeededTotal).toBe(5);
    expect(stats.unitsPledgedTotal).toBe(3);
    expect(stats.criticalOpen).toBe(1);
  });
});
