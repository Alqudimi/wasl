import { describe, expect, it } from 'vitest';
import { URGENCY_META, daysUntilDue, isPastDue, resolveDueDate, sortScore } from './urgency';

const TODAY = '2026-12-17';

describe('أولويات الاستعجال', () => {
  it('الحرجة أعلى درجة ثم العالية ثم العادية', () => {
    expect(URGENCY_META.critical.score).toBeGreaterThan(URGENCY_META.high.score);
    expect(URGENCY_META.high.score).toBeGreaterThan(URGENCY_META.normal.score);
  });

  it('كل مستوى له نافذة زمنية معقولة (سلاح الطوارئ)', () => {
    expect(URGENCY_META.critical.slaHours).toBe(24);
    expect(URGENCY_META.high.slaHours).toBe(72);
    expect(URGENCY_META.normal.slaHours).toBe(168);
  });
});

describe('تاريخ الاستحقاق', () => {
  it('يستخدم التاريخ المعطى إن وجد', () => {
    expect(resolveDueDate('2026-12-25', TODAY)).toBe('2026-12-25');
  });

  it('يحسب 7 أيام افتراضيًا عند الغياب', () => {
    expect(resolveDueDate(undefined, TODAY)).toBe('2026-12-24');
  });

  it('يكتشف الطلب المتقادم', () => {
    expect(isPastDue('2026-12-16', TODAY)).toBe(true);
    expect(isPastDue('2026-12-17', TODAY)).toBe(false);
    expect(isPastDue('2026-12-30', TODAY)).toBe(false);
  });

  it('يحسب الأيام المتبقية ولا يعطي سالبًا', () => {
    expect(daysUntilDue('2026-12-25', TODAY)).toBe(8);
    expect(daysUntilDue('2026-12-01', TODAY)).toBe(0);
  });
});

describe('مفتاح الفرز', () => {
  it('الحرجة دائمًا فوق العادية حتى لو استحقاقها أبعد', () => {
    const criticalLate = sortScore('critical', '2026-12-30', TODAY);
    const normalSoon = sortScore('normal', '2026-12-18', TODAY);
    expect(criticalLate).toBeGreaterThan(normalSoon);
  });

  it('نفس المستوى: أقرب استحقاق يفوز', () => {
    const soon = sortScore('high', '2026-12-18', TODAY);
    const late = sortScore('high', '2026-12-28', TODAY);
    expect(soon).toBeGreaterThan(late);
  });
});
