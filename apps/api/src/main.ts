import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { API_PREFIX, APP_NAME_AR } from '@wasl/shared';
import { AppModule } from './app.module';
import { provideConfig } from './config/config.provider';
import { DomainExceptionFilter } from './presentation/filters/domain-exception.filter';

/** نقطة إقلاع الخدمة — الإعدادات تُتحقق أولًا (Fail Fast) قبل أي شيء. */
async function bootstrap(): Promise<void> {
  const config = provideConfig();

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: true }),
    { logger: ['error', 'warn', 'log'] },
  );

  app.enableCors({
    origin: config.CORS_ORIGIN === '*' ? true : config.CORS_ORIGIN.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'x-moderator-key'],
  });

  app.setGlobalPrefix(API_PREFIX, { exclude: ['health'] });
  app.useGlobalFilters(new DomainExceptionFilter());
  app.enableShutdownHooks();

  await app.listen(config.PORT, '0.0.0.0');
  Logger.log(
    `${APP_NAME_AR} API يعمل على ${await app.getUrl()}/${API_PREFIX} — بيئة ${config.NODE_ENV}`,
    'Wasl',
  );
}

void bootstrap();
