import { formatUnitsProgress, unitsCoveragePercent } from '@wasl/shared';

/** شريط تقدم الوحدات — يترجم التعهدات إلى نسبة مرئية واحدة. */
export function ProgressUnits({ pledged, needed }: { pledged: number; needed: number }): JSX.Element {
  const percent = unitsCoveragePercent(pledged, needed);
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold text-blood-800">
        <span>{formatUnitsProgress(pledged, needed)}</span>
        <span className="numeric">{percent}%</span>
      </div>
      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-blood-100">
        <div
          className="h-full rounded-full bg-blood-600 transition-all"
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
