import type { DonationRequest } from '@wasl/shared';
import type { DonationRequestRepository } from '../../domain/repositories';
import { NotFoundError } from '../../domain/errors';

/** حالة الاستخدام: جلب طلب واحد بمعرفه — للعرض العام أو المراجعة. */
export class GetRequestUseCase {
  constructor(private readonly requests: DonationRequestRepository) {}

  execute(id: string): DonationRequest {
    const request = this.requests.findById(id);
    if (!request) {
      throw new NotFoundError('الطلب');
    }
    return request;
  }
}
