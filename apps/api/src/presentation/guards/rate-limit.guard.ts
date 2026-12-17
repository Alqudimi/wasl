import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable, Inject } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { RateLimiterService } from '../../infrastructure/rate-limit/rate-limiter.service';

/**
 * حارس حد المعدل — يحمي نقاط الكتابة (طلبات وتعهدات) من الغرغرة.
 * دلو رموز لكل عنوان IP في الذاكرة؛ القراءة العامة خفيفة فتُترك مفتوحة.
 * الحقن صريح بـ @Inject لأن tsx/esbuild لا يبعث ميتاداتا الأنواع (درس موثق في ARCHITECTURE.md).
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    @Inject(RateLimiterService)
    private readonly limiter: RateLimiterService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const ip = request.ip ?? 'unknown';
    if (this.limiter.allow(ip)) {
      return true;
    }
    throw new HttpException('تجاوزت حد المعدل — انتظر قليلًا ثم أعد المحاولة', HttpStatus.TOO_MANY_REQUESTS);
  }
}
