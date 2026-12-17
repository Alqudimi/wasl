import { Link } from 'react-router-dom';
import { cityDisplayName, formatArabicDate, daysUntilDue, formatCountdown, resolveDueDate } from '@wasl/shared';
import type { DonationRequest } from '@wasl/shared';
import { BloodTypeBadge } from './BloodTypeBadge';
import { ProgressUnits } from './ProgressUnits';
import { UrgencyBadge } from './UrgencyBadge';

/** بطاقة الطلب في القوائم — كل ما يحتاجه المتبرع ليقرر في ثوانٍ. */
export function RequestCard({ request, todayIso }: { request: DonationRequest; todayIso: string }): JSX.Element {
  const due = resolveDueDate(request.dueDate, request.createdAt);
  const remaining = daysUntilDue(due, todayIso);
  return (
    <Link
      to={`/requests/${request.id}`}
      className="card block transition hover:-translate-y-0.5 hover:border-blood-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <BloodTypeBadge type={request.bloodType} />
          <UrgencyBadge urgency={request.urgency} />
        </div>
        <span className="text-xs font-semibold text-blood-700">{formatCountdown(remaining)}</span>
      </div>
      <h3 className="mt-3 text-lg font-bold leading-snug text-blood-950">{request.hospitalName}</h3>
      <p className="mt-1 text-sm text-blood-800">
        {cityDisplayName(request.cityId) ?? request.cityId}
        {request.patientContext ? ` — ${request.patientContext}` : ''}
      </p>
      <div className="mt-3">
        <ProgressUnits pledged={request.pledgedUnits} needed={request.unitsNeeded} />
      </div>
      <p className="mt-2 text-xs text-blood-600">
        آخر موعد: {formatArabicDate(due) ?? 'غير محدد'}
      </p>
    </Link>
  );
}
