import { CITY_INDEX, DonationRequestCreateSchema, resolveDueDate, type DonationRequest, type DonationRequestCreate } from '@wasl/shared';
import type { Clock, IdGenerator } from '../ports';
import type { DonationRequestRepository } from '../../domain/repositories';
import { DuplicateRequestError, NotFoundError } from '../../domain/errors';

/**
 * حالة الاستخدام: تقديم طلب تبرع من مستشفى أو بنك دم أو أهل مريض.
 * التحقق بمخطط Zod، ثم حماية التكرار (24 ساعة)، ثم إدخال الطلب في طابور المراجعة البشرية.
 */
export class SubmitRequestUseCase {
  constructor(
    private readonly requests: DonationRequestRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  execute(input: unknown): DonationRequest {
    const create: DonationRequestCreate = DonationRequestCreateSchema.parse(input);

    if (!CITY_INDEX.has(create.cityId)) {
      throw new NotFoundError('المدينة في الكتالوج');
    }

    const duplicate = this.requests.findRecentDuplicate({
      hospitalName: create.hospitalName.trim(),
      contactPhone: create.contactPhone,
      bloodType: create.bloodType,
      windowDays: 1,
      clock: this.clock,
    });
    if (duplicate) {
      throw new DuplicateRequestError();
    }

    const today = this.clock.todayIso();
    const request: DonationRequest = {
      ...create,
      dueDate: resolveDueDate(create.dueDate, today),
      id: this.ids.next(),
      status: 'pending',
      pledgedUnits: 0,
      createdAt: today,
      reviewedAt: null,
      rejectionReason: null,
    };
    this.requests.save(request);
    return request;
  }
}
