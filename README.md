# وصل (Wasl)

**وصل يربط المتبرع بالحالة — فصيلتك تنقذ حياة اليوم.**

منصة يمنية مفتوحة المصدر تربط المتبرعين التطوعيين بالدم بالحالات المحتاجة:
مطابقة فصائل دقيقة بمصفوفة ABO/Rh القياسية، حاسبة أهلية ذاتية تعمل محليًا،
طلبات تبرع موثقة من مستشفيات وبنوك دم تمر بمراجعة بشرية قبل النشر،
وواجهة عربية RTL خفيفة تعمل دون اتصال (PWA) على شبكات اليمن المتقطعة.

**Wasl** is an open-source Yemeni platform that connects voluntary blood donors with patients in need — precise ABO/Rh compatibility matching, a self-check eligibility engine, human-reviewed donation requests from hospitals and blood banks, and a lightweight Arabic RTL PWA that works offline.

---

## لماذا وصل؟

اليمن يواجه فجوة دائمة: مستشفيات تطلب فصيلة نادرة في اليوم نفسه، ومتبرعون راغبون لا يعرفون أين ومتى وعلى أي شرط. وصل يسد الفجوة بطريقة ثلاثية:

1. **مطابقة صحيحة**: كثير من الناس لا يعرفون من يتبرع لمن — وصل يحسمها بمصفوفة التوافق الكاملة الثمانية، ويعلم المتبرع بجودة المطابقة (تام/متوافق).
2. **أهلية قبل الذهاب**: من يتجه لمبنى بنك الدم ثم يُرجَّع (وزنًا أو فترة انتظار أو مانع مؤقت) يخسر وقته وحماسته — وصل يفحص ذاتيًا في المتصفح دون إرسال أي بيانات.
3. **ثقة بالطلبات**: أي إعلان قد يكون مضللًا؛ كل طلب في وصل يمر بمراجعة بشرية (مفتاح مشرف) قبل ظهوره، والرفض يتطلب سببًا مكتوبًا.

## الوظائف الأساسية

- **محرك التوافق**: مصفوفة ABO/Rh كاملة + جودة المطابقة + جدول تعليمي عربي — نقّي ويعمل في المتصفح والخادم بنفس الشيفرة.
- **محرك الأهلية**: العمر (18–60)، الوزن (50 كغ+)، فترات الانتظار (90 يومًا للرجال و120 للنساء للدم الكامل، 14 للصفائح)، وسبعة موانع مؤقتة ذاتية الإقرار — مع التاريخ القادم المتاح والعد التنازلي.
- **طلبات موثقة**: تقديم من مستشفى/بنك دم/أهل → طابور مراجعة → اعتماد أو رفض بسبب مكتوب → عرض علني مع تقدم الوحدات → اكتمال تلقائي عند التغطية.
- **تعهدات المتبرعين**: تسجيل تعهد مقيد بالفصيلة المتوافقة وبما تبقى من الوحدات، مع حماية من الغرغرة (حد معدل) والتكرار (409).
- **«الطلبات المناسبة لفصيلتي»**: ترتيب بالاستعجال (حرجة 24 ساعة ثم عالية 72 ثم عادية) ثم قرب الاستحقاق.
- **بطاقة المتبرع**: بيانات تعيش في جهازك حصرًا (localStorage) مع تذكير بالموعد القادم — تعمل دون اتصال.
- **API عامة موثقة** بعقود Zod مشتركة مصدر الحقيقة الوحيد.

## البنية

Monorepo بأدوات npm Workspaces — TypeScript صارم في كل مجال:

| الجزء | التقنية | الوصف |
| --- | --- | --- |
| `packages/shared` | TypeScript + Zod + Vitest | عقود المنصة، محركا التوافق والأهلية النقيان، الكتالوجات، التنسيقات العربية |
| `apps/api` | NestJS + Fastify + SQLite (better-sqlite3) | REST API بمعمارية نظيفة: نطاق → تطبيق → بنية → عرض |
| `apps/web` | React + Vite + Tailwind + vite-plugin-pwa | واجهة عربية RTL خفيفة، PWA كاملة تعمل دون اتصال، حاسبات محلية بالمحرك المشترك |

## البدء السريع

المتطلبات: Node.js 22+.

```bash
# تثبيت الاعتماديات
npm install

# بناء الحزمة المشتركة (مطلوب مرة واحدة قبل أي شيء)
npm run build -w packages/shared

# تشغيل الـ API على http://localhost:3001
npm run dev:api

# تشغيل الواجهة على http://localhost:5174 (في طرفية أخرى)
npm run dev:web
```

التحقق الكامل محليًا (نفس ما يجريه CI):

```bash
npm run build     # مشتركة ثم API ثم واجهة
npm run lint      # ESLint بقواعد الأنواع
npm run typecheck # TypeScript صارم في الثلاثة
npm test          # Vitest: محركات + حالات استخدام
```

### إعداد البيئة

انسخ `.env.example` إلى `.env` واضبط ما يلزم — أهم متغيرين:

- `MODERATOR_KEY`: مفتاح مسارات المراجعة (`/v1/review`). إن لم يُضبط فالمسارات مقفلة تمامًا (آمن افتراضيًا).
- `PERSISTENCE`: `sqlite` (افتراضي، ملف في `DB_PATH`) أو `memory` (تجربة سريعة واختبارات).

## نقاط API الرئيسية

الوثيقة الكاملة في [`docs/api.md`](docs/api.md)، والملخص:

```text
GET  /health                              نبض الخدمة
GET  /v1/stats                            إحصاءات المنصة
GET  /v1/requests?cityId=&bloodType=&urgency=   الطلبات المعتمدة
GET  /v1/requests/:id                     طلب واحد
POST /v1/requests                         تقديم طلب (يدخل المراجعة)
POST /v1/requests/:id/pledge              تعهد متبرع
GET  /v1/requests/matches?bloodType=O-    الطلبات المناسبة لفصيلة
GET  /v1/compatibility                    مصفوفة التوافق الكاملة
GET  /v1/compatibility/type?bloodType=O-  توافق فصيلة محددة
POST /v1/eligibility                      تقييم أهلية (استعلام صرف، لا تخزين)
GET  /v1/cities                           كتالوج المدن المشمولة
GET  /v1/review/queue                     [محمي] طابور المراجعة
POST /v1/review/requests/:id              [محمي] اعتماد/رفض بسبب
```

## الأمان والخصوصية

- لا حسابات ولا أسماء مرضى ولا هوية متبرعين على الخادم.
- سياق الحالة يوصف بالعملية أو المرض فقط («عملية قيصرية»)، دون أي اسم شخص.
- بيانات بطاقة المتبرع وحاسبة الأهلية تعمل محليًا في المتصفح ولا تغادر الجهاز.
- التعهد يخزن لقبًا ورقم اتصال تصلان لجهة الحالة والمراجع حصرًا.
- رؤية التفاصيل في [SECURITY.md](SECURITY.md) وسياسة الإفصاح المسؤول.

## إخلاء المسؤولية الطبي

كل نتائج الأهلية والتوافق في وصل **إرشادية** وتسبق الفحص الطبي في بنك الدم ولا تغني عنه — القرار النهائي دائمًا للطبيب المعالج ومختص بنك الدم. القواعد الرقمية تعكس الممارسة الشائعة في بنوك الدم اليمنية والعربية، وهي قابلة للتحسين بمساهمات موثقة (راجع CONTRIBUTING.md).

## المساهمة

المساهمات مرحب بها — اقرأ [CONTRIBUTING.md](CONTRIBUTING.md). أسرع المساهمات قيمةً:
تصحيح قاعدة أهلية بمرجع طبي موثق، إضافة مدينة للكتالوج، تحسين نصوص الدليل الطبي، وترجمة الواجهة.

## الترخيص

MIT — راجع [LICENSE](LICENSE).

## المؤلف

**عبدالعزيز محمد القديمي (Abdulaziz Mohammed Alqudimi)**
GitHub: [Alqudimi](https://github.com/Alqudimi)

---

## English Summary

**Wasl** (Arabic for «connection») connects voluntary blood donors with patients in need across Yemen. It ships a precise ABO/Rh compatibility engine, a self-check donation eligibility engine (age, weight, wait intervals, temporary deferrals), human-reviewed donation requests with a moderator workflow, donor pledges constrained by compatibility and remaining units, and an Arabic RTL PWA that works offline on unreliable networks. Clean architecture on NestJS + Fastify + SQLite (API), React + Vite + Tailwind (web), and a shared Zod-contract package that is the single source of truth. Public documented REST API, 92 tests, strict TypeScript, MIT licensed.
