import { describe, expect, it } from 'vitest';
import { createBucket, tryConsume } from './token-bucket';

describe('دلو الرموز', () => {
  it('يسمح حتى نفاد السعة ثم يرفض', () => {
    const bucket = createBucket(3, 60, 0);
    expect(tryConsume(bucket, 3, 60, 1)).toBe(true);
    expect(tryConsume(bucket, 3, 60, 2)).toBe(true);
    expect(tryConsume(bucket, 3, 60, 3)).toBe(true);
    expect(tryConsume(bucket, 3, 60, 4)).toBe(false);
  });

  it('يعيد الملء مع مرور الوقت', () => {
    const bucket = createBucket(2, 120, 0); // رمزان في الدقيقة
    tryConsume(bucket, 2, 120, 1);
    tryConsume(bucket, 2, 120, 2);
    expect(tryConsume(bucket, 2, 120, 3)).toBe(false);
    // بعد 30 ثانية = نصف رمز... بعد دقيقة كاملة يملأ رمزين
    expect(tryConsume(bucket, 2, 120, 62_000)).toBe(true);
  });

  it('لا يتجاوز السعة مهما طال الزمن', () => {
    const bucket = createBucket(5, 60, 0);
    tryConsume(bucket, 5, 60, 1);
    // ساعة كاملة تمر
    expect(tryConsume(bucket, 5, 60, 3_600_000)).toBe(true);
    expect(bucket.tokens).toBeLessThanOrEqual(5);
  });
});
