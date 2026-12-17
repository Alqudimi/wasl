/** تنسيقات عربية مشتركة — تعمل في الواجهة والخادم بلا اعتماد على مكتبة تواريخ. */

const GREGORIAN_MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

/** تاريخ ISO قصير إلى «17 ديسمبر 2026» — وnull للمدخلات الفاسدة. */
export function formatArabicDate(iso: string | null | undefined): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return null;
  }
  const [year, month, day] = iso.split('-').map((part) => Number(part));
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  return `${day} ${GREGORIAN_MONTHS_AR[month - 1]} ${year}`;
}

/**
 * عد تنازلي عربي صياغته سليمة: «اليوم»، «غدًا»، «بعد 3 أيام»، «انتهى».
 * تعتمد دالة الجمع على الصيغ العربية (واحد/اثنان/أرقام/عشرة فأكثر).
 */
export function formatCountdown(days: number): string {
  if (days <= 0) {
    return 'انتهت الفترة';
  }
  if (days === 1) {
    return 'غدًا';
  }
  if (days <= 10) {
    return `بعد ${days} أيام`;
  }
  return `بعد ${days} يومًا`;
}

/** تقدم الوحدات: «2 من 3 وحدات تغطيتها» مع صيغة الجمع العربية. */
export function formatUnitsProgress(pledged: number, needed: number): string {
  const neededLabel = needed === 1 ? 'وحدة واحدة' : `${needed} وحدات`;
  if (pledged >= needed) {
    return `اكتملت تغطية ${neededLabel}`;
  }
  return `${pledged} من ${neededLabel}`;
}

/** نسبة التغطية 0–100 مقربة — لشريط التقدم في الواجهة. */
export function unitsCoveragePercent(pledged: number, needed: number): number {
  if (needed <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((pledged / needed) * 100));
}

/**
 * صيغة الجمع العربية القياسية:
 * 0 → صفرية، 1 → مفرد، 2 → مثنى، 3–10 → جمع، 11+ → مفرد رقمي.
 */
export function arabicPlural(count: number, forms: { zero: string; one: string; two: string; few: string; many: string }): string {
  if (count === 0) {
    return forms.zero;
  }
  if (count === 1) {
    return forms.one;
  }
  if (count === 2) {
    return forms.two;
  }
  if (count >= 3 && count <= 10) {
    return forms.few.replace('{n}', String(count));
  }
  return forms.many.replace('{n}', String(count));
}
