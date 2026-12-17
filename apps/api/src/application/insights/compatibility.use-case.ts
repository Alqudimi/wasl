import {
  BloodTypeSchema,
  CITY_INDEX,
  BLOOD_TYPES,
  compatibilityResult,
  type City,
  type CompatibilityResult,
} from '@wasl/shared';

/** حالة الاستخدام: الاستعلام عن توافق فصيلة — نقطة API عامة تعليمية وتشغيلية. */
export class CheckCompatibilityUseCase {
  execute(bloodTypeInput: unknown): CompatibilityResult {
    const bloodType = BloodTypeSchema.parse(bloodTypeInput);
    return compatibilityResult(bloodType);
  }

  /** الجدول الكامل للفصائل الثماني — يخدم نقطة /v1/compatibility دون استعلام. */
  fullTable(): CompatibilityResult[] {
    return BLOOD_TYPES.map((type) => compatibilityResult(type));
  }
}

/** حالة الاستخدام: قائمة المدن المشمولة — كتالوج مرجعي ثابت. */
export class ListCitiesUseCase {
  execute(): City[] {
    return [...CITY_INDEX.values()];
  }
}
