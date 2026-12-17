import { Module, type Provider } from '@nestjs/common';
import { CLOCK, ID_GENERATOR, PLEDGE_REPOSITORY, REQUEST_REPOSITORY } from './application/tokens';
import type { Clock, IdGenerator } from './application/ports';
import type { DonationRequestRepository, PledgeRepository } from './domain/repositories';
import { SubmitRequestUseCase } from './application/requests/submit-request.use-case';
import { ReviewRequestUseCase } from './application/requests/review-request.use-case';
import { ListOpenRequestsUseCase } from './application/requests/list-open-requests.use-case';
import { GetRequestUseCase } from './application/requests/get-request.use-case';
import { MatchDonorUseCase } from './application/requests/match-donor.use-case';
import { PledgeRequestUseCase } from './application/requests/pledge.use-case';
import { CheckCompatibilityUseCase, ListCitiesUseCase } from './application/insights/compatibility.use-case';
import { EvaluateEligibilityUseCase } from './application/insights/evaluate-eligibility.use-case';
import { GetStatsUseCase } from './application/insights/get-stats.use-case';
import { CryptoIdGenerator } from './infrastructure/id/crypto-id-generator';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { RateLimiterService } from './infrastructure/rate-limit/rate-limiter.service';
import { SystemClock } from './infrastructure/time/system-clock';
import { HealthController } from './presentation/controllers/health.controller';
import { RequestsController } from './presentation/controllers/requests.controller';
import { ReviewController } from './presentation/controllers/review.controller';
import { InsightsController } from './presentation/controllers/insights.controller';
import { RateLimitGuard } from './presentation/guards/rate-limit.guard';
import { DemoSeeder } from './bootstrap/demo-seeder';

/**
 * جذر التركيب — المكان الوحيد الذي يجمع فيه كل شيء.
 * حالات الاستخدام تُصنع بمصانع صريحة (لا تعرف أبدًا اسم NestJS)،
 * والمستودعات تأتي من وحدة الثبات حسب المحرك المختار في الإعدادات.
 */
const useCaseProviders: Provider[] = [
  {
    provide: SubmitRequestUseCase,
    useFactory: (requests: DonationRequestRepository, clock: Clock, ids: IdGenerator) =>
      new SubmitRequestUseCase(requests, clock, ids),
    inject: [REQUEST_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: ReviewRequestUseCase,
    useFactory: (requests: DonationRequestRepository, clock: Clock) => new ReviewRequestUseCase(requests, clock),
    inject: [REQUEST_REPOSITORY, CLOCK],
  },
  {
    provide: ListOpenRequestsUseCase,
    useFactory: (requests: DonationRequestRepository, clock: Clock) => new ListOpenRequestsUseCase(requests, clock),
    inject: [REQUEST_REPOSITORY, CLOCK],
  },
  {
    provide: GetRequestUseCase,
    useFactory: (requests: DonationRequestRepository) => new GetRequestUseCase(requests),
    inject: [REQUEST_REPOSITORY],
  },
  {
    provide: MatchDonorUseCase,
    useFactory: (requests: DonationRequestRepository, clock: Clock) => new MatchDonorUseCase(requests, clock),
    inject: [REQUEST_REPOSITORY, CLOCK],
  },
  {
    provide: PledgeRequestUseCase,
    useFactory: (requests: DonationRequestRepository, pledges: PledgeRepository, clock: Clock, ids: IdGenerator) =>
      new PledgeRequestUseCase(requests, pledges, clock, ids),
    inject: [REQUEST_REPOSITORY, PLEDGE_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: CheckCompatibilityUseCase,
    useFactory: () => new CheckCompatibilityUseCase(),
    inject: [],
  },
  {
    provide: ListCitiesUseCase,
    useFactory: () => new ListCitiesUseCase(),
    inject: [],
  },
  {
    provide: EvaluateEligibilityUseCase,
    useFactory: (clock: Clock) => new EvaluateEligibilityUseCase(clock),
    inject: [CLOCK],
  },
  {
    provide: GetStatsUseCase,
    useFactory: (requests: DonationRequestRepository, pledges: PledgeRepository) =>
      new GetStatsUseCase(requests, pledges),
    inject: [REQUEST_REPOSITORY, PLEDGE_REPOSITORY],
  },
];

@Module({
  imports: [PersistenceModule],
  controllers: [HealthController, RequestsController, ReviewController, InsightsController],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: ID_GENERATOR, useClass: CryptoIdGenerator },
    RateLimiterService,
    RateLimitGuard,
    DemoSeeder,
    ...useCaseProviders,
  ],
})
export class AppModule {}
