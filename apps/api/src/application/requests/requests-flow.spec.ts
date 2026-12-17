import { describe, expect, it } from 'vitest';
import { SubmitRequestUseCase } from './submit-request.use-case';
import { ReviewRequestUseCase } from './review-request.use-case';
import { PledgeRequestUseCase } from './pledge.use-case';
import { GetRequestUseCase } from './get-request.use-case';
import { ListOpenRequestsUseCase } from './list-open-requests.use-case';
import { testEnv, seedRequest } from '../../testing/stubs';
import { DuplicateRequestError, NotFoundError, RequestClosedError } from '../../domain/errors';

const validRequest = {
  hospitalName: 'مستشفى الفاروق التجريبي',
  cityId: 'ibb',
  bloodType: 'O-',
  unitsNeeded: 2,
  urgency: 'high',
  contactName: 'قسم الطوارئ',
  contactPhone: '+967 771 555 444',
  submittedBy: 'hospital',
};

describe('دورة حياة الطلب الكاملة', () => {
  it('تقديم ثم اعتماد ثم تعهد حتى الاكتمال', () => {
    const env = testEnv('2026-12-17');
    const submit = new SubmitRequestUseCase(env.requests, env.clock, env.ids);
    const review = new ReviewRequestUseCase(env.requests, env.clock);
    const listOpen = new ListOpenRequestsUseCase(env.requests, env.clock);
    const pledge = new PledgeRequestUseCase(env.requests, env.pledges, env.clock, env.ids);

    // التقديم يدخل الطابور ولا يظهر للجمهور
    const created = submit.execute(validRequest);
    expect(created.status).toBe('pending');
    expect(created.dueDate).toBe('2026-12-24'); // 7 أيام افتراضية
    expect(listOpen.execute({})).toHaveLength(0);

    // الاعتماد يجعله ظاهرًا
    const approved = review.execute(created.id, { action: 'approve' });
    expect(approved.status).toBe('approved');
    expect(listOpen.execute({})).toHaveLength(1);

    // تعهد وحدة واحدة يبقيه مفتوحًا (فصيلة O- فقط تتبرع لطلب O-)
    const afterOne = pledge.execute(created.id, {
      donorName: 'أبو سيف',
      donorPhone: '773111222',
      donorBloodType: 'O-',
      units: 1,
    });
    expect(afterOne.request.pledgedUnits).toBe(1);
    expect(afterOne.request.status).toBe('approved');

    // تعهد الوحدة الثانية يكمل التغطية ويغلق الطلب
    const afterTwo = pledge.execute(created.id, {
      donorName: 'أم فهد',
      donorPhone: '773333444',
      donorBloodType: 'O-',
      units: 1,
    });
    expect(afterTwo.request.status).toBe('fulfilled');
    expect(listOpen.execute({})).toHaveLength(0);
    expect(listOpen.execute({}, true)).toHaveLength(1);
  });

  it('رفض الطلب يتطلب سببًا ولا يظهر بعدها', () => {
    const env = testEnv();
    const submit = new SubmitRequestUseCase(env.requests, env.clock, env.ids);
    const review = new ReviewRequestUseCase(env.requests, env.clock);
    const created = submit.execute(validRequest);

    expect(() => review.execute(created.id, { action: 'reject' })).toThrow();
    const rejected = review.execute(created.id, { action: 'reject', reason: 'لا يمكن التحقق من المستشفى' });
    expect(rejected.status).toBe('rejected');
    expect(rejected.rejectionReason).toBe('لا يمكن التحقق من المستشفى');
  });

  it('لا يمكن اعتماد طلب معتمد مرة ثانية', () => {
    const env = testEnv();
    env.requests.save(seedRequest());
    const review = new ReviewRequestUseCase(env.requests, env.clock);
    expect(() => review.execute('req-1', { action: 'approve' })).toThrow();
  });
});

describe('حماية التكرار', () => {
  it('طلب مطابق (مستشفى + هاتف + فصيلة) خلال 24 ساعة يرفض بـ 409', () => {
    const env = testEnv('2026-12-17');
    const submit = new SubmitRequestUseCase(env.requests, env.clock, env.ids);
    submit.execute(validRequest);
    expect(() => submit.execute({ ...validRequest, urgency: 'critical' })).toThrow(DuplicateRequestError);
  });

  it('بعد انقضاء النافذة يُقبل الطلب الجديد', () => {
    const env = testEnv('2026-12-17');
    const submit = new SubmitRequestUseCase(env.requests, env.clock, env.ids);
    const first = submit.execute(validRequest);
    // محاكاة مرور يومين: نعدل تاريخ إنشاء الطلب الأول
    env.requests.save({ ...first, createdAt: '2026-12-14' });
    const second = submit.execute(validRequest);
    expect(second.id).not.toBe(first.id);
  });
});

describe('قواعد التعهد', () => {
  it('التعهد فوق الوحدات المتبقية يرفض', () => {
    const env = testEnv();
    env.requests.save(seedRequest({ unitsNeeded: 1 }));
    const pledge = new PledgeRequestUseCase(env.requests, env.pledges, env.clock, env.ids);
    expect(() =>
      pledge.execute('req-1', { donorName: 'متعهد', donorPhone: '771000000', donorBloodType: 'O-', units: 2 }),
    ).toThrow(RequestClosedError);
  });

  it('التعهد بفصيلة غير متوافقة يرفض', () => {
    const env = testEnv();
    env.requests.save(seedRequest({ bloodType: 'A-' }));
    const pledge = new PledgeRequestUseCase(env.requests, env.pledges, env.clock, env.ids);
    expect(() =>
      pledge.execute('req-1', { donorName: 'متعهد', donorPhone: '771000000', donorBloodType: 'B+', units: 1 }),
    ).toThrow(RequestClosedError);
  });

  it('الطلب المنتظر لا يقبل تعهدات', () => {
    const env = testEnv();
    env.requests.save(seedRequest({ status: 'pending' as const, reviewedAt: null }));
    const pledge = new PledgeRequestUseCase(env.requests, env.pledges, env.clock, env.ids);
    expect(() =>
      pledge.execute('req-1', { donorName: 'متعهد', donorPhone: '771000000', donorBloodType: 'O-', units: 1 }),
    ).toThrow('طابور المراجعة');
  });

  it('طلب غير موجود يرفض بـ 404', () => {
    const env = testEnv();
    const getOne = new GetRequestUseCase(env.requests);
    expect(() => getOne.execute('missing')).toThrow(NotFoundError);
  });

  it('بيانات فاسدة ترفض بـ 400 عبر Zod', () => {
    const env = testEnv();
    const submit = new SubmitRequestUseCase(env.requests, env.clock, env.ids);
    expect(() => submit.execute({ ...validRequest, bloodType: 'Z+' })).toThrow();
    expect(() => submit.execute({ ...validRequest, unitsNeeded: 99 })).toThrow();
    expect(() => submit.execute({ ...validRequest, contactPhone: 'hello' })).toThrow();
    expect(() => submit.execute({ ...validRequest, cityId: 'atlantis' })).toThrow();
  });
});
