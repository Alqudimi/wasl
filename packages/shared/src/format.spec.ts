import { describe, expect, it } from 'vitest';
import {
  arabicPlural,
  formatArabicDate,
  formatCountdown,
  formatUnitsProgress,
  unitsCoveragePercent,
} from './format';

describe('التواريخ العربية', () => {
  it('تحول ISO إلى صيغة عربية بالمقام الميلادي', () => {
    expect(formatArabicDate('2026-12-17')).toBe('17 ديسمبر 2026');
    expect(formatArabicDate('2026-01-01')).toBe('1 يناير 2026');
  });

  it('ترفض المدخلات الفاسدة بهدوء', () => {
    expect(formatArabicDate('not-a-date')).toBeNull();
    expect(formatArabicDate('2026-13-01')).toBeNull();
    expect(formatArabicDate(null)).toBeNull();
    expect(formatArabicDate(undefined)).toBeNull();
  });
});

describe('العد التنازلي', () => {
  it('صيغ الفترة القصيرة سليمة', () => {
    expect(formatCountdown(0)).toBe('انتهت الفترة');
    expect(formatCountdown(1)).toBe('غدًا');
    expect(formatCountdown(3)).toBe('بعد 3 أيام');
    expect(formatCountdown(15)).toBe('بعد 15 يومًا');
  });
});

describe('تقدم الوحدات', () => {
  it('يعرض النسبة المكتملة', () => {
    expect(formatUnitsProgress(1, 3)).toBe('1 من 3 وحدات');
    expect(formatUnitsProgress(0, 1)).toBe('0 من وحدة واحدة');
    expect(formatUnitsProgress(3, 3)).toBe('اكتملت تغطية 3 وحدات');
  });

  it('نسبة التغطية مقربة ومحكومة بـ 100', () => {
    expect(unitsCoveragePercent(1, 3)).toBe(33);
    expect(unitsCoveragePercent(3, 3)).toBe(100);
    expect(unitsCoveragePercent(5, 3)).toBe(100);
    expect(unitsCoveragePercent(0, 0)).toBe(0);
  });
});

describe('الجمع العربي', () => {
  it('يحترم الصيغ الخمس', () => {
    const forms = { zero: 'لا طلبات', one: 'طلب واحد', two: 'طلبان', few: '{n} طلبات', many: '{n} طلبًا' };
    expect(arabicPlural(0, forms)).toBe('لا طلبات');
    expect(arabicPlural(1, forms)).toBe('طلب واحد');
    expect(arabicPlural(2, forms)).toBe('طلبان');
    expect(arabicPlural(5, forms)).toBe('5 طلبات');
    expect(arabicPlural(15, forms)).toBe('15 طلبًا');
  });
});
