import { isCompatible, PledgeCreateSchema, type DonationRequest, type Pledge } from '@wasl/shared';
import type { Clock, IdGenerator } from '../ports';
import type { DonationRequestRepository, PledgeRepository } from '../../domain/repositories';
import { NotFoundError, RequestClosedError } from '../../domain/errors';

/**
 * حالة الاستخدام: تعهد المتبرع على طلب قائم.
 * القواعد: الطلب معتمد وغير مكتمل، والفصيلة متوافقة، والتعهد لا يتجاوز الوحدات المتبقية.
 * عند اكتمال التغطية يُعلَّم الطلب «مكتملًا» تلقائيًا فيفصل عن القوائم العامة.
 */
export class PledgeRequestUseCase {
  constructor(
    private readonly requests: DonationRequestRepository,
    private readonly pledges: PledgeRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  execute(requestId: string, input: unknown): { request: DonationRequest; pledge: Pledge } {
    const pledgeInput = PledgeCreateSchema.parse(input);

    const request = this.requests.findById(requestId);
    if (!request) {
      throw new NotFoundError('الطلب');
    }
    if (request.status === 'fulfilled') {
      throw new RequestClosedError('الطلب مكتمل التغطية — اشكر الله ثم ابحث عن طلب آخر');
    }
    if (request.status === 'rejected') {
      throw new RequestClosedError('الطلب مرفوض بعد المراجعة ولا يقبل تعهدات');
    }
    if (request.status === 'pending') {
      throw new RequestClosedError('الطلب لا يزال في طابور المراجعة — تعهدات الانتظار مضللة للمتبرعين');
    }
    const remaining = request.unitsNeeded - request.pledgedUnits;
    if (remaining <= 0) {
      throw new RequestClosedError('اكتملت تغطية الطلب بالتعهدات القائمة');
    }
    if (pledgeInput.units > remaining) {
      throw new RequestClosedError(`الوحدات المتبقية ${remaining} فقط — لا يمكن التعهد بـ ${pledgeInput.units}`);
    }
    if (!isCompatible(pledgeInput.donorBloodType, request.bloodType)) {
      throw new RequestClosedError('فصيلتك غير متوافقة مع فصيلة هذا الطلب — راجع صفحة التوافق');
    }

    const pledge: Pledge = {
      ...pledgeInput,
      id: this.ids.next(),
      requestId,
      createdAt: this.clock.todayIso(),
    };
    this.pledges.save(pledge);

    const pledgedUnits = request.pledgedUnits + pledge.units;
    const updated: DonationRequest = {
      ...request,
      pledgedUnits,
      status: pledgedUnits >= request.unitsNeeded ? 'fulfilled' : 'approved',
    };
    this.requests.save(updated);

    return { request: updated, pledge };
  }

  /** سجل التعهدات على طلب معين — للشفافية داخل لوحة المراجعة. */
  pledgesFor(requestId: string): Pledge[] {
    return this.pledges.listByRequest(requestId);
  }
}
