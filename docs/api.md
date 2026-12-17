# وثيقة API — وصل v1

جميع النقاط ترجع JSON. الخطأ دائمًا بهذا الشكل الموحد:

```json
{ "statusCode": 400, "message": "بيانات الطلب غير صالحة", "code": "VALIDATION_ERROR", "details": [...] }
```

الأكواد الثابتة: `VALIDATION_ERROR` (400)، `NOT_FOUND` (404)، `DUPLICATE_REQUEST` (409)، `REQUEST_CLOSED` (409)، `INVALID_TRANSITION` (409)، `MODERATOR_KEY_REQUIRED` (403)، `INTERNAL_ERROR` (500).

## النبض

### GET /health

```json
{ "status": "ok", "app": "وصل", "version": "0.1.0", "repository": "https://github.com/Alqudimi/wasl" }
```

## الإحصاءات

### GET /v1/stats

```json
{
  "openRequests": 3, "pendingReview": 1, "fulfilledRequests": 1, "rejectedRequests": 0,
  "pledgesCount": 1, "unitsNeededTotal": 10, "unitsPledgedTotal": 1, "criticalOpen": 2
}
```

## الطلبات

### GET /v1/requests

فلاتر اختيارية: `cityId`، `bloodType` (O-..AB+)، `urgency` (critical|high|normal)، `includeFulfilled=true`.

ترجع الطلبات **المعتمدة فقط** (المراجعة بشرية قبل النشر). كل طلب:

```json
{
  "id": "demo-1a2b3c",
  "hospitalName": "مستشفى التجريبي العام",
  "cityId": "sanaa",
  "bloodType": "O-",
  "unitsNeeded": 3,
  "urgency": "critical",
  "dueDate": "2026-12-22",
  "patientContext": "نزيف حاد بعد حادث مروري — قسم الطوارئ",
  "contactName": "كاتب الطوارئ",
  "contactPhone": "+967 700 000 001",
  "submittedBy": "hospital",
  "status": "approved",
  "pledgedUnits": 1,
  "createdAt": "2026-12-15",
  "reviewedAt": "2026-12-15",
  "rejectionReason": null
}
```

### GET /v1/requests/:id

طلب واحد بمعرفه — `404 NOT_FOUND` إن غاب.

### POST /v1/requests

تقديم طلب جديد — يدخل طابور المراجعة (`status: "pending"`) ولا يظهر للجمهور قبل الاعتماد.

الجسم المطلوب:

| الحقل | النوع | القيود |
| --- | --- | --- |
| hospitalName | نص | 2–120 محرفًا |
| cityId | نص | معرف من GET /v1/cities |
| bloodType | enum | O- \| O+ \| A- \| A+ \| B- \| B+ \| AB- \| AB+ |
| unitsNeeded | عدد صحيح | 1–10 |
| urgency | enum | critical \| high \| normal |
| dueDate | YYYY-MM-DD | اختياري — الافتراضي بعد 7 أيام |
| patientContext | نص | اختياري، ≤280 محرفًا، **دون أي اسم مريض** |
| contactName | نص | 2–80 |
| contactPhone | نص | أرقام مع + أو مسافات، 9–17 محرفًا |
| submittedBy | enum | hospital \| blood_bank \| family (الافتراضي hospital) |

الاستجابة: `{ "request": {...}, "reviewNote": "طلبك في طابور المراجعة..." }`

أكواد خاصة: `409 DUPLICATE_REQUEST` لنفس المستشفى+الهاتف+الفصيلة خلال 24 ساعة.

### POST /v1/requests/:id/pledge

تعهد متبرع على طلب معتمد ومفتوح:

```json
{ "donorName": "أبو سيف", "donorPhone": "+967 771 555 444", "donorBloodType": "O-", "units": 1 }
```

القواعد: الفصيلة متوافقة مع فصيلة الطلب، والتعهد لا يتجاوز الوحدات المتبقية (1–2 وحدة في التعهد). عند اكتمال التغطية يصبح الطلب `fulfilled` تلقائيًا. أكواد خاصة: `409 REQUEST_CLOSED` (مكتمل/منتظر/مرفوض/فصيلة غير متوافقة/وحدات فائضة).

### GET /v1/requests/matches?bloodType=O-&cityId=sanaa

الطلبات المناسبة لفصيلة متبرع — المعتمدة المفتوحة المتوافقة فقط، مرتبة بالاستعجال ثم قرب الاستحقاق:

```json
[
  { "request": {...}, "matchQuality": "exact", "sortScore": 3013 },
  { "request": {...}, "matchQuality": "compatible", "sortScore": 1002 }
]
```

`matchQuality`: `exact` (نفس الفصيلة) أو `compatible` (متوافقة دون تطابق).

## المعرفة العامة

### GET /v1/compatibility

المصفوفة الكاملة للفصائل الثماني: لكل فصيلة `compatibleDonors` و`compatibleRecipients` وشرح عربي في `summary`.

### GET /v1/compatibility/type?bloodType=O-

توافق فصيلة واحدة بنفس الشكل — `400` لفصيلة غير قياسية.

### POST /v1/eligibility

تقييم أهلية التبرع — **استعلام صرف لا يخزن شيئًا**:

```json
{ "birthYear": 1995, "sex": "male", "weightKg": 75, "donationType": "whole_blood", "lastDonationDate": "2026-12-01", "deferralReasons": [] }
```

- `sex`: male | female، `donationType`: whole_blood | platelets (الافتراضي whole_blood).
- `deferralReasons`: أي من fever_last_14_days، antibiotics_current، surgery_last_6_months، pregnancy_or_breastfeeding، tattoo_piercing_last_6_months، anemia_diagnosed، uncontrolled_chronic_condition.

الاستجابة:

```json
{
  "eligible": false,
  "checks": [
    { "id": "age", "label": "العمر", "passed": true, "blocking": true, "detail": "العمر 31 سنة — ضمن النطاق المسموح (18–60)" },
    { "id": "interval", "label": "فترة الانتظار", "passed": false, "blocking": true, "detail": "آخر تبرع 2026-12-01 — الفترة المطلوبة 90 يومًا، يتبقى 74 يومًا حتى 2027-03-01" }
  ],
  "nextEligibleDate": "2027-03-01",
  "daysRemaining": 74,
  "evaluatedOn": "2026-12-17",
  "disclaimer": "النتيجة إرشادية ولا تغني عن فحص بنك الدم الطبي قبل التبرع — القرار النهائي دائمًا للطبيب المعالج"
}
```

### GET /v1/cities

كتالوج المدن المشمولة: `{ "id": "sanaa", "nameAr": "صنعاء", "governorateAr": "أمانة العاصمة", "hasBloodBank": true }`.

## مسارات المراجعة [محمية]

الترويسة الإلزامية: `x-moderator-key: <MODERATOR_KEY>`. المفتاح غير مضبوط في الخادم = قفل تام.

### GET /v1/review/queue

كل الطلبات المنتظرة (`pending`).

### POST /v1/review/requests/:id

```json
{ "action": "approve" }
```
أو
```json
{ "action": "reject", "reason": "لا يمكن التحقق من المستشفى" }
```

الرفض يتطلب سببًا ≥3 محارف. `409 INVALID_TRANSITION` إذا كان الطلب ليس في حالة pending.

### GET /v1/review/requests/:id/pledges

سجل التعهدات على طلب — شفافية كاملة للمراجع.

## حد المعدل

نقاط الكتابة (تقديم طلب، تعهد) محمية بدلو رموز لكل IP — الافتراضي: 120 طلبًا لحظيًا مع ملء 60 في الدقيقة. التجاوز يعيد `429` مع رسالة عربية واضحة.
