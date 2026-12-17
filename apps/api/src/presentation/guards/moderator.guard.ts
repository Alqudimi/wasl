import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { ModeratorKeyError } from '../../domain/errors';
import { provideConfig } from '../../config/config.provider';

/**
 * حارس المشرف — يحمي مسارات المراجعة بمفتاح من متغيرات البيئة.
 * إن لم يُضبط MODERATOR_KEY فالمسارات مقفلة تمامًا (آمن افتراضيًا).
 */
@Injectable()
export class ModeratorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const config = provideConfig();
    if (!config.MODERATOR_KEY) {
      throw new ModeratorKeyError();
    }
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const provided = request.headers['x-moderator-key'];
    if (typeof provided !== 'string' || provided !== config.MODERATOR_KEY) {
      throw new ModeratorKeyError();
    }
    return true;
  }
}
