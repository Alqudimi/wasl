import { describe, expect, it } from 'vitest';
import {
  BLOOD_TYPES,
  CitySchema,
  DonationRequestCreateSchema,
  EligibilityQuerySchema,
  PledgeCreateSchema,
  PhoneSchema,
} from './schemas';
import { YEMENI_CITIES } from './catalog';

const validRequest = {
  hospitalName: 'مستشفى الثورة العام',
  cityId: 'sanaa',
  bloodType: 'O-' as const,
  unitsNeeded: 3,
  urgency: 'critical' as const,
  contactName: 'أبو أحمد',
  contactPhone: '+967 771 234 567',
  submittedBy: 'hospital' as const,
};

describe('مخطط طلب التبرع', () => {
  it('يقبل طلبًا كاملًا سليمًا', () => {
    const parsed = DonationRequestCreateSchema.parse(validRequest);
    expect(parsed.submittedBy).toBe('hospital');
    expect(parsed.unitsNeeded).toBe(3);
  });

  it('يرفض فصيلة دم غير قياسية', () => {
    expect(() => DonationRequestCreateSchema.parse({ ...validRequest, bloodType: 'C+' })).toThrow();
  });

  it('يرفض عدد وحدات صفرًا أو سالبًا أو فوق الحد', () => {
    expect(() => DonationRequestCreateSchema.parse({ ...validRequest, unitsNeeded: 0 })).toThrow();
    expect(() => DonationRequestCreateSchema.parse({ ...validRequest, unitsNeeded: 11 })).toThrow();
  });

  it('يرفض تاريخ استحقاق بصيغة فاسدة', () => {
    expect(() => DonationRequestCreateSchema.parse({ ...validRequest, dueDate: '25/12/2026' })).toThrow();
  });

  it('يقص المسافات في اسم المستشفى ويتحقق من الحد الأدنى', () => {
    expect(() => DonationRequestCreateSchema.parse({ ...validRequest, hospitalName: '  ' })).toThrow();
  });

  it('يرفض سياق مريض يخترق حد الطول 280 حرفًا', () => {
    const longContext = 'أ'.repeat(281);
    expect(() => DonationRequestCreateSchema.parse({ ...validRequest, patientContext: longContext })).toThrow();
  });
});

describe('مخطط الهاتف اليمني', () => {
  it('يقبل الأشكال المحلية والدولية', () => {
    expect(PhoneSchema.safeParse('+967 771 234 567').success).toBe(true);
    expect(PhoneSchema.safeParse('771-234-567').success).toBe(true);
    expect(PhoneSchema.safeParse('771234567').success).toBe(true);
  });

  it('يرفض الحروف والأرقام الناقصة', () => {
    expect(PhoneSchema.safeParse('abc-def-ghi').success).toBe(false);
    expect(PhoneSchema.safeParse('123').success).toBe(false);
  });
});

describe('مخطط الاستعلام عن الأهلية', () => {
  it('يملأ الافتراضيات تلقائيًا', () => {
    const parsed = EligibilityQuerySchema.parse({ birthYear: 2000, sex: 'male', weightKg: 70 });
    expect(parsed.donationType).toBe('whole_blood');
    expect(parsed.deferralReasons).toEqual([]);
  });

  it('يرفض وزنًا مستحيلًا أو سنة ميلاد مستحيلة', () => {
    expect(() => EligibilityQuerySchema.parse({ birthYear: 2000, sex: 'male', weightKg: 5 })).toThrow();
    expect(() => EligibilityQuerySchema.parse({ birthYear: 1899, sex: 'male', weightKg: 70 })).toThrow();
  });

  it('يرفض مانعًا مؤقتًا غير معروف', () => {
    expect(() =>
      EligibilityQuerySchema.parse({
        birthYear: 2000,
        sex: 'female',
        weightKg: 65,
        deferralReasons: ['space_travel_last_year'],
      }),
    ).toThrow();
  });
});

describe('مخطط التعهد', () => {
  it('يقيد الوحدات بالتعهد بوحدة أو اثنتين', () => {
    expect(() => PledgeCreateSchema.parse({ donorName: 'أبو محمد', donorPhone: '771000000', donorBloodType: 'O+', units: 3 })).toThrow();
    const parsed = PledgeCreateSchema.parse({ donorName: 'أبو محمد', donorPhone: '771000000', donorBloodType: 'O+', units: 1 });
    expect(parsed.units).toBe(1);
  });
});

describe('كتالوج المدن', () => {
  it('كل مدينة تمر بمخطط المدينة', () => {
    for (const city of YEMENI_CITIES) {
      expect(CitySchema.safeParse(city).success).toBe(true);
    }
  });

  it('المعرفات فريدة والحروف لاتينية صغيرة فقط', () => {
    const ids = YEMENI_CITIES.map((city) => city.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z-]+$/);
    }
  });
});

describe('الفصائل', () => {
  it('ثمانية ترميزات قياسية فقط', () => {
    expect(BLOOD_TYPES).toEqual(['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']);
  });
});
