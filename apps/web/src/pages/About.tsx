import { APP_NAME_AR, APP_TAGLINE_AR, REPOSITORY_URL, ELIGIBILITY_RULES } from '@wasl/shared';

/** صفحة «عن وصل»: الهدف، خطوات التبرع، قواعد المحرك، والخصوصية. */
export function About(): JSX.Element {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-black text-blood-950">عن {APP_NAME_AR}</h1>
        <p className="mt-2 leading-relaxed text-blood-800">{APP_TAGLINE_AR}</p>
        <p className="mt-2 leading-relaxed text-blood-800">
          اليمن يواجه فجوة دائمة بين من يستطيع التبرع ومن يحتاج الدم فعلًا: مستشفيات تطلب فصيلة نادرة
          في اليوم نفسه، ومتبرعون راغبون لا يعرفون أين ومتى وعلي أي شرط. وصل يسد هذه الفجوة بطريقة
          ثلاثية: مطابقة فصائل دقيقة، أهلية ذاتية صادقة، وطلبات موثقة تمر بمراجعة بشرية قبل النشر.
        </p>
      </section>

      <section className="card">
        <h2 className="font-bold text-blood-950">كيف تتبرع في 4 خطوات؟</h2>
        <ol className="mt-3 list-decimal space-y-2 pr-5 text-blood-900">
          <li>تحقق من أهليتك في صفحة «أهليتي» — حساب محلي لا يغادر جهازك.</li>
          <li>تصفح «الطلبات» أو اطلب قائمة «الطلبات المناسبة لفصيلتي» من بطاقتك.</li>
          <li>سجل تعهدك على الحالة التي تخدمها فصيلتك، ثم اتصل بجهة الحالة لتحديد الموعد.</li>
          <li>توجه للفرع، اجتز الفحص الطبي، وتبرع — ثم سجل التاريخ في بطاقتك ليبدأ عد الانتظار.</li>
        </ol>
      </section>

      <section className="card">
        <h2 className="font-bold text-blood-950">القواعد التي يعمل بها المحرك</h2>
        <ul className="mt-3 space-y-2 text-blood-900">
          <li>• العمر: {ELIGIBILITY_RULES.MIN_AGE}–{ELIGIBILITY_RULES.MAX_AGE} سنة.</li>
          <li>• الوزن: {ELIGIBILITY_RULES.MIN_WEIGHT_KG} كغ فأكثر.</li>
          <li>• فترة الانتظار للدم الكامل: {ELIGIBILITY_RULES.INTERVAL_DAYS.whole_blood.male} يومًا للرجال و{ELIGIBILITY_RULES.INTERVAL_DAYS.whole_blood.female} يومًا للنساء (الممارسة الشائعة في بنوك الدم العربية).</li>
          <li>• فترة الانتظار للصفائح: {ELIGIBILITY_RULES.INTERVAL_DAYS.platelets.male} يومًا للجميع.</li>
          <li>• الموانع المؤقتة: حمى حديثة، مضادات حيوية، جراحة كبرى، حمل وإرضاع، وشم حديث، أنيميا، مرض مزمن غير منضبط — كلها تأجيل مؤقت وليست رفضًا نهائيًا.</li>
        </ul>
        <p className="mt-3 rounded-lg bg-blood-50 px-3 py-2 text-sm text-blood-800">
          كل هذه القواعد معلنة ومكتوبة في الحزمة المشتركة للمشروع — يمكنك قراءتها ومراجعتها والمساهمة في تحسينها.
        </p>
      </section>

      <section className="card">
        <h2 className="font-bold text-blood-950">الخصوصية</h2>
        <p className="mt-2 leading-relaxed text-blood-800">
          لا حسابات، لا أسماء مرضى، لا هوية متبرعين على الخادم. حاسبة الأهلية وبطاقة المتبرع تعملان محليًا
          في متصفحك، والتعهد يخزن لقبًا ورقم اتصال فقط تصلان لجهة الحالة والمراجع حصرًا. سياق الحالة يوصف
          بالعملية أو المرض دون أي اسم شخص.
        </p>
        <a className="mt-3 inline-block font-semibold text-blood-700 underline" href={REPOSITORY_URL} target="_blank" rel="noreferrer">
          الشيفرة الكاملة مفتوحة على GitHub
        </a>
      </section>
    </div>
  );
}
