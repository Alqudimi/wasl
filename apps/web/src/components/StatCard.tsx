/** بطاقة إحصاء واحدة في لوحة الرئيسية. */
export function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }): JSX.Element {
  return (
    <div className="card text-center">
      <p className="text-3xl font-black text-blood-700">
        <span className="numeric">{value}</span>
      </p>
      <p className="mt-1 text-sm font-semibold text-blood-900">{label}</p>
      {hint ? <p className="mt-0.5 text-xs text-blood-600">{hint}</p> : null}
    </div>
  );
}
