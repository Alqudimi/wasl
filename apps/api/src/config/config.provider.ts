import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';
import { ConfigurationError } from '../domain/errors';

/**
 * إعدادات التشغيل — تُقرأ من متغيرات البيئة وتُتحقق بمخطط Zod مرة واحدة عند الإقلاع.
 * الفشل في الإعداد يُكتشف فورًا (Fail Fast) بدل اكتشافه في أول طلب.
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
  DB_PATH: z.string().min(1).default('./data/wasl.db'),
  PERSISTENCE: z.enum(['sqlite', 'memory']).default('sqlite'),
  CORS_ORIGIN: z.string().default('*'),
  RATE_LIMIT_CAPACITY: z.coerce.number().int().positive().default(120),
  RATE_LIMIT_REFILL_PER_MINUTE: z.coerce.number().positive().default(60),
  MODERATOR_KEY: z.string().min(8).optional(),
  SEED_DEMO: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
});

export type AppConfig = z.infer<typeof EnvSchema>;

let cachedConfig: AppConfig | null = null;

export function provideConfig(): AppConfig {
  if (cachedConfig) {
    return cachedConfig;
  }
  loadDotenv();
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'value'}: ${issue.message}`)
      .join(' | ');
    throw new ConfigurationError('إعدادات البيئة غير صالحة — راجع ملف .env', issues);
  }
  cachedConfig = parsed.data;
  return cachedConfig;
}
