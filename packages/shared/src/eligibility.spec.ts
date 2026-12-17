import { describe, expect, it } from 'vitest';
import type { EligibilityQuery } from './schemas';
import {
  ELIGIBILITY_RULES,
  addDays,
  computeAge,
  daysBetween,
  evaluateEligibility,
  parseIsoDate,
  requiredIntervalDays,
  toIsoDate,
} from './eligibility';

const TODAY = parseIsoDate('2026-12-17') as Date;

function baseQuery(overrides: Partial<EligibilityQuery> = {}): EligibilityQuery {
  return {
    birthYear: 1998,
    sex: 'male' as const,
    weightKg: 72,
    donationType: 'whole_blood' as const,
    deferralReasons: [] as EligibilityQuery['deferralReasons'],
    ...overrides,
  };
}

describe('دوال التاريخ', () => {
  it('تقرأ تاريخًا ISO صحيحًا وتعيد منتصف ليل UTC', () => {
    const date = parseIsoDate('2026-12-17');
    expect(date).not.toBeNull();
    expect(date?.toISOString()).toBe('2026-12-17T00:00:00.000Z');
  });

  it('ترفض صيغًا فاسدة', () => {
    expect(parseIsoDate('17-12-2026')).toBeNull();
    expect(parseIsoDate('2026/12/17')).toBeNull();
    expect(parseIsoDate('')).toBeNull();
  });

  it('تحسب العمر من سنة الميلاد', () => {
    expect(computeAge(2000, TODAY)).toBe(26);
  });

  it('فرق الأيام موجب من الأقدم إلى الأحدث', () => {
    expect(daysBetween(parseIsoDate('2026-12-01') as Date, TODAY)).toBe(16);
  });

  it('تجمع الأيام وتعيد ISO', () => {
    expect(addDays('2026-12-17', 14)).toBe('2026-12-31');
    expect(toIsoDate(TODAY)).toBe('2026-12-17');
  });
});

describe('فترات الانتظار', () => {
  it('الدم الكامل: 90 يومًا للرجال و120 للنساء', () => {
    expect(requiredIntervalDays('whole_blood', 'male')).toBe(90);
    expect(requiredIntervalDays('whole_blood', 'female')).toBe(120);
  });

  it('الصفائح: 14 يومًا لكل الأجناس', () => {
    expect(requiredIntervalDays('platelets', 'male')).toBe(14);
    expect(requiredIntervalDays('platelets', 'female')).toBe(14);
  });

  it('الثوابت معلنة ومتسقة', () => {
    expect(ELIGIBILITY_RULES.MIN_AGE).toBe(18);
    expect(ELIGIBILITY_RULES.MAX_AGE).toBe(60);
    expect(ELIGIBILITY_RULES.MIN_WEIGHT_KG).toBe(50);
  });
});

describe('تقييم الأهلية', () => {
  it('متبرع سليم بلا تبرع سابق = مؤهل فورًا', () => {
    const result = evaluateEligibility(baseQuery(), TODAY);
    expect(result.eligible).toBe(true);
    expect(result.nextEligibleDate).toBeNull();
    expect(result.checks.filter((c) => !c.passed && c.blocking)).toHaveLength(0);
  });

  it('رفض من هم دون 18 عامًا', () => {
    const result = evaluateEligibility(baseQuery({ birthYear: 2009 }), TODAY);
    expect(result.eligible).toBe(false);
    const ageCheck = result.checks.find((c) => c.id === 'age');
    expect(ageCheck?.passed).toBe(false);
    expect(ageCheck?.detail).toContain('17 سنة');
  });

  it('رفض من فوق 60 عامًا بتفصيل ودود', () => {
    const result = evaluateEligibility(baseQuery({ birthYear: 1960 }), TODAY);
    expect(result.eligible).toBe(false);
    expect(result.checks.find((c) => c.id === 'age')?.detail).toContain('66 سنة');
  });

  it('حدود العمر: 18 و60 مقبولان تمامًا', () => {
    const young = evaluateEligibility(baseQuery({ birthYear: 2008 }), TODAY);
    expect(young.checks.find((c) => c.id === 'age')?.passed).toBe(true);
    const senior = evaluateEligibility(baseQuery({ birthYear: 1966 }), TODAY);
    expect(senior.checks.find((c) => c.id === 'age')?.passed).toBe(true);
  });

  it('رفض الوزن دون 50 كغ', () => {
    const result = evaluateEligibility(baseQuery({ weightKg: 49.5 }), TODAY);
    expect(result.eligible).toBe(false);
    expect(result.checks.find((c) => c.id === 'weight')?.detail).toContain('49.5');
  });

  it('الوزن 50 كغ بالضبط مقبول', () => {
    const result = evaluateEligibility(baseQuery({ weightKg: 50 }), TODAY);
    expect(result.eligible).toBe(true);
  });

  it('فترة انتظار لم تكتمل: تحجب وتحدد التاريخ المتبقي', () => {
    const lastDonation = '2026-11-01';
    const result = evaluateEligibility(baseQuery({ lastDonationDate: lastDonation }), TODAY);
    expect(result.eligible).toBe(false);
    expect(result.daysRemaining).toBe(44); // 90 يومًا من 1 نوفمبر تنتهي 30 يناير → 44 يومًا من اليوم
    expect(result.nextEligibleDate).toBe(addDays(lastDonation, 90));
    expect(result.nextEligibleDate).toBe('2027-01-30');
  });

  it('فترة انتظار اكتملت: مؤهل', () => {
    const lastDonation = '2026-06-01'; // أكثر من 90 يومًا قبل اليوم
    const result = evaluateEligibility(baseQuery({ lastDonationDate: lastDonation }), TODAY);
    expect(result.eligible).toBe(true);
    expect(result.daysRemaining).toBe(0);
  });

  it('النساء بعد دم كامل تنتظر 120 يومًا لا 90', () => {
    const lastDonation = '2026-09-01'; // 107 أيام مضت
    const female = evaluateEligibility(baseQuery({ sex: 'female', lastDonationDate: lastDonation }), TODAY);
    expect(female.eligible).toBe(false); // 120 يومًا تنتهي 30 ديسمبر → متبقٍ
    const male = evaluateEligibility(baseQuery({ sex: 'male', lastDonationDate: lastDonation }), TODAY);
    expect(male.eligible).toBe(true); // 90 يومًا اكتملت
    expect(female.nextEligibleDate).toBe(addDays(lastDonation, 120));
  });

  it('الصفائح فترتها 14 يومًا فقط', () => {
    const before = evaluateEligibility(baseQuery({ donationType: 'platelets', lastDonationDate: '2026-12-10' }), TODAY);
    expect(before.eligible).toBe(false); // مرت 7 أيام فقط من 14
    expect(before.daysRemaining).toBe(7);
    const after = evaluateEligibility(baseQuery({ donationType: 'platelets', lastDonationDate: '2026-12-01' }), TODAY);
    expect(after.eligible).toBe(true); // مرت 16 يومًا
  });

  it('كل مانع مؤقت يحجب ويظهر بعنوانه العربي', () => {
    const result = evaluateEligibility(
      baseQuery({ deferralReasons: ['fever_last_14_days', 'tattoo_piercing_last_6_months'] }),
      TODAY,
    );
    expect(result.eligible).toBe(false);
    const blocking = result.checks.filter((c) => !c.passed && c.blocking);
    expect(blocking).toHaveLength(2);
    expect(result.checks.some((c) => c.detail.includes('حمى'))).toBe(true);
    expect(result.checks.some((c) => c.detail.includes('وشم'))).toBe(true);
  });

  it('المانع يمنع حتى مع فترة انتظار مكتملة', () => {
    const result = evaluateEligibility(
      baseQuery({ lastDonationDate: '2026-01-01', deferralReasons: ['anemia_diagnosed'] }),
      TODAY,
    );
    expect(result.eligible).toBe(false);
  });

  it('النتيجة تحمل إخلاء المسؤولية الطبي دائمًا', () => {
    const result = evaluateEligibility(baseQuery(), TODAY);
    expect(result.disclaimer).toContain('إرشادية');
    expect(result.evaluatedOn).toBe('2026-12-17');
  });

  it('تاريخ آخر تبرع فاسد يحجب بفحص صريح', () => {
    const result = evaluateEligibility(baseQuery({ lastDonationDate: '2026-13-40' }), TODAY);
    expect(result.eligible).toBe(false);
    expect(result.checks.find((c) => c.id === 'interval')?.detail).toContain('YYYY-MM-DD');
  });
});
