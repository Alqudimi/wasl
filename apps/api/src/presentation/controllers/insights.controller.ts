import { Body, Controller, Get, Inject, Post, Query } from '@nestjs/common';
import type { City, CompatibilityResult, EligibilityResult, PlatformStats } from '@wasl/shared';
import { CheckCompatibilityUseCase, ListCitiesUseCase } from '../../application/insights/compatibility.use-case';
import { EvaluateEligibilityUseCase } from '../../application/insights/evaluate-eligibility.use-case';
import { GetStatsUseCase } from '../../application/insights/get-stats.use-case';
import { APP_DESCRIPTION_AR, APP_NAME_AR, APP_TAGLINE_AR, HOMEPAGE_URL, REPOSITORY_URL, VERSION } from '@wasl/shared';

/**
 * نقاط المعرفة العامة: التوافق، الأهلية، الإحصاءات، المدن، ولوحة التعريف بالـ API.
 * كلها قراءة صرفة أو استعلام صرف — لا حالة تُخزن ولا هوية تُسجل.
 */
@Controller()
export class InsightsController {
  constructor(
    @Inject(CheckCompatibilityUseCase)
    private readonly compatibility: CheckCompatibilityUseCase,
    @Inject(ListCitiesUseCase)
    private readonly cities: ListCitiesUseCase,
    @Inject(EvaluateEligibilityUseCase)
    private readonly eligibility: EvaluateEligibilityUseCase,
    @Inject(GetStatsUseCase)
    private readonly stats: GetStatsUseCase,
  ) {}

  /** الجدول الكامل للتوافق — بلا استعلام يرجع المصفوفة الثمانية. */
  @Get('compatibility')
  fullTable(): CompatibilityResult[] {
    return this.compatibility.fullTable();
  }

  /** توافق فصيلة محددة مع شرح عربي. */
  @Get('compatibility/type')
  byType(@Query('bloodType') bloodType: string): CompatibilityResult {
    return this.compatibility.execute(bloodType);
  }

  /** تقييم أهلية التبرع — استعلام صرف بلا تخزين أي بيانات. */
  @Get('cities')
  listCities(): City[] {
    return this.cities.execute();
  }

  @Post('eligibility')
  evaluateEligibility(@Body() body: unknown): EligibilityResult {
    return this.eligibility.execute(body);
  }

  @Get('stats')
  platformStats(): PlatformStats {
    return this.stats.execute();
  }

  /** لوحة تعريف الـ API — نقطة البداية لأي مستخدم جديد للواجهة البرمجية. */
  @Get('dashboard')
  dashboard(): Record<string, unknown> {
    return {
      app: APP_NAME_AR,
      version: VERSION,
      tagline: APP_TAGLINE_AR,
      description: APP_DESCRIPTION_AR,
      repository: REPOSITORY_URL,
      homepage: HOMEPAGE_URL,
      endpoints: [
        'GET /v1/requests',
        'GET /v1/requests/:id',
        'GET /v1/requests/matches?bloodType=O-&cityId=sanaa',
        'POST /v1/requests',
        'POST /v1/requests/:id/pledge',
        'GET /v1/compatibility',
        'GET /v1/compatibility/type?bloodType=O-',
        'POST /v1/eligibility',
        'GET /v1/cities',
        'GET /v1/stats',
        'GET /health',
      ],
      reviewEndpoints: ['GET /v1/review/queue', 'POST /v1/review/requests/:id', 'GET /v1/review/requests/:id/pledges'],
    };
  }
}
