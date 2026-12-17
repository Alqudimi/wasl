import {
  BLOOD_TYPES,
  type BloodType,
  type CompatibilityResult,
} from './schemas';

/**
 * محرك توافق فصائل الدم — شيفرة نقية بلا أي اعتماد خارجي،
 * تشغّل الواجهة والخادم والاختبارات بالمصفوفة نفسها.
 *
 * القاعدة: متبرع «صمام أحمر» (Rh سالب) لا يمكنه التبرع لمستقبل «موجب»؟
 * العكس صحيح — الصمام السالب (المتوتر المضاد D) يمتص الدم الموجب فقط في الحالات الحرجة،
 * لذا نُقيّد: المتبرع الموجب (D+) لا يتبرع لصمام سالب (D-)،
 * والمتبرع السالب يتبرع للجميع من فئته ABO فما فوق.
 */

/**
 * من يستطيع كل فصيلة التبرع لها (كريات حمراء) — مصفوفة ABO/Rh القياسية.
 * المرجع التربوي القياسي المعتمد عالميًا في بنوك الدم (نظام ABO وفصيلة Rh).
 */
export const CAN_DONATE_TO: Record<BloodType, readonly BloodType[]> = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // المتبرع الشامل
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'], // المستقبل الشامل — لا يتبرع إلا لفئته
};

/** الفصائل التي تتبرع لكل فصيلة — مشتقة من المصفوفة الأساسية بقلبها. */
function buildReceiveMap(): Record<BloodType, readonly BloodType[]> {
  const map: Record<BloodType, BloodType[]> = {
    'O-': [],
    'O+': [],
    'A-': [],
    'A+': [],
    'B-': [],
    'B+': [],
    'AB-': [],
    'AB+': [],
  };
  for (const donor of BLOOD_TYPES) {
    for (const recipient of CAN_DONATE_TO[donor]) {
      map[recipient].push(donor);
    }
  }
  return map;
}

export const CAN_RECEIVE_FROM: Record<BloodType, readonly BloodType[]> = buildReceiveMap();

/** أسماء الفصائل بالعربية لعرضها في الواجهة والتقارير. */
export const BLOOD_TYPE_LABELS_AR: Record<BloodType, string> = {
  'O-': 'O سالب',
  'O+': 'O موجب',
  'A-': 'A سالب',
  'A+': 'A موجب',
  'B-': 'B سالب',
  'B+': 'B موجب',
  'AB-': 'AB سالب',
  'AB+': 'AB موجب',
};

/** هل يمكن لهذه الفصيلة التبرع لهذه الفصيلة؟ */
export function isCompatible(donorType: BloodType, recipientType: BloodType): boolean {
  return CAN_DONATE_TO[donorType].includes(recipientType);
}

/** من يستطيع التبرع لهذه الفصيلة؟ */
export function compatibleDonorsFor(recipientType: BloodType): BloodType[] {
  return [...CAN_RECEIVE_FROM[recipientType]];
}

/** لهذه الفصيلة من تستطيع التبرع لها؟ */
export function compatibleRecipientsFor(donorType: BloodType): BloodType[] {
  return [...CAN_DONATE_TO[donorType]];
}

/** جودة المطابقة بين متبرع ومستقبل — أساس ترتيب النتائج في الواجهة. */
export function matchQuality(donorType: BloodType, recipientType: BloodType): 'exact' | 'compatible' | 'none' {
  if (donorType === recipientType) {
    return 'exact';
  }
  if (isCompatible(donorType, recipientType)) {
    return 'compatible';
  }
  return 'none';
}

/** الجدول الكامل للتوافق — يخدم نقطة API «المصفوفة» وصفحة التوافق في الواجهة. */
export function fullCompatibilityTable(): Array<{
  donor: BloodType;
  recipients: BloodType[];
}> {
  return BLOOD_TYPES.map((donor) => ({
    donor,
    recipients: compatibleRecipientsFor(donor),
  }));
}

/** شرح عربي مختصر لسطر التوافق — يظهر بجانب نتيجة الاستعلام. */
export function summarizeCompatibility(bloodType: BloodType): string {
  const donors = compatibleDonorsFor(bloodType);
  const recipients = compatibleRecipientsFor(bloodType);
  return `فصيلة ${BLOOD_TYPE_LABELS_AR[bloodType]} تتبرع لـ ${recipients.length} فصائل وتتلقى من ${donors.length} فصائل — المتوافق تامًا معها ${BLOOD_TYPE_LABELS_AR[bloodType]}`;
}

/** نتيجة توافق كاملة جاهزة للتسلسل عبر الـ API. */
export function compatibilityResult(bloodType: BloodType): CompatibilityResult {
  return {
    bloodType,
    compatibleDonors: compatibleDonorsFor(bloodType),
    compatibleRecipients: compatibleRecipientsFor(bloodType),
    summary: summarizeCompatibility(bloodType),
  };
}
