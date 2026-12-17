/** حالة فارغة ودودة — تشرح ماذا تفعل بدل أن تعرض فراغًا. */
export function EmptyState({ title, hint }: { title: string; hint?: string }): JSX.Element {
  return (
    <div className="card flex flex-col items-center justify-center py-10 text-center">
      <span className="text-4xl" aria-hidden>
        🩸
      </span>
      <p className="mt-3 text-lg font-bold text-blood-900">{title}</p>
      {hint ? <p className="mt-1 max-w-md text-sm text-blood-700">{hint}</p> : null}
    </div>
  );
}
