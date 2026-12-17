import { randomBytes } from 'node:crypto';
import type { IdGenerator } from '../../application/ports';

/** مولد معرفات قصير آمن تشفيري — 12 محرفًا من الأبجدية السداسية العشرية. */
export class CryptoIdGenerator implements IdGenerator {
  next(): string {
    return randomBytes(6).toString('hex');
  }
}
