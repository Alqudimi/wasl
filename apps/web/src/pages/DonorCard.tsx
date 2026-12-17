import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { clearDonorProfile, currentAge, evaluateLocally, loadDonorProfile, saveDonorProfile, type DonorProfile } from '../lib/donor';
import { BLOOD_TYPES, formatArabicDate, formatCountdown } from '@wasl/shared';
import type { DonorMatch } from '@wasl/shared';
import { RequestCard } from '../components/RequestCard';
import { EmptyState } from '../components/EmptyState';

/**
 * بطاقة المتبرع — محفوظة في الجهاز (localStorage) وتعمل دون اتصال:
 * تذكيرك بتاريخ التبرع القادم وقائمة الطلبات المناسبة لفصيلتك.
 */
export function DonorCard(): JSX.Element {
  const [profile, setProfile] = useState<DonorProfile | null>(null);
  const [birthYear, setBirthYear] = useState('');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [weightKg, setWeightKg] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [matches, setMatches] = useState<DonorMatch[]>([]);
  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const stored = loadDonorProfile();
    if (stored) {
      setProfile(stored);
      setBirthYear(String(stored.birthYear));
      setSex(stored.sex);
      setWeightKg(String(stored.weightKg));
      setBloodType(stored.bloodType);
      setLastDonationDate(stored.lastDonationDate ?? '');
    }
  }, []);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    api
      .matches(profile.bloodType)
      .then((data) => {
        if (active) setMatches(data.slice(0, 6));
      })
      .catch(() => undefined); // دون اتصال تظهر البطاقة والعد التنازلي فقط
    return () => {
      active = false;
    };
  }, [profile]);

  function save(): void {
    const year = Number(birthYear);
    const weight = Number(weightKg);
    if (!year || !weight) return;
    const stored: DonorProfile = {
      birthYear: year,
      sex,
      weightKg: weight,
      bloodType,
      lastDonationDate: lastDonationDate || undefined,
    };
    saveDonorProfile(stored);
    setProfile(stored);
  }

  const localResult = useMemo(() => (profile ? evaluateLocally(profile) : null), [profile]);

  if (!profile) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-black text-blood-950">أنشئ بطاقة متبرعك</h1>
        <p className="leading-relaxed text-blood-800">
          بطاقتك تحفظ سنة الميلاد والوزن والفصيلة وتاريخ آخر تبرع في جهازك فقط — لا حساب ولا إرسال للخادم،
          وتعمل دون اتصال لتذكيرك بموعدك القادم وتناسبك مع الطلبات.
        </p>
        <div className="card grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="card-birth">سنة الميلاد</label>
            <input id="card-birth" type="number" min={1930} max={2020} className="input-field numeric" placeholder="1995" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} />
          </div>
          <div>
            <span className="field-label">الجنس</span>
            <div className="flex gap-4 text-sm font-semibold text-blood-900">
              <label className="inline-flex items-center gap-1.5">
                <input type="radio" name="card-sex" checked={sex === 'male'} onChange={() => setSex('male')} />
                رجل
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="radio" name="card-sex" checked={sex === 'female'} onChange={() => setSex('female')} />
                امرأة
              </label>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="card-weight">الوزن (كغ)</label>
            <input id="card-weight" type="number" min={20} max={300} className="input-field numeric" placeholder="70" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="card-type">فصيلتك</label>
            <select id="card-type" className="input-field" value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
              {BLOOD_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="card-last">تاريخ آخر تبرع (اختياري)</label>
            <input id="card-last" type="date" className="input-field numeric" value={lastDonationDate} onChange={(e) => setLastDonationDate(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn-primary w-full" onClick={save}>احفظ بطاقتي في هذا الجهاز</button>
          </div>
        </div>
      </div>
    );
  }

  const nextDonationDays = localResult?.daysRemaining ?? null;
  const nextDonationDate = localResult?.nextEligibleDate ?? null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-blood-950">بطاقة متبرعك</h1>
        <button
          className="text-sm font-semibold text-blood-700 underline"
          onClick={() => {
            clearDonorProfile();
            setProfile(null);
          }}
        >
          حذف البطاقة
        </button>
      </div>

      <div className="card border-r-4 border-r-blood-700">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-blood-900 px-4 py-2 text-2xl font-black text-white" dir="ltr">
            <span className="numeric">{profile.bloodType}</span>
          </span>
          <div className="text-sm font-semibold text-blood-800">
            <p>العمر: {currentAge(profile.birthYear)} سنة</p>
            <p>الوزن: {profile.weightKg} كغ</p>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-blood-100 p-4">
          {nextDonationDate ? (
            <>
              <p className="font-bold text-blood-900">أول تاريخ متاح للتبرع التالي:</p>
              <p className="mt-1 text-lg font-black text-blood-800">{formatArabicDate(nextDonationDate) ?? nextDonationDate}</p>
              <p className="mt-1 text-sm font-semibold text-blood-700">
                {nextDonationDays ? formatCountdown(nextDonationDays) : 'استعد — أنت في الموعد'}
              </p>
            </>
          ) : (
            <p className="font-bold text-blood-900">لا فترة انتظار مسجلة — يمكنك التبرع الآن إن كنت مؤهلًا.</p>
          )}
        </div>
        {localResult ? (
          <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-semibold ${localResult.eligible ? 'bg-green-50 text-green-900' : 'bg-red-50 text-red-900'}`}>
            {localResult.eligible ? 'وفق بيانات بطاقتك: أنت مؤهل للتبرع اليوم.' : 'وفق بيانات بطاقتك: هناك مانع أو فترة انتظار قائمة — راجع صفحة «أهليتي».'}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-blood-600">البطاقة مخزنة في هذا الجهاز حصرًا — مسح بيانات المتصفح يمحوها نهائيًا.</p>
      </div>

      <section>
        <h2 className="text-xl font-bold text-blood-950">طلبات مناسبة لفصيلتك</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.length > 0 ? (
            matches.map((match) => (
              <RequestCard key={match.request.id} request={match.request} todayIso={todayIso} />
            ))
          ) : (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState
                title="لا طلبات متوافقة معروضة الآن"
                hint="عند نشر طلب جديد متوافق مع فصيلتك سيظهر هنا مباشرة بعد اعتماد المراجع."
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
