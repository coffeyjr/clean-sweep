import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const currentHash = location.hash;
  const isOnHome = location.pathname === '/';

  const isActiveHash = (hash?: string) =>
    hash ? isOnHome && currentHash === hash : isOnHome && (currentHash === '' || currentHash === '#top');

  const getLinkClass = (hash?: string) => {
    const isActive = isActiveHash(hash);
    return `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-500/20 text-brand-700'
        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
    }`;
  };

  const sectionLinks = [
    { label: 'Home', href: '/', hash: undefined },
    { label: 'Services', href: '/#services', hash: '#services' },
    { label: 'Reviews', href: '/#testimonials', hash: '#testimonials' },
    { label: 'FAQ', href: '/#faq', hash: '#faq' }
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_1fr_auto] items-center px-6 py-5">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/clean-sweep-logo-512.png"
            alt="Clean Sweep logo"
            className="h-10 w-10 rounded-full object-contain"
          />
          <span className="font-display text-[1.4rem] leading-none text-ink">Clean Sweep</span>
        </Link>
        <nav className="hidden items-center justify-center gap-3 text-sm font-semibold tracking-[0.02em] md:flex">
          {sectionLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={getLinkClass(link.hash)}
              aria-current={isActiveHash(link.hash) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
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
              {sectionLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                    isActiveHash(link.hash)
                      ? 'border-brand-200 bg-brand-500/15 text-brand-700'
                      : 'border-slate-100 text-ink hover:border-brand-200 hover:text-brand-700'
                  }`}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActiveHash(link.hash) ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ))}
              <a
                href="tel:+14234701429"
                className="rounded-2xl border border-slate-100 px-4 py-3 text-sm font-semibold text-ink transition hover:border-brand-200 hover:text-brand-700"
              >
                Call (423) 470-1429
              </a>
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
