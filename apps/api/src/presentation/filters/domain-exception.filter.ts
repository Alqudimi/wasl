import { Catch, type ExceptionFilter, type ArgumentsHost, HttpException } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { ZodError } from 'zod';
import { DomainError } from '../../domain/errors';

interface ErrorBody {
  statusCode: number;
  message: string;
  code?: string;
  details?: unknown;
}

/**
 * الفلتر العالمي للاستثناءات — النقطة الوحيدة التي تعرف كيف يُترجم
 * خطأ النطاق أو خطأ التحقق إلى استجابة HTTP موحدة الشكل.
 */
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<FastifyReply>();
    const body = this.toErrorBody(exception);
    void response.code(body.statusCode).send(body);
  }

  private toErrorBody(exception: unknown): ErrorBody {
    if (exception instanceof DomainError) {
      return {
        statusCode: exception.statusCode,
        message: exception.message,
        code: exception.code,
        details: exception.details,
      };
    }
    if (exception instanceof ZodError) {
      return {
        statusCode: 400,
        message: 'بيانات الطلب غير صالحة',
        code: 'VALIDATION_ERROR',
        details: exception.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      };
    }
    if (exception instanceof HttpException) {
      const payload = exception.getResponse();
      const message =
        typeof payload === 'string'
          ? payload
          : ((payload as { message?: string }).message ?? exception.message);
      return { statusCode: exception.getStatus(), message, code: 'HTTP_ERROR' };
    }
    console.error('[wasl] خطأ غير متوقع:', exception);
    return { statusCode: 500, message: 'خطأ داخلي في الخادم', code: 'INTERNAL_ERROR' };
  }
}
