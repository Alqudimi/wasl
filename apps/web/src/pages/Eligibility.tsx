import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DEFERRAL_REASONS,
  DEFERRAL_LABELS_AR,
  evaluateEligibility,
  formatArabicDate,
  formatCountdown,
} from '@wasl/shared';
import type { DeferralReason } from '@wasl/shared';

/**
 * حاسبة الأهلية — تقييم محلي بالكامل في المتصفح بالمحرك المشترك.
 * لا يُرسل أي بيانات للخادم: سنة الميلاد والوزن يبقيان في جهازك.
 */
export function Eligibility(): JSX.Element {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [birthYear, setBirthYear] = useState('');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [weightKg, setWeightKg] = useState('');
  const [donationType, setDonationType] = useState<'whole_blood' | 'platelets'>('whole_blood');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [deferrals, setDeferrals] = useState<Set<DeferralReason>>(new Set());
  const [evaluated, setEvaluated] = useState(false);

  const result = useMemo(() => {
    if (!evaluated) return null;
    const year = Number(birthYear);
    const weight = Number(weightKg);
    if (!year || !weight) return null;
    return evaluateEligibility(
      {
        birthYear: year,
        sex,
        weightKg: weight,
        donationType,
        lastDonationDate: lastDonationDate || undefined,
        deferralReasons: [...deferrals],
      },
      new Date(`${todayIso}T00:00:00Z`),
    );
  }, [evaluated, birthYear, sex, weightKg, donationType, lastDonationDate, deferrals, todayIso]);

  function toggleDeferral(reason: DeferralReason): void {
    setDeferrals((previous) => {
      const next = new Set(previous);
      if (next.has(reason)) {
        next.delete(reason);
      } else {
        next.add(reason);
      }
      return next;
    });
    setEvaluated(false);
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-blood-950">هل أستطيع التبرع؟</h1>
      <p className="leading-relaxed text-blood-800">
        أجب بصدق عن هذه الأسئلة لتعرف أهليتك للتبرع الآن — الحساب يحدث في متصفحك ولا يغادر جهازك أبدًا.
        النتيجة إرشادية وتسبق الفحص الطبي في بنك الدم، لا تحل مكانه.
      </p>

      <div className="card grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="birth-year">سنة الميلاد</label>
          <input id="birth-year" type="number" min={1930} max={2020} className="input-field numeric" placeholder="1995" value={birthYear} onChange={(e) => { setBirthYear(e.target.value); setEvaluated(false); }} />
        </div>
        <div>
          <span className="field-label">الجنس</span>
          <div className="flex gap-4 text-sm font-semibold text-blood-900">
            <label className="inline-flex items-center gap-1.5">
              <input type="radio" name="sex" checked={sex === 'male'} onChange={() => { setSex('male'); setEvaluated(false); }} />
              رجل
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="radio" name="sex" checked={sex === 'female'} onChange={() => { setSex('female'); setEvaluated(false); }} />
              امرأة
            </label>
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="weight">الوزن (كغ)</label>
          <input id="weight" type="number" min={20} max={300} className="input-field numeric" placeholder="70" value={weightKg} onChange={(e) => { setWeightKg(e.target.value); setEvaluated(false); }} />
        </div>
        <div>
          <label className="field-label" htmlFor="donation-type">نوع التبرع</label>
          <select id="donation-type" className="input-field" value={donationType} onChange={(e) => { setDonationType(e.target.value as 'whole_blood' | 'platelets'); setEvaluated(false); }}>
            <option value="whole_blood">دم كامل (الأكثر طلبًا)</option>
            <option value="platelets">صفائح</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="last-donation">تاريخ آخر تبرع (إن وُجد)</label>
          <input id="last-donation" type="date" className="input-field numeric" value={lastDonationDate} onChange={(e) => { setLastDonationDate(e.target.value); setEvaluated(false); }} />
        </div>
        <div className="sm:col-span-2">
          <span className="field-label">هل ينطبق عليك أي من التالي؟ (اتركها فارغة إن لم ينطبق)</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {DEFERRAL_REASONS.map((reason) => (
              <label key={reason} className="inline-flex items-center gap-2 rounded-lg border border-blood-100 bg-white px-3 py-2 text-sm text-blood-900">
                <input type="checkbox" checked={deferrals.has(reason)} onChange={() => toggleDeferral(reason)} />
                {DEFERRAL_LABELS_AR[reason]}
              </label>
            ))}
          </div>
        </div>
        <div className="sm:col-span-2">
          <button className="btn-primary w-full" onClick={() => setEvaluated(true)}>
            احسب أهليتي
          </button>
        </div>
      </div>

      {result ? (
        <div className={`card border-r-4 ${result.eligible ? 'border-r-green-600' : 'border-r-blood-600'}`}>
          <h2 className={`text-xl font-black ${result.eligible ? 'text-green-800' : 'text-blood-900'}`}>
            {result.eligible ? 'أنت مؤهل للتبرع الآن — شكرًا لرغبتك في الإنقاذ' : 'ليس بعد — راجع الفحوص أدناه'}
          </h2>
          {result.nextEligibleDate && !result.eligible ? (
            <p className="mt-2 font-semibold text-blood-800">
              أول تاريخ متاح للتبرع: {formatArabicDate(result.nextEligibleDate) ?? result.nextEligibleDate}
              {result.daysRemaining ? ` — ${formatCountdown(result.daysRemaining)}` : ''}
            </p>
          ) : null}
          <ul className="mt-4 space-y-2">
            {result.checks.map((check) => (
              <li key={check.id} className={`rounded-lg px-3 py-2 text-sm ${check.passed ? 'bg-green-50 text-green-900' : check.blocking ? 'bg-red-50 text-red-900' : 'bg-blood-50 text-blood-900'}`}>
                <span className="font-bold">{check.label}: </span>
                {check.detail}
              </li>
            ))}
          </ul>
          {result.eligible ? (
            <Link to="/requests" className="btn-primary mt-4">تصفح الطلبات المناسبة لك</Link>
          ) : null}
          <p className="mt-3 text-xs leading-relaxed text-blood-600">{result.disclaimer}</p>
        </div>
      ) : null}
    </div>
  );
}
