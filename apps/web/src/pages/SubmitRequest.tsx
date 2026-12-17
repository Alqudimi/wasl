import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { BLOOD_TYPES, YEMENI_CITIES, URGENCY_META, formatArabicDate } from '@wasl/shared';

/** صفحة إعلان حالة — نموذج بنك الدم/المستشفى/الأهل مع شرح دورة المراجعة. */
export function SubmitRequest(): JSX.Element {
  const [cities, setCities] = useState<Array<{ id: string; nameAr: string }>>(YEMENI_CITIES.map((c) => ({ id: c.id, nameAr: c.nameAr })));
  const [form, setForm] = useState({
    hospitalName: '',
    cityId: '',
    bloodType: '',
    unitsNeeded: 1,
    urgency: 'normal',
    dueDate: '',
    patientContext: '',
    contactName: '',
    contactPhone: '',
    submittedBy: 'hospital',
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .cities()
      .then((data) => setCities(data.map((c) => ({ id: c.id, nameAr: c.nameAr }))))
      .catch(() => undefined); // الكتالوج المحلي بديل جيد دون اتصال
  }, []);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]): void {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function submit(): Promise<void> {
    setSending(true);
    setFeedback(null);
    try {
      const result = await api.submitRequest({
        ...form,
        unitsNeeded: Number(form.unitsNeeded),
        dueDate: form.dueDate || undefined,
        patientContext: form.patientContext || undefined,
      });
      setFeedback({
        ok: true,
        text: `سُجل الطلب برقم ${result.request.id} — ${result.reviewNote}`,
      });
    } catch (caught) {
      if (caught instanceof ApiError) {
        const detail = caught.details
          ? Array.isArray(caught.details)
            ? (caught.details as Array<{ path: string; message: string }>).map((d) => `${d.path}: ${d.message}`).join('، ')
            : ''
          : '';
        setFeedback({ ok: false, text: detail ? `${caught.message} — ${detail}` : caught.message });
      } else {
        setFeedback({ ok: false, text: 'خطأ غير متوقع — أعد المحاولة' });
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-blood-950">أعلن حالة تحتاج تبرعًا</h1>
      <p className="leading-relaxed text-blood-800">
        مسموح للمستشفيات وبنوك الدم وأهل المرضى بالإعلان. كل طلب يمر بمراجعة بشرية قبل الظهور للجمهور —
        لا ننشر أي اسم مريض ولا أي بيانات هوية، وسياق الحالة يوصف بالعملية أو الحالة فقط.
      </p>

      <div className="card grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="hospital">اسم المستشفى / بنك الدم</label>
          <input id="hospital" className="input-field" placeholder="مستشفى الجمهوري العام" value={form.hospitalName} onChange={(e) => update('hospitalName', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="city">المدينة</label>
          <select id="city" className="input-field" value={form.cityId} onChange={(e) => update('cityId', e.target.value)}>
            <option value="">اختر المدينة</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>{city.nameAr}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="blood">الفصيلة المطلوبة</label>
          <select id="blood" className="input-field" value={form.bloodType} onChange={(e) => update('bloodType', e.target.value)}>
            <option value="">اختر الفصيلة</option>
            {BLOOD_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="units">عدد الوحدات (1–10)</label>
          <input id="units" type="number" min={1} max={10} className="input-field numeric" value={form.unitsNeeded} onChange={(e) => update('unitsNeeded', Number(e.target.value))} />
        </div>
        <div>
          <label className="field-label" htmlFor="urgency">الاستعجال</label>
          <select id="urgency" className="input-field" value={form.urgency} onChange={(e) => update('urgency', e.target.value)}>
            {Object.entries(URGENCY_META).map(([key, meta]) => (
              <option key={key} value={key}>{meta.labelAr} (نافذة {meta.slaHours} ساعة)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="due">آخر موعد (اختياري)</label>
          <input id="due" type="date" className="input-field numeric" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} />
          <p className="mt-1 text-xs text-blood-600">اتركه فارغًا ليحسب تلقائيًا بعد 7 أيام{form.dueDate ? ` — المحدد: ${formatArabicDate(form.dueDate) ?? ''}` : ''}</p>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="context">سياق الحالة (دون اسم المريض)</label>
          <input id="context" className="input-field" placeholder="عملية قيصرية طارئة — قسم الولادة" value={form.patientContext} onChange={(e) => update('patientContext', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="contact-name">اسم جهة الاتصال</label>
          <input id="contact-name" className="input-field" placeholder="قسم الطوارئ" value={form.contactName} onChange={(e) => update('contactName', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="contact-phone">رقم الاتصال</label>
          <input id="contact-phone" className="input-field numeric" dir="ltr" placeholder="+967 771 000 000" value={form.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <span className="field-label">من يقدم الطلب؟</span>
          <div className="flex gap-4 text-sm font-semibold text-blood-900">
            {[
              ['hospital', 'مستشفى'],
              ['blood_bank', 'بنك دم'],
              ['family', 'أهل المريض'],
            ].map(([value, label]) => (
              <label key={value} className="inline-flex items-center gap-1.5">
                <input type="radio" name="submitted-by" value={value} checked={form.submittedBy === value} onChange={(e) => update('submittedBy', e.target.value)} />
                {label}
              </label>
            ))}
          </div>
        </div>
        <div className="sm:col-span-2">
          <button className="btn-primary w-full" disabled={sending} onClick={() => void submit()}>
            {sending ? 'جارٍ الإرسال...' : 'أرسل الطلب للمراجعة'}
          </button>
        </div>
      </div>

      {feedback ? (
        <p className={`rounded-lg px-4 py-3 text-sm font-semibold ${feedback.ok ? 'border border-green-300 bg-green-50 text-green-800' : 'border border-red-300 bg-red-50 text-red-800'}`}>
          {feedback.text}
          {feedback.ok ? (
            <>
              {' '}
              <Link className="underline" to="/requests">تصفح الطلبات المعتمدة</Link>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
