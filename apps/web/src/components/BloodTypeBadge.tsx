import { BLOOD_TYPE_LABELS_AR } from '@wasl/shared';
import type { BloodType } from '@wasl/shared';

/** شارة الفصيلة — صمام أحمر يظهر بمؤشر واضح. */
export function BloodTypeBadge({ type, size = 'md' }: { type: BloodType; size?: 'md' | 'lg' }): JSX.Element {
  const dims = size === 'lg' ? 'px-4 py-2 text-lg' : 'px-3 py-1 text-sm';
  return (
    <span className={`inline-flex items-center rounded-lg bg-blood-900 font-black text-white ${dims}`} dir="ltr">
      <span className="numeric">{type}</span>
      <span className="mx-1 hidden">|</span>
      <span className="sr-only">{BLOOD_TYPE_LABELS_AR[type]}</span>
    </span>
  );
}
