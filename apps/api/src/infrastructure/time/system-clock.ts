import type { Clock } from '../../application/ports';

/** ساعة النظام الحقيقية — توقيت UTC في كل الطوابع الزمنية. */
export class SystemClock implements Clock {
  todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }

  nowIso(): string {
    return new Date().toISOString();
  }
}
