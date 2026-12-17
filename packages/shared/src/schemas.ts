import { z } from 'zod';

/**
 * عقود المنصة المشتركة — مصدر الحقيقة الوحيد.
 * الواجهة والخادم والاختبارات كلها تتحقق بالمخططات نفسها،
 * فلا يمر أي شكل بيانات غير متفق عليه بين أي طبقتين.
 */

/** فصائل الدم الثماني بترميز ABO/Rh القياسي. */
export const BLOOD_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] as const;
export const BloodTypeSchema = z.enum(BLOOD_TYPES);
export type BloodType = z.infer<typeof BloodTypeSchema>;

export const SexSchema = z.enum(['male', 'female']);
export type Sex = z.infer<typeof SexSchema>;

/** نوع التبرع: الدم الكامل أو الصفائح (الريّ في اليمن يقتصر عمليًا على هذين النوعين). */
export const DonationTypeSchema = z.enum(['whole_blood', 'platelets']);
export type DonationType = z.infer<typeof DonationTypeSchema>;

/** مستوى استعجال الحالة — يحدد أولوية الظهور وترتيب المطابقة. */
export const UrgencyLevelSchema = z.enum(['critical', 'high', 'normal']);
export type UrgencyLevel = z.infer<typeof UrgencyLevelSchema>;

/** حالة دورة المراجعة البشرية للطلب. */
export const ReviewStatusSchema = z.enum(['pending', 'approved', 'rejected', 'fulfilled']);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

/** من قدم الطلب — يحدد مصدر الثقة المتوقع. */
export const RequestSourceSchema = z.enum(['hospital', 'blood_bank', 'family']);
export type RequestSource = z.infer<typeof RequestSourceSchema>;

/**
 * موانع التبرع المؤقتة التي يسأل عنها المتبرع ذاتيًا قبل الفحص.
 * كل سبب يعني تأجيلًا (Deferment) وليس رفضًا نهائيًا.
 */
export const DEFERRAL_REASONS = [
  'fever_last_14_days',
  'antibiotics_current',
  'surgery_last_6_months',
  'pregnancy_or_breastfeeding',
  'tattoo_piercing_last_6_months',
  'anemia_diagnosed',
  'uncontrolled_chronic_condition',
] as const;
export const DeferralReasonSchema = z.enum(DEFERRAL_REASONS);
export type DeferralReason = z.infer<typeof DeferralReasonSchema>;

/** عنوان لقب عربي لكل مانع مؤقت — تستهلكه الواجهة والخادم كما هما. */
export const DEFERRAL_LABELS_AR: Record<DeferralReason, string> = {
  fever_last_14_days: 'حمى أو مرض عدوى خلال آخر 14 يومًا',
  antibiotics_current: 'أتناول مضادًا حيويًا حاليًا',
  surgery_last_6_months: 'عملية جراحية كبرى خلال آخر 6 أشهر',
  pregnancy_or_breastfeeding: 'حمل أو إرضاع (للنساء)',
  tattoo_piercing_last_6_months: 'وشم أو حفر أو خزع خلال آخر 6 أشهر',
  anemia_diagnosed: 'تشخيص أنيميا (فقر دم) حالي',
  uncontrolled_chronic_condition: 'مرض مزمن غير منضبط (سكري أو ضغط)',
};

/** تاريخ بصيغة ISO القصيرة YYYY-MM-DD. */
export const IsoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'التاريخ يجب أن يكون بصيغة YYYY-MM-DD');

/** نمط رقم هاتف يمني مرن (رمز دولي أو محلي، أرقام وفواصل زائدة مسموحة). */
export const PhoneSchema = z
  .string()
  .trim()
  .regex(/^[+0-9][0-9\s-]{8,16}$/, 'رقم الهاتف غير صالح — استخدم أرقامًا مع + أو مسافات فقط');

// ---------------------------------------------------------------------------
// محرك الأهلية — استعلام ونتيجة
// ---------------------------------------------------------------------------

export const EligibilityQuerySchema = z.object({
  /** سنة الميلاد — لا نخزن تاريخ ميلاد كامل حفاظًا على الخصوصية. */
  birthYear: z.number().int().min(1930).max(2030),
  sex: SexSchema,
  weightKg: z.number().min(20).max(300),
  donationType: DonationTypeSchema.default('whole_blood'),
  /** تاريخ آخر تبرع إن وُجد — أساس حساب فترة الانتظار. */
  lastDonationDate: IsoDateSchema.optional(),
  /** موانع مؤقتة يعترف بها المتبرع ذاتيًا. */
  deferralReasons: z.array(DeferralReasonSchema).default([]),
});
export type EligibilityQuery = z.infer<typeof EligibilityQuerySchema>;

/** عنصر فحص فردي في نتيجة الأهلية. */
export const EligibilityCheckSchema = z.object({
  id: z.string(),
  label: z.string(),
  passed: z.boolean(),
  blocking: z.boolean(),
  detail: z.string(),
});
export type EligibilityCheck = z.infer<typeof EligibilityCheckSchema>;

export const EligibilityResultSchema = z.object({
  eligible: z.boolean(),
  checks: z.array(EligibilityCheckSchema),
  /** أول تاريخ يستطيع فيه التبرع مرة أخرى — null إذا حاجب دائم أو أهلي فورًا بلا فترة. */
  nextEligibleDate: IsoDateSchema.nullable(),
  daysRemaining: z.number().int().nullable(),
  evaluatedOn: IsoDateSchema,
  disclaimer: z.string(),
});
export type EligibilityResult = z.infer<typeof EligibilityResultSchema>;

// ---------------------------------------------------------------------------
// محرك التوافق — استعلام ونتيجة
// ---------------------------------------------------------------------------

export const CompatibilityResultSchema = z.object({
  /** الفصيلة المستفسر عنها. */
  bloodType: BloodTypeSchema,
  /** الفصائل التي يمكنها التبرع لهذه الفصيلة. */
  compatibleDonors: z.array(BloodTypeSchema),
  /** الفصائل التي يمكن لهذه الفصيلة التبرع لها. */
  compatibleRecipients: z.array(BloodTypeSchema),
  /** شرح عربي مختصر للسطر. */
  summary: z.string(),
});
export type CompatibilityResult = z.infer<typeof CompatibilityResultSchema>;

// ---------------------------------------------------------------------------
// طلبات التبرع — الإنشاء والقراءة
// ---------------------------------------------------------------------------

export const DonationRequestCreateSchema = z.object({
  hospitalName: z.string().trim().min(2, 'اسم المستشفى قصير جدًا').max(120),
  cityId: z.string().trim().min(2).max(40),
  bloodType: BloodTypeSchema,
  unitsNeeded: z.number().int().min(1, 'وحدة واحدة على الأقل').max(10, 'لا يمكن تجاوز 10 وحدات في الطلب الواحد'),
  urgency: UrgencyLevelSchema,
  /** آخر موعد لتغطية الحالة — إن غاب يُحسب تلقائيًا بعد 7 أيام. */
  dueDate: IsoDateSchema.optional(),
  /** سياق الحالة دون أي هوية مريض: «عملية قيصرية»، «نزيف حاد»... */
  patientContext: z.string().trim().max(280).optional(),
  contactName: z.string().trim().min(2).max(80),
  contactPhone: PhoneSchema,
  submittedBy: RequestSourceSchema.default('hospital'),
});
export type DonationRequestCreate = z.infer<typeof DonationRequestCreateSchema>;

/** الطلب كما يُخزن ويُعرض — أضيف إليه الحالة والتقدم والإختام الزمني. */
export const DonationRequestSchema = DonationRequestCreateSchema.extend({
  id: z.string().min(1),
  status: ReviewStatusSchema,
  pledgedUnits: z.number().int().min(0),
  createdAt: IsoDateSchema,
  reviewedAt: IsoDateSchema.nullable(),
  rejectionReason: z.string().max(200).nullable(),
});
export type DonationRequest = z.infer<typeof DonationRequestSchema>;

/** تعهد المتبرع على طلب قائم — هوية مجهولة: لقب ورقم اتصال فقط. */
export const PledgeCreateSchema = z.object({
  donorName: z.string().trim().min(2, 'اللقب قصير جدًا').max(60),
  donorPhone: PhoneSchema,
  donorBloodType: BloodTypeSchema,
  units: z.number().int().min(1).max(2).default(1),
});
export type PledgeCreate = z.infer<typeof PledgeCreateSchema>;

export const PledgeSchema = PledgeCreateSchema.extend({
  id: z.string().min(1),
  requestId: z.string().min(1),
  createdAt: IsoDateSchema,
});
export type Pledge = z.infer<typeof PledgeSchema>;

/** نتائج المطابقة لفصيلة متبرع — تستخدمها الواجهة و«الطلبات المناسبة لي». */
export const DonorMatchSchema = z.object({
  request: DonationRequestSchema,
  /** exact: نفس الفصيلة، compatible: فصيلة متوافقة دون تطابق تام. */
  matchQuality: z.enum(['exact', 'compatible']),
  /** ترتيب الفرز المحسوب: الاستعجال أولًا ثم قرب الاستحقاق. */
  sortScore: z.number(),
});
export type DonorMatch = z.infer<typeof DonorMatchSchema>;

// ---------------------------------------------------------------------------
// إحصاءات وكتالوج
// ---------------------------------------------------------------------------

export const PlatformStatsSchema = z.object({
  openRequests: z.number().int().min(0),
  pendingReview: z.number().int().min(0),
  fulfilledRequests: z.number().int().min(0),
  rejectedRequests: z.number().int().min(0),
  pledgesCount: z.number().int().min(0),
  unitsNeededTotal: z.number().int().min(0),
  unitsPledgedTotal: z.number().int().min(0),
  criticalOpen: z.number().int().min(0),
});
export type PlatformStats = z.infer<typeof PlatformStatsSchema>;

export const CitySchema = z.object({
  id: z.string().min(2),
  nameAr: z.string().min(2),
  governorateAr: z.string().min(2),
  hasBloodBank: z.boolean(),
});
export type City = z.infer<typeof CitySchema>;
