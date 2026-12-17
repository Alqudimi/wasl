import { describe, expect, it } from 'vitest';
import { isRequestOpen, remainingUnits } from './entities';
import { seedRequest } from '../testing/stubs';

describe('قواعد كيان الطلب', () => {
  it('الطلب المفتوح = معتمد ووحداته لم تكتمل', () => {
    expect(isRequestOpen(seedRequest())).toBe(true);
    expect(isRequestOpen(seedRequest({ status: 'pending' as const, reviewedAt: null }))).toBe(false);
    expect(isRequestOpen(seedRequest({ status: 'rejected' as const }))).toBe(false);
    expect(isRequestOpen(seedRequest({ status: 'fulfilled' as const, pledgedUnits: 2 }))).toBe(false);
  });

  it('الوحدات المتبقية لا تهبط تحت الصفر', () => {
    expect(remainingUnits(seedRequest({ unitsNeeded: 3, pledgedUnits: 1 }))).toBe(2);
    expect(remainingUnits(seedRequest({ unitsNeeded: 1, pledgedUnits: 3 }))).toBe(0);
  });
});
