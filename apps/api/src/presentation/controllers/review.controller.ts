import { Body, Controller, Get, Inject, Param, Post, UseGuards } from '@nestjs/common';
import type { DonationRequest, Pledge } from '@wasl/shared';
import { ReviewRequestUseCase } from '../../application/requests/review-request.use-case';
import { ListOpenRequestsUseCase } from '../../application/requests/list-open-requests.use-case';
import { PledgeRequestUseCase } from '../../application/requests/pledge.use-case';
import { ModeratorGuard } from '../guards/moderator.guard';

/**
 * مسارات المراجعة البشرية — محمية بمفتاح المشرف (x-moderator-key).
 * هنا يقرر مراجع واحد ما يراه الجمهور: لا طلب بلا اعتماد، ولا رفض بلا سبب.
 */
@Controller('review')
@UseGuards(ModeratorGuard)
export class ReviewController {
  constructor(
    @Inject(ReviewRequestUseCase)
    private readonly review: ReviewRequestUseCase,
    @Inject(ListOpenRequestsUseCase)
    private readonly listOpen: ListOpenRequestsUseCase,
    @Inject(PledgeRequestUseCase)
    private readonly pledge: PledgeRequestUseCase,
  ) {}

  /** طابور المراجعة — كل الطلبات المنتظرة. */
  @Get('queue')
  queue(): DonationRequest[] {
    return this.listOpen.queuePending();
  }

  /** اعتماد طلب أو رفضه بسبب مكتوب. */
  @Post('requests/:id')
  decide(@Param('id') id: string, @Body() body: unknown): DonationRequest {
    return this.review.execute(id, body);
  }

  /** سجل التعهدات على طلب معين — شفافية كاملة للمراجع. */
  @Get('requests/:id/pledges')
  pledges(@Param('id') id: string): Pledge[] {
    return this.pledge.pledgesFor(id);
  }
}
