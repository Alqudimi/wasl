import { URGENCY_META, type UrgencyLevel } from '@wasl/shared';

/** شارة الاستعجال — الألوان تتدرج من الأحمر الحر إلى الأزرق العادي. */
export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }): JSX.Element {
  const meta = URGENCY_META[urgency];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${meta.tailwind}`}>
      {meta.labelAr}
    </span>
  );
}
