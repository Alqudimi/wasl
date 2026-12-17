import { Body, Controller, Get, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import type { DonationRequest, DonorMatch, Pledge } from '@wasl/shared';
import { SubmitRequestUseCase } from '../../application/requests/submit-request.use-case';
import { GetRequestUseCase } from '../../application/requests/get-request.use-case';
import { ListOpenRequestsUseCase } from '../../application/requests/list-open-requests.use-case';
import { MatchDonorUseCase } from '../../application/requests/match-donor.use-case';
import { PledgeRequestUseCase } from '../../application/requests/pledge.use-case';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * مسارات الطلبات العامة — القراءة مفتوحة للجميع،
 * والكتابة محمية بحد المعدل وتخضع لاحقًا للمراجعة البشرية.
 */
@Controller('requests')
export class RequestsController {
  constructor(
    @Inject(SubmitRequestUseCase)
    private readonly submit: SubmitRequestUseCase,
    @Inject(GetRequestUseCase)
    private readonly getOne: GetRequestUseCase,
    @Inject(ListOpenRequestsUseCase)
    private readonly listOpen: ListOpenRequestsUseCase,
    @Inject(MatchDonorUseCase)
    private readonly match: MatchDonorUseCase,
    @Inject(PledgeRequestUseCase)
    private readonly pledge: PledgeRequestUseCase,
  ) {}

  /** قائمة الطلبات المعتمدة المفتوحة مع فلاتر المدينة والفصيلة والاستعجال. */
  @Get()
  list(
    @Query('cityId') cityId?: string,
    @Query('bloodType') bloodType?: string,
    @Query('urgency') urgency?: string,
    @Query('includeFulfilled') includeFulfilled?: string,
  ): DonationRequest[] {
    return this.listOpen.execute(
      {
        cityId: cityId || undefined,
        bloodType: (bloodType || undefined) as DonationRequest['bloodType'] | undefined,
        urgency: (urgency || undefined) as DonationRequest['urgency'] | undefined,
      },
      includeFulfilled === 'true',
    );
  }

  /** الطلبات المناسبة لفصيلة متبرع — مرتبة بالاستعجال ثم قرب الاستحقاق. */
  @Get('matches')
  matches(
    @Query('bloodType') bloodType: string,
    @Query('cityId') cityId?: string,
  ): DonorMatch[] {
    return this.match.execute({ bloodType, cityId: cityId || undefined });
  }

  /** طلب واحد بمعرفه. */
  @Get(':id')
  byId(@Param('id') id: string): DonationRequest {
    return this.getOne.execute(id);
  }

  /** تقديم طلب جديد — يدخل طابور المراجعة البشرية فورًا. */
  @Post()
  @UseGuards(RateLimitGuard)
  create(@Body() body: unknown): { request: DonationRequest; reviewNote: string } {
    const request = this.submit.execute(body);
    return {
      request,
      reviewNote: 'طلبك في طابور المراجعة — لن يظهر للجمهور قبل اعتماد مراجع بشري',
    };
  }

  /** تعهد المتبرع: وحدات مقيدة بفصيلة متوافقة وبما تبقى من الطلب. */
  @Post(':id/pledge')
  @UseGuards(RateLimitGuard)
  pledgeOn(@Param('id') id: string, @Body() body: unknown): { request: DonationRequest; pledge: Pledge } {
    return this.pledge.execute(id, body);
  }
}
