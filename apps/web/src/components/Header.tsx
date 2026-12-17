import { NavLink } from 'react-router-dom';
import { APP_NAME_AR, APP_TAGLINE_AR } from '@wasl/shared';

const LINKS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/requests', label: 'الطلبات' },
  { to: '/submit', label: 'أعلن حالة' },
  { to: '/compatibility', label: 'التوافق' },
  { to: '/eligibility', label: 'أهليتي' },
  { to: '/donor-card', label: 'بطاقتي' },
  { to: '/about', label: 'عن وصل' },
];

export function Header(): JSX.Element {
  return (
    <header className="border-b border-blood-200 bg-blood-900 text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blood-700 text-xl font-black">وصل</span>
          <span>
            <span className="block text-lg font-bold leading-tight">{APP_NAME_AR}</span>
            <span className="block text-xs text-blood-200">{APP_TAGLINE_AR}</span>
          </span>
        </NavLink>
        <nav className="flex flex-wrap gap-1.5 text-sm font-semibold">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 transition ${isActive ? 'bg-blood-700 text-white' : 'text-blood-100 hover:bg-blood-800'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
