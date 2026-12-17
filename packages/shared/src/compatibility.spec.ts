import { describe, expect, it } from 'vitest';
import { BLOOD_TYPES } from './schemas';
import {
  compatibilityResult,
  compatibleDonorsFor,
  compatibleRecipientsFor,
  fullCompatibilityTable,
  isCompatible,
  matchQuality,
  summarizeCompatibility,
} from './compatibility';

describe('مصفوفة توافق ABO/Rh', () => {
  it('المتبرع الشامل O- يتبرع لكل الفصائل الثماني', () => {
    expect(compatibleRecipientsFor('O-')).toEqual(BLOOD_TYPES);
  });

  it('المستقبل الشامل AB+ يتلقى من كل الفصائل الثماني', () => {
    expect(compatibleDonorsFor('AB+')).toEqual(BLOOD_TYPES);
  });

  it('المتبرع AB+ لا يتبرع إلا لفئته', () => {
    expect(compatibleRecipientsFor('AB+')).toEqual(['AB+']);
  });

  it('المتبرع الموجب لا يتبرع لصمام سالب أبدًا', () => {
    for (const donor of BLOOD_TYPES) {
      if (donor.endsWith('+')) {
        for (const recipient of BLOOD_TYPES.filter((t) => t.endsWith('-'))) {
          expect(isCompatible(donor, recipient)).toBe(false);
        }
      }
    }
  });

  it('المتبرع السالب يتبرع لنظيره الموجب من نفس فئة ABO', () => {
    expect(isCompatible('O-', 'O+')).toBe(true);
    expect(isCompatible('A-', 'A+')).toBe(true);
    expect(isCompatible('B-', 'B+')).toBe(true);
    expect(isCompatible('AB-', 'AB+')).toBe(true);
  });

  it('فصيلة A لا تتبرع لفصيلة B — عدم توافق ABO', () => {
    expect(isCompatible('A+', 'B+')).toBe(false);
    expect(isCompatible('B-', 'A-')).toBe(false);
    expect(isCompatible('O+', 'AB-')).toBe(false);
  });

  it('كل فصيلة تتبرع لنفسها (تطابق تام)', () => {
    for (const type of BLOOD_TYPES) {
      expect(isCompatible(type, type)).toBe(true);
    }
  });

  it('مشتقة «مستقبِلو الفصيلة» متسقة مع «مستقبِلات المتبرع»', () => {
    for (const donor of BLOOD_TYPES) {
      for (const recipient of compatibleRecipientsFor(donor)) {
        expect(compatibleDonorsFor(recipient)).toContain(donor);
      }
    }
  });
});

describe('جودة المطابقة', () => {
  it('نفس الفصيلة تطابق تام', () => {
    expect(matchQuality('O+', 'O+')).toBe('exact');
  });

  it('فصيلة متوافقة دون تطابق — توافق', () => {
    expect(matchQuality('O-', 'A+')).toBe('compatible');
    expect(matchQuality('B-', 'AB+')).toBe('compatible');
  });

  it('فصيلة غير متوافقة — لا شيء', () => {
    expect(matchQuality('A+', 'O-')).toBe('none');
  });
});

describe('جدول التوافق الكامل والنتائج', () => {
  it('الجدول يغطي الفصائل الثماني', () => {
    const table = fullCompatibilityTable();
    expect(table).toHaveLength(8);
    expect(table.map((row) => row.donor).sort()).toEqual([...BLOOD_TYPES].sort());
  });

  it('نتيجة التوافق تحمل شرحًا عربيًا لا يكون فارغًا', () => {
    const result = compatibilityResult('B-');
    expect(result.bloodType).toBe('B-');
    expect(result.summary).toContain('B سالب');
    expect(result.compatibleDonors.length).toBeGreaterThan(0);
  });

  it('الملخص يذكر عدد الفصائل صحيحًا', () => {
    const summary = summarizeCompatibility('AB+');
    expect(summary).toContain('تتبرع لـ 1');
    expect(summary).toContain('وتتلقى من 8');
  });
});
