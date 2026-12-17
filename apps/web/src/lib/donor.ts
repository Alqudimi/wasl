import { computeAge, evaluateEligibility, parseIsoDate, type EligibilityQuery, type EligibilityResult } from '@wasl/shared';

/**
 * بطاقة المتبرع المحلية — بيانات المتبرع تعيش في جهازه حصرًا (localStorage).
 * لا شيء من هذه البيانات يُرسل للخادم؛ التقييم يتم في المتصفح بالمحرك المشترك نفسه.
 */

export interface DonorProfile {
  birthYear: number;
  sex: 'male' | 'female';
  weightKg: number;
  bloodType: string;
  lastDonationDate?: string;
}

const STORAGE_KEY = 'wasl.donor-profile.v1';

export function loadDonorProfile(): DonorProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as DonorProfile;
    if (
      typeof parsed.birthYear !== 'number' ||
      (parsed.sex !== 'male' && parsed.sex !== 'female') ||
      typeof parsed.weightKg !== 'number'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDonorProfile(profile: DonorProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export function clearDonorProfile(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** التقييم المحلي بالكامل — يعمل دون اتصال وبتاريخ الجهاز. */
export function evaluateLocally(profile: DonorProfile, extraDeferrals: string[] = []): EligibilityResult {
  const query: EligibilityQuery = {
    birthYear: profile.birthYear,
    sex: profile.sex,
    weightKg: profile.weightKg,
    donationType: 'whole_blood',
    lastDonationDate: profile.lastDonationDate,
    deferralReasons: extraDeferrals as EligibilityQuery['deferralReasons'],
  };
  return evaluateEligibility(query, new Date());
}

/** سن المتبرع الحالي — لعرضه في البطاقة. */
export function currentAge(birthYear: number): number {
  return computeAge(birthYear, new Date());
}

/** بقاء فترة الانتظار بالأيام حتى موعد التبرع القادم. */
export function daysUntilNextDonation(lastDonationDate: string): number | null {
  const last = parseIsoDate(lastDonationDate);
  if (!last) {
    return null;
  }
  const next = new Date(last.getTime() + 90 * 86_400_000);
  return Math.max(0, Math.ceil((next.getTime() - Date.now()) / 86_400_000));
}
