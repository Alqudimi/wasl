/**
 * أخطاء النطاق — كل خطأ أعمال يحمل حالة HTTP ورمزًا ثابتًا،
 * والفلتر العالمي هو من يترجمها إلى استجابة موحدة.
 */
export class DomainError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}

/** 404 — العنصر غير موجود. */
export class NotFoundError extends DomainError {
  constructor(what: string) {
    super(`${what} غير موجود`, 404, 'NOT_FOUND');
  }
}

/** 409 — طلب مكرر لنفس المستشفى والهاتف والفصيلة خلال آخر 24 ساعة. */
export class DuplicateRequestError extends DomainError {
  constructor() {
    super('يوجد طلب مطابق لنفس المستشفى ورقم الاتصال والفصيلة خلال آخر 24 ساعة — تحقق من حالة الطلب القائم أولًا', 409, 'DUPLICATE_REQUEST');
  }
}

/** 409 — التعهد فوق الوحدات المطلوبة أو الطلب مغلق. */
export class RequestClosedError extends DomainError {
  constructor(why: string) {
    super(why, 409, 'REQUEST_CLOSED');
  }
}

/** 409 — انتقال حالة غير مشروع (اعتماد طلب معتمد مثلًا). */
export class InvalidTransitionError extends DomainError {
  constructor(from: string, to: string) {
    super(`لا يمكن الانتقال من حالة «${from}» إلى «${to}»`, 409, 'INVALID_TRANSITION');
  }
}

/** 403 — مسار مراجعة دون مفتاح مشرف صالح أو بدون ضبط المفتاح أصلًا. */
export class ModeratorKeyError extends DomainError {
  constructor() {
    super('مسار المراجعة محمي — أرسل الترويسة x-moderator-key بالمفتاح الصحيح', 403, 'MODERATOR_KEY_REQUIRED');
  }
}

/** 500 — إعداد بيئة فاسد يُكتشف عند الإقلاع. */
export class ConfigurationError extends DomainError {
  constructor(message: string, details?: unknown) {
    super(message, 500, 'CONFIG_ERROR', details);
  }
}
