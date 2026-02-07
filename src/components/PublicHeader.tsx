import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'text-brand-700 font-semibold'
    : 'text-slate-600 hover:text-brand-700';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sectionLinks = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/#services' },
    { label: 'Reviews', href: '/#testimonials' },
    { label: 'FAQ', href: '/#faq' }
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_1fr_auto] items-center px-6 py-4">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/clean-sweep-logo-512.png"
            alt="Clean Sweep logo"
            className="h-10 w-10 rounded-full object-contain"
          />
          <span className="font-display text-2xl text-ink">Clean Sweep</span>
        </Link>
        <nav className="hidden items-center justify-center gap-6 text-sm md:flex">
          {sectionLinks.map((link) =>
            link.href === '/' ? (
              <NavLink key={link.label} to={link.href} className={navLinkClass}>
                {link.label}
              </NavLink>
            ) : (
              <a key={link.label} href={link.href} className="text-slate-600 hover:text-brand-700">
                {link.label}
              </a>
            )
          )}
        </nav>
        <div className="flex items-center justify-end gap-3">
          <Link
            to="/book"
            className="inline-flex items-center justify-center rounded-full bg-brand-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600 md:px-5 md:text-sm"
          >
            Book now
          </Link>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-brand-200 hover:text-brand-700 md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7H20M4 12H20M4 17H20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="absolute inset-x-4 top-4 rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xl text-ink">Menu</span>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-600 transition hover:border-brand-200 hover:text-brand-700"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <div className="mt-6 grid gap-3">
              {sectionLinks.map((link) =>
                link.href === '/' ? (
                  <NavLink
                    key={link.label}
                    to={link.href}
                    className="rounded-2xl border border-slate-100 px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand-200 hover:text-brand-700"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    className="rounded-2xl border border-slate-100 px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand-200 hover:text-brand-700"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </a>
                )
              )}
              <Link
                to="/book"
                className="mt-2 inline-flex items-center justify-center rounded-2xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
                onClick={() => setMobileOpen(false)}
              >
                Book now
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
