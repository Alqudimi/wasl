import { APP_NAME_AR, REPOSITORY_URL, MEDICAL_DISCLAIMER_AR } from '@wasl/shared';

export function Footer(): JSX.Element {
  return (
    <footer className="border-t border-blood-200 bg-white">
      <div className="mx-auto w-full max-w-5xl px-4 py-5 text-sm text-blood-800">
        <p className="font-semibold">{APP_NAME_AR} — منصة يمنية مفتوحة المصدر</p>
        <p className="mt-1 leading-relaxed text-blood-700">{MEDICAL_DISCLAIMER_AR}</p>
        <a
          className="mt-2 inline-block font-semibold text-blood-700 underline decoration-blood-300 hover:text-blood-900"
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
        >
          المستودع على GitHub — إنضم للمساهمين
        </a>
      </div>
    </footer>
  );
}
