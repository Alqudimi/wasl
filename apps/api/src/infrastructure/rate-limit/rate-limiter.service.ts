import { Injectable } from '@nestjs/common';
import { createBucket, tryConsume, type TokenBucketState } from './token-bucket';
import { provideConfig } from '../../config/config.provider';

/**
 * خدمة حد المعدل — دلو لكل عنوان IP، في الذاكرة.
 * يحمي نقاط الكتابة من الغرغرة؛ القراءة العامة خفيفة فتُترك مفتوحة.
 */
@Injectable()
export class RateLimiterService {
  private readonly buckets = new Map<string, TokenBucketState>();

  private readonly capacity: number;
  private readonly refillPerMinute: number;

  constructor() {
    const config = provideConfig();
    this.capacity = config.RATE_LIMIT_CAPACITY;
    this.refillPerMinute = config.RATE_LIMIT_REFILL_PER_MINUTE;
  }

  /** هل يُسمح لهذا العنوان بطلب كتابة الآن؟ */
  allow(key: string): boolean {
    const now = Date.now();
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = createBucket(this.capacity, this.refillPerMinute, now);
      this.buckets.set(key, bucket);
    }
    return tryConsume(bucket, this.capacity, this.refillPerMinute, now);
  }
}
