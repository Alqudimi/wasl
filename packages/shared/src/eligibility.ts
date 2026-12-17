import {
  DEFERRAL_LABELS_AR,
  type EligibilityCheck,
  type EligibilityQuery,
  type EligibilityResult,
} from './schemas';
import { MEDICAL_DISCLAIMER_AR } from './constants';

/**
 * محرك أهلية التبرع بالدم — قواعد الفحص الذاتي قبل الوصول إلى بنك الدم.
 * القيم الرقمية تعكس الممارسة الشائعة في بنوك الدم اليمنية والعربية:
 * - العمر 18–60، الوزن 50 كغ فأكثر.
 * - فترة الانتظار للدم الكامل: 3 أشهر للرجال، 4 أشهر للنساء (ممارسة شائعة محافظة
 *   تقارب توصية منظمة الصحة العالمية 12/16 أسبوعًا).
 * - فترة الانتظار للصفائح: 14 يومًا لكل الأجناس.
 * المحرك إرشادي بحت — القرار النهائي دائمًا لفحص بنك الدم الطبي.
 */

export const ELIGIBILITY_RULES = {
  MIN_AGE: 18,
  MAX_AGE: 60,
  MIN_WEIGHT_KG: 50,
  INTERVAL_DAYS: {
    whole_blood: { male: 90, female: 120 },
    platelets: { male: 14, female: 14 },
  },
} as const;

const MS_PER_DAY = 86_400_000;

/** يقرأ تاريخ ISO قصير ويعيده كتاريخ منتصف الليل (بتوقيت UTC لتجنب انزياح المناطق). */
export function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return null;
  }
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** يحوّل تاريخًا إلى سلسلة ISO قصيرة. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** عمر تقريبي بالسنوات الكاملة اعتمادًا على سنة الميلاد وسنة اليوم. */
export function computeAge(birthYear: number, today: Date): number {
  return today.getUTCFullYear() - birthYear;
}

/** عدد الأيام الكاملة بين تاريخين (الأخير ناقص الأول، مقربًا للأسفل). */
export function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY);
}

/** تاريخ ISO بعد n يومًا من تاريخ مرجعي. */
export function addDays(iso: string, days: number): string {
  const base = parseIsoDate(iso);
  if (!base) {
    return iso;
  }
  return toIsoDate(new Date(base.getTime() + days * MS_PER_DAY));
}

/** فترة الانتظار المطلوبة بعد آخر تبرع (بالأيام) حسب النوع والجنس. */
export function requiredIntervalDays(donationType: EligibilityQuery['donationType'], sex: EligibilityQuery['sex']): number {
  const table = ELIGIBILITY_RULES.INTERVAL_DAYS[donationType];
  return sex === 'male' ? table.male : table.female;
}

/**
 * تقييم الأهلية الكامل — دالة نقية تعتمد على تاريخ اليوم الممرر (قابل للاختبار).
 * ترتيب الفحوص: العمر ثم الوزن ثم فترة الانتظار ثم الموانع المؤقتة.
 */
export function evaluateEligibility(query: EligibilityQuery, today: Date): EligibilityResult {
  const checks: EligibilityCheck[] = [];
  const todayIso = toIsoDate(today);
  const age = computeAge(query.birthYear, today);

  // 1) العمر
  if (age < ELIGIBILITY_RULES.MIN_AGE) {
    checks.push({
      id: 'age',
      label: 'العمر',
      passed: false,
      blocking: true,
      detail: `العمر ${age} سنة — التبرع يتطلب ${ELIGIBILITY_RULES.MIN_AGE} سنة فأكثر`,
    });
  } else if (age > ELIGIBILITY_RULES.MAX_AGE) {
    checks.push({
      id: 'age',
      label: 'العمر',
      passed: false,
      blocking: true,
      detail: `العمر ${age} سنة — الحد الأعلى للمتبرع النشط ${ELIGIBILITY_RULES.MAX_AGE} سنة، ويمكن للكبار التطوع بديلًا في تنظيم حملات التبرع`,
    });
  } else {
    checks.push({
      id: 'age',
      label: 'العمر',
      passed: true,
      blocking: true,
      detail: `العمر ${age} سنة — ضمن النطاق المسموح (${ELIGIBILITY_RULES.MIN_AGE}–${ELIGIBILITY_RULES.MAX_AGE})`,
    });
  }

  // 2) الوزن
  if (query.weightKg < ELIGIBILITY_RULES.MIN_WEIGHT_KG) {
    checks.push({
      id: 'weight',
      label: 'الوزن',
      passed: false,
      blocking: true,
      detail: `الوزن ${query.weightKg} كغ — الحد الأدنى للتبرع الآمن ${ELIGIBILITY_RULES.MIN_WEIGHT_KG} كغ`,
    });
  } else {
    checks.push({
      id: 'weight',
      label: 'الوزن',
      passed: true,
      blocking: true,
      detail: `الوزن ${query.weightKg} كغ — فوق الحد الأدنى`,
    });
  }

  // 3) فترة الانتظار بعد آخر تبرع
  let nextEligibleDate: string | null = null;
  let daysRemaining: number | null = null;
  if (query.lastDonationDate) {
    const last = parseIsoDate(query.lastDonationDate);
    if (last) {
      const interval = requiredIntervalDays(query.donationType, query.sex);
      const next = new Date(last.getTime() + interval * MS_PER_DAY);
      nextEligibleDate = toIsoDate(next);
      const remaining = daysBetween(today, next);
      daysRemaining = remaining > 0 ? remaining : 0;
      if (remaining > 0) {
        checks.push({
          id: 'interval',
          label: 'فترة الانتظار',
          passed: false,
          blocking: true,
          detail: `آخر تبرع ${query.lastDonationDate} — الفترة المطلوبة ${interval} يومًا، يتبقى ${daysRemaining} يومًا حتى ${nextEligibleDate}`,
        });
      } else {
        checks.push({
          id: 'interval',
          label: 'فترة الانتظار',
          passed: true,
          blocking: true,
          detail: `آخر تبرع ${query.lastDonationDate} — اكتملت فترة الانتظار (${interval} يومًا)`,
        });
      }
    } else {
      checks.push({
        id: 'interval',
        label: 'فترة الانتظار',
        passed: false,
        blocking: true,
        detail: 'تاريخ آخر تبرع غير صالح — أدخل الصيغة YYYY-MM-DD',
      });
    }
  } else {
    checks.push({
      id: 'interval',
      label: 'فترة الانتظار',
      passed: true,
      blocking: false,
      detail: 'لا يوجد تبرع سابق مسجل — لا فترة انتظار مطلوبة',
    });
  }

  // 4) الموانع المؤقتة ذاتية الإقرار
  for (const reason of query.deferralReasons) {
    checks.push({
      id: `defer:${reason}`,
      label: 'مانع مؤقت',
      passed: false,
      blocking: true,
      detail: DEFERRAL_LABELS_AR[reason] ?? 'مانع مؤقت غير معروف',
    });
  }

  const eligible = checks.every((check) => check.passed || !check.blocking);

  return {
    eligible,
    checks,
    nextEligibleDate,
    daysRemaining,
    evaluatedOn: todayIso,
    disclaimer: MEDICAL_DISCLAIMER_AR,
  };
}
