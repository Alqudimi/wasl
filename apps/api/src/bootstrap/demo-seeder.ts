import { Injectable, Inject, type OnModuleInit, Logger } from '@nestjs/common';
import type { DonationRequest } from '@wasl/shared';
import { provideConfig } from '../config/config.provider';
import { ID_GENERATOR, REQUEST_REPOSITORY } from '../application/tokens';
import type { IdGenerator } from '../application/ports';
import type { DonationRequestRepository } from '../domain/repositories';

/**
 * بيانات البذر — طلبات تجريبية واقعية المعالم لا تشير لأي جهة حقيقية.
 * تُزرع مرة واحدة عند أول إقلاع فقط (الجدول فارغ)، وSEED_DEMO يتحكم فيها.
 */
const DEMO_REQUESTS: Array<Omit<DonationRequest, 'id' | 'pledgedUnits' | 'reviewedAt' | 'rejectionReason'>> = [
  {
    hospitalName: 'مستشفى التجريبي العام',
    cityId: 'sanaa',
    bloodType: 'O-',
    unitsNeeded: 3,
    urgency: 'critical',
    patientContext: 'نزيف حاد بعد حادث مروري — قسم الطوارئ',
    contactName: 'كاتب الطوارئ',
    contactPhone: '+967 700 000 001',
    submittedBy: 'hospital',
    status: 'approved',
    dueDate: undefined,
    createdAt: '2026-12-15',
  },
  {
    hospitalName: 'بنك الدم التجريبي المركزي',
    cityId: 'aden',
    bloodType: 'A+',
    unitsNeeded: 4,
    urgency: 'high',
    patientContext: 'مريضة أنيميا aplastic تحتاج نقل دم دوري',
    contactName: 'قسم بنك الدم',
    contactPhone: '+967 700 000 002',
    submittedBy: 'blood_bank',
    status: 'approved',
    dueDate: undefined,
    createdAt: '2026-12-16',
  },
  {
    hospitalName: 'مستشفى الأمومة التجريبي',
    cityId: 'taiz',
    bloodType: 'B+',
    unitsNeeded: 2,
    urgency: 'critical',
    patientContext: 'ولادة بقيم صعبة — عملية جراحية طارئة',
    contactName: 'استقبال الولادة',
    contactPhone: '+967 700 000 003',
    submittedBy: 'hospital',
    status: 'approved',
    dueDate: undefined,
    createdAt: '2026-12-16',
  },
  {
    hospitalName: 'مستشفى التجريبي الجنوبي',
    cityId: 'al-hudaydah',
    bloodType: 'AB+',
    unitsNeeded: 2,
    urgency: 'normal',
    patientContext: 'عملية استئصال طحال مجدولة',
    contactName: 'شؤون العمليات',
    contactPhone: '+967 700 000 004',
    submittedBy: 'hospital',
    status: 'pending',
    dueDate: undefined,
    createdAt: '2026-12-16',
  },
];

/** بذر بيانات تجريبية عند الإقلاع الأول — علامة واضحة أن الطلبات كلها نماذج. */
@Injectable()
export class DemoSeeder implements OnModuleInit {
  constructor(
    @Inject(ID_GENERATOR) private readonly ids: IdGenerator,
    @Inject(REQUEST_REPOSITORY) private readonly requests: DonationRequestRepository,
  ) {}

  onModuleInit(): void {
    const config = provideConfig();
    if (!config.SEED_DEMO) {
      return;
    }
    const counts = this.requests.statusCounts();
    if (counts.pending + counts.approved + counts.rejected + counts.fulfilled > 0) {
      return; // الجدول ليس فارغًا — بذرة واحدة فقط في عمر القاعدة
    }
    for (const demo of DEMO_REQUESTS) {
      this.requests.save({
        ...demo,
        id: `demo-${this.ids.next()}`,
        pledgedUnits: 0,
        reviewedAt: demo.status === 'approved' ? demo.createdAt : null,
        rejectionReason: null,
        dueDate: demo.dueDate,
      });
    }
    Logger.log(`بُذرت ${DEMO_REQUESTS.length} طلبات تجريبية — أسماء جهات وهمية للعرض فقط`, 'DemoSeeder');
  }
}
