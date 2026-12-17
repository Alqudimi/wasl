/** الثوابت العامة للمنصة — مصدر واحد للحقيقة لكل التطبيقات. */

export const APP_NAME_AR = 'وصل' as const;
export const APP_NAME_EN = 'Wasl' as const;
export const APP_TAGLINE_AR = 'وصل يربط المتبرع بالحالة — فصيلتك تنقذ حياة اليوم' as const;
export const APP_TAGLINE_EN = 'Wasl connects blood donors with patients in need across Yemen' as const;
export const APP_DESCRIPTION_AR =
  'منصة يمنية مفتوحة المصدر لربط المتبرعين التطوعيين بالدم بالحالات المحتاجة: توافق فصائل، أهلية التبرع، طلبات موثقة من بنوك الدم، وتعمل دون اتصال' as const;

export const API_PREFIX = 'v1' as const;
export const VERSION = '0.1.0' as const;
export const HOMEPAGE_URL = 'https://github.com/Alqudimi/wasl' as const;
export const REPOSITORY_URL = 'https://github.com/Alqudimi/wasl' as const;

/** إخلاء مسؤولية طبي — يظهر في كل نتيجة أهلية وفي الواجهة. */
export const MEDICAL_DISCLAIMER_AR =
  'النتيجة إرشادية ولا تغني عن فحص بنك الدم الطبي قبل التبرع — القرار النهائي دائمًا للطبيب المعالج' as const;

/** عدد ساعات صلاحية الطلب قبل اعتباره متقادمًا إذا لم يُحدد تاريخ استحقاق. */
export const DEFAULT_DUE_DAYS = 7 as const;
