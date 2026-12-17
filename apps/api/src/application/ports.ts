/** منافذ البنية — تجريدات تقنية يحتاجها التطبيق ويوفرها الإقلاع. */
export interface Clock {
  /** تاريخ ISO قصير لليوم الحالي YYYY-MM-DD (بتوقيت UTC). */
  todayIso(): string;
  /** الطابع الزمني الكامل ISO-8601. */
  nowIso(): string;
}

export interface IdGenerator {
  /** معرف فريد قصير آمن للعناوين. */
  next(): string;
}
