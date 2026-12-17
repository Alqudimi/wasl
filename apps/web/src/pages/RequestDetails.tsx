import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import { BloodTypeBadge } from '../components/BloodTypeBadge';
import { ProgressUnits } from '../components/ProgressUnits';
import { UrgencyBadge } from '../components/UrgencyBadge';
import {
  BLOOD_TYPES,
  cityDisplayName,
  formatArabicDate,
  formatCountdown,
  daysUntilDue,
  resolveDueDate,
  matchQuality,
  MEDICAL_DISCLAIMER_AR,
} from '@wasl/shared';
import type { BloodType, DonationRequest } from '@wasl/shared';

/** صفحة الطلب الواحد — التفاصيل كاملة وزر التعهد لمن فصيلته متوافقة. */
export function RequestDetails(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [donorType, setDonorType] = useState('');
  const [pledgeName, setPledgeName] = useState('');
  const [pledgePhone, setPledgePhone] = useState('');
  const [pledgeUnits, setPledgeUnits] = useState(1);
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api
      .getRequest(id)
      .then((data) => {
        if (active) setRequest(data);
      })
      .catch((caught: unknown) => {
        if (active && caught instanceof ApiError) setError(caught.message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return <p className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 font-semibold text-red-800">{error}</p>;
  }
  if (!request) {
    return <p className="py-10 text-center font-semibold text-blood-700">جارٍ تحميل الطلب...</p>;
  }

  const due = resolveDueDate(request.dueDate, request.createdAt);
  const remaining = daysUntilDue(due, todayIso);
  const isOpen = request.status === 'approved' && request.pledgedUnits < request.unitsNeeded;
  const myQuality = donorType ? matchQuality(donorType as BloodType, request.bloodType) : null;
  const compatible = myQuality !== null && myQuality !== 'none';

  async function submitPledge(): Promise<void> {
    if (!id) return;
    setSubmitState('sending');
    setFeedback(null);
    try {
      await api.pledge(id, {
        donorName: pledgeName,
        donorPhone: pledgePhone,
        donorBloodType: donorType,
        units: pledgeUnits,
      });
      const fresh = await api.getRequest(id);
      setRequest(fresh);
      setFeedback('سُجل تعهدك — تواصل مع رقم الاتصال الظاهر لإتمام التبرع. الله يجزاك خيرًا.');
      setSubmitState('done');
    } catch (caught) {
      setSubmitState('idle');
      if (caught instanceof ApiError) setFeedback(caught.message);
    }
  }

  return (
    <div className="space-y-5">
      <Link to="/requests" className="text-sm font-semibold text-blood-700 underline">العودة للقائمة</Link>

      <div className="card">
        <div className="flex flex-wrap items-center gap-3">
          <BloodTypeBadge type={request.bloodType} size="lg" />
          <UrgencyBadge urgency={request.urgency} />
          <span className="text-sm font-semibold text-blood-700">{formatCountdown(remaining)}</span>
        </div>
        <h1 className="mt-4 text-2xl font-black text-blood-950">{request.hospitalName}</h1>
        <p className="mt-1 font-semibold text-blood-800">{cityDisplayName(request.cityId) ?? request.cityId}</p>
        {request.patientContext ? <p className="mt-2 leading-relaxed text-blood-900">{request.patientContext}</p> : null}
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-bold text-blood-900">آخر موعد</dt>
            <dd className="text-blood-700">{formatArabicDate(due) ?? 'غير محدد'}</dd>
          </div>
          <div>
            <dt className="font-bold text-blood-900">جهة التقديم</dt>
            <dd className="text-blood-700">
              {request.submittedBy === 'hospital' ? 'مستشفى' : request.submittedBy === 'blood_bank' ? 'بنك دم' : 'أهل المريض'}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-blood-900">الحالة</dt>
            <dd className="text-blood-700">
              {request.status === 'approved' ? 'مفتوحة للتبرع' : request.status === 'fulfilled' ? 'مكتملة التغطية' : request.status === 'pending' ? 'في طابور المراجعة' : 'مرفوضة'}
            </dd>
          </div>
        </dl>
        <div className="mt-4">
          <ProgressUnits pledged={request.pledgedUnits} needed={request.unitsNeeded} />
        </div>
        {isOpen ? (
          <div className="mt-4 rounded-lg bg-blood-100 p-3 text-sm font-semibold text-blood-900">
            للاستفسار والتبرع مباشرة: {request.contactName} — <span className="numeric" dir="ltr">{request.contactPhone}</span>
          </div>
        ) : null}
        <p className="mt-3 text-xs leading-relaxed text-blood-600">{MEDICAL_DISCLAIMER_AR}</p>
      </div>

      {isOpen ? (
        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-blood-950">تعهد بالتبرع لهذه الحالة</h2>

          <div>
            <label className="field-label" htmlFor="my-type">فصيلتي</label>
            <select id="my-type" className="input-field" value={donorType} onChange={(e) => setDonorType(e.target.value)}>
              <option value="">اختر فصيلتك</option>
              {BLOOD_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {myQuality ? (
              <p className={`mt-2 text-sm font-semibold ${compatible ? 'text-green-700' : 'text-red-700'}`}>
                {compatible
                  ? myQuality === 'exact'
                    ? 'فصيلتك مطابقة تمامًا — هذه هي أفضل حالة لك.'
                    : 'فصيلتك متوافقة مع هذا الطلب — يمكن أن تتبرع له.'
                  : 'فصيلتك غير متوافقة مع هذا الطلب — راجع صفحة التوافق لتعرف الفصائل المناسبة لك.'}
              </p>
            ) : null}
          </div>

          {compatible ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="field-label" htmlFor="pledge-name">لقب متبرع</label>
                <input id="pledge-name" className="input-field" placeholder="أبو سيف" value={pledgeName} onChange={(e) => setPledgeName(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="pledge-phone">رقم اتصالك</label>
                <input id="pledge-phone" className="input-field numeric" placeholder="771 000 000" dir="ltr" value={pledgePhone} onChange={(e) => setPledgePhone(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="pledge-units">عدد الوحدات</label>
                <select id="pledge-units" className="input-field" value={pledgeUnits} onChange={(e) => setPledgeUnits(Number(e.target.value))}>
                  <option value={1}>وحدة واحدة</option>
                  <option value={2}>وحدتان</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <button className="btn-primary w-full" disabled={submitState === 'sending' || !pledgeName || !pledgePhone} onClick={() => void submitPledge()}>
                  {submitState === 'sending' ? 'جارٍ التسجيل...' : 'أسجل تعهدي'}
                </button>
                <p className="mt-2 text-xs text-blood-600">
                  التعهد التزام معلن — سيظهر للمراجع ورقمك يصل لجهة الحالة فقط. لا ننشر أي بيانات متبرع علنًا.
                </p>
              </div>
            </div>
          ) : null}

          {feedback ? (
            <p className="rounded-lg border border-blood-300 bg-blood-50 px-4 py-3 text-sm font-semibold text-blood-900">{feedback}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
