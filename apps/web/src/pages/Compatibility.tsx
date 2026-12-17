import { useState } from 'react';
import {
  BLOOD_TYPES,
  BLOOD_TYPE_LABELS_AR,
  fullCompatibilityTable,
  isCompatible,
  compatibilityResult,
} from '@wasl/shared';
import type { BloodType } from '@wasl/shared';
import { BloodTypeBadge } from '../components/BloodTypeBadge';

/**
 * صفحة التوافق — تعمل محليًا بالكامل بالمحرك المشترك دون أي اتصال.
 * الجدول الثماني الكامل + حاسبة سؤال واحد: «أنا X — لأي فصائل أتبرع؟»
 */
export function Compatibility(): JSX.Element {
  const table = fullCompatibilityTable();
  const [selected, setSelected] = useState<BloodType>('O-');
  const result = compatibilityResult(selected);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-blood-950">مصفوفة توافق فصائل الدم</h1>
      <p className="leading-relaxed text-blood-800">
        قاعدة ABO/Rh القياسية المعتمدة في بنوك الدم: الصمام السالب يمتص الموجب ولا يُعكس أبدًا،
        وO- يتبرع للجميع، وAB+ يتلقى من الجميع. كل الحساب هنا يعمل في متصفحك دون اتصال.
      </p>

      <div className="card">
        <h2 className="font-bold text-blood-950">جرّب فصيلتك</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {BLOOD_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelected(type)}
              className={`rounded-lg px-3 py-1.5 font-black transition ${
                selected === type ? 'bg-blood-800 text-white' : 'bg-blood-100 text-blood-900 hover:bg-blood-200'
              }`}
              dir="ltr"
            >
              <span className="numeric">{type}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-bold text-green-900">تتبرع لـ {result.compatibleRecipients.length} فصائل</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.compatibleRecipients.map((type) => (
                <BloodTypeBadge key={type} type={type} />
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-4">
            <p className="text-sm font-bold text-sky-900">تتلقى من {result.compatibleDonors.length} فصائل</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.compatibleDonors.map((type) => (
                <BloodTypeBadge key={type} type={type} />
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-blood-800">{result.summary}</p>
      </div>

      <div className="card overflow-x-auto">
        <h2 className="font-bold text-blood-950">الجدول الكامل</h2>
        <table className="mt-3 w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-blood-200 text-right text-blood-900">
              <th className="py-2 pl-2 font-bold">المتبرع</th>
              <th className="py-2 font-bold">يتبرع لهذه الفصائل</th>
            </tr>
          </thead>
          <tbody>
            {table.map((row) => (
              <tr key={row.donor} className="border-b border-blood-50 last:border-0">
                <td className="py-2.5 pl-2">
                  <span className="rounded-lg bg-blood-900 px-2.5 py-1 text-xs font-black text-white" dir="ltr">
                    <span className="numeric">{row.donor}</span>
                  </span>
                </td>
                <td className="py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {row.recipients.map((recipient) => (
                      <span
                        key={recipient}
                        className={`rounded px-1.5 py-0.5 text-xs font-bold ${
                          isCompatible(row.donor, recipient)
                            ? 'bg-green-100 text-green-900'
                            : 'bg-red-100 text-red-900'
                        }`}
                        dir="ltr"
                      >
                        <span className="numeric">{recipient}</span>
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-blood-600">
          {BLOOD_TYPE_LABELS_AR['AB+']} هو المستقبل الشامل، و{BLOOD_TYPE_LABELS_AR['O-']} هو المتبرع الشامل — الشرح التفصيلي في قسم «عن وصل».
        </p>
      </div>
    </div>
  );
}
