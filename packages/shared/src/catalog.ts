import type { City } from './schemas';

/**
 * كتالوج المدن اليمنية المشمولة بالمنصة — بيانات مرجعية منقّحة بالشيفرة.
 * «بنك دم» تعني وجود بنك دم أو مستشفى بشعبة بنك دم عاملة في المدينة؛
 * قابلة للتوسعة بمساهمة مجتمعية دون لمس منطق الأعمال.
 */
export const YEMENI_CITIES: readonly City[] = [
  { id: 'sanaa', nameAr: 'صنعاء', governorateAr: 'أمانة العاصمة', hasBloodBank: true },
  { id: 'aden', nameAr: 'عدن', governorateAr: 'عدن', hasBloodBank: true },
  { id: 'taiz', nameAr: 'تعز', governorateAr: 'تعز', hasBloodBank: true },
  { id: 'al-hudaydah', nameAr: 'الحديدة', governorateAr: 'الحديدة', hasBloodBank: true },
  { id: 'ibb', nameAr: 'إب', governorateAr: 'إب', hasBloodBank: true },
  { id: 'dhamar', nameAr: 'ذمار', governorateAr: 'ذمار', hasBloodBank: true },
  { id: 'marib', nameAr: 'مأرب', governorateAr: 'مأرب', hasBloodBank: true },
  { id: 'al-mukalla', nameAr: 'المكلا', governorateAr: 'حضرموت الساحل', hasBloodBank: true },
  { id: 'seiyun', nameAr: 'سيئون', governorateAr: 'حضرموت وادي', hasBloodBank: true },
  { id: 'hajjah', nameAr: 'حجة', governorateAr: 'حجة', hasBloodBank: true },
  { id: 'saada', nameAr: 'صعدة', governorateAr: 'صعدة', hasBloodBank: false },
  { id: 'al-bayda', nameAr: 'البيضاء', governorateAr: 'البيضاء', hasBloodBank: false },
  { id: 'amran', nameAr: 'عمران', governorateAr: 'عمران', hasBloodBank: false },
  { id: 'raymah', nameAr: 'ريمّة', governorateAr: 'محافظة ريمة', hasBloodBank: false },
  { id: 'al-mahwit', nameAr: 'المحويت', governorateAr: 'المحويت', hasBloodBank: false },
  { id: 'lahj', nameAr: 'لحج', governorateAr: 'لحج', hasBloodBank: false },
  { id: 'abyan', nameAr: 'أبين', governorateAr: 'أبين', hasBloodBank: false },
  { id: 'shabwa', nameAr: 'شبوة', governorateAr: 'شبوة', hasBloodBank: false },
  { id: 'al-dhale', nameAr: 'الضالع', governorateAr: 'الضالع', hasBloodBank: false },
  { id: 'al-mahrah', nameAr: 'المهره', governorateAr: 'المهرة', hasBloodBank: false },
];

/** كل مدن الكتالوج مفهرسة بالمعرف — للتحقق السريع في حالات الاستخدام. */
export const CITY_INDEX: ReadonlyMap<string, City> = new Map(
  YEMENI_CITIES.map((city) => [city.id, city]),
);

/** هل المعرف مدينة معروفة في الكتالوج؟ */
export function isKnownCity(cityId: string): boolean {
  return CITY_INDEX.has(cityId);
}

/** اسم المدينة العربي بمعرفه — للعرض أو الفشل الودود عند المجهول. */
export function cityDisplayName(cityId: string): string | null {
  return CITY_INDEX.get(cityId)?.nameAr ?? null;
}
