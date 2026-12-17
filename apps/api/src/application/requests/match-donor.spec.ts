import { describe, expect, it } from 'vitest';
import { MatchDonorUseCase } from './match-donor.use-case';
import { testEnv, seedRequest } from '../../testing/stubs';

describe('مطابقة المتبرع بالطلبات', () => {
  it('يعيد فقط الطلبات المتوافقة ويستبعد المكتملة', () => {
    const env = testEnv('2026-12-17');
    env.requests.save(seedRequest({ id: 'r1', bloodType: 'O-', urgency: 'critical' }));
    env.requests.save(seedRequest({ id: 'r2', bloodType: 'A-', urgency: 'normal' }));
    env.requests.save(seedRequest({ id: 'r3', bloodType: 'AB+', urgency: 'critical' }));
    env.requests.save(seedRequest({ id: 'r4', bloodType: 'O-', pledgedUnits: 2, unitsNeeded: 2, status: 'fulfilled' as const }));

    const match = new MatchDonorUseCase(env.requests, env.clock);
    const matches = match.execute({ bloodType: 'O-' });

    // r1 حرجة مطابقة تام، ثم r3 حرجة متوافقة، ثم r2 عادية متوافقة — وr4 مكتملة مستبعدة
    expect(matches.map((m) => m.request.id)).toEqual(['r1', 'r3', 'r2']);
    expect(matches[0].matchQuality).toBe('exact');
    expect(matches[1].matchQuality).toBe('compatible');
    expect(matches[2].matchQuality).toBe('compatible');
  });

  it('الحرجة تتقدم على العادية حتى لو أقدم', () => {
    const env = testEnv('2026-12-17');
    env.requests.save(seedRequest({ id: 'urgent', bloodType: 'B-', urgency: 'critical', createdAt: '2026-12-10' }));
    env.requests.save(seedRequest({ id: 'chill', bloodType: 'B-', urgency: 'normal', createdAt: '2026-12-16' }));

    const match = new MatchDonorUseCase(env.requests, env.clock);
    const matches = match.execute({ bloodType: 'B-' });
    expect(matches[0].request.id).toBe('urgent');
    expect(matches[0].sortScore).toBeGreaterThan(matches[1].sortScore);
  });

  it('فلتر المدينة يضيّق النتائج والمدينة المجهولة تعيد قائمة فارغة', () => {
    const env = testEnv('2026-12-17');
    env.requests.save(seedRequest({ id: 'sanaa-1', cityId: 'sanaa' }));
    env.requests.save(seedRequest({ id: 'aden-1', cityId: 'aden' }));

    const match = new MatchDonorUseCase(env.requests, env.clock);
    expect(match.execute({ bloodType: 'O-', cityId: 'sanaa' }).map((m) => m.request.id)).toEqual(['sanaa-1']);
    expect(match.execute({ bloodType: 'O-', cityId: 'unknown-city' })).toHaveLength(0);
  });

  it('فصيلة AB+ تتلقى من الجميع لكنها لا تظهر إلا لطلباتها', () => {
    const env = testEnv('2026-12-17');
    env.requests.save(seedRequest({ id: 'ab', bloodType: 'AB+', urgency: 'high' }));
    const match = new MatchDonorUseCase(env.requests, env.clock);
    expect(match.execute({ bloodType: 'O-' }).map((m) => m.request.id)).toContain('ab');
    expect(match.execute({ bloodType: 'A+' }).map((m) => m.request.id)).toContain('ab');
  });

  it('بيانات استعلام فاسدة ترفض بـ 400', () => {
    const env = testEnv();
    const match = new MatchDonorUseCase(env.requests, env.clock);
    expect(() => match.execute({ bloodType: 'XYZ' })).toThrow();
    expect(() => match.execute({})).toThrow();
  });
});
