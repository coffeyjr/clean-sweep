import { Link, NavLink } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-500/20 text-brand-700'
        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
    }`;

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/services' },
    { label: 'Gallery', to: '/gallery' },
    { label: 'FAQ', to: '/faq' },
    { label: 'Service Area', to: '/service-area' }
  ];

  useEffect(() => {
    if (mobileOpen) {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
      setMobileVisible(true);
    } else if (mobileVisible) {
      closeTimeoutRef.current = window.setTimeout(() => {
        setMobileVisible(false);
      }, 220);
    }
    return () => {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    };
  }, [mobileOpen, mobileVisible]);

  const openMenu = () => setMobileOpen(true);
  const closeMenu = () => setMobileOpen(false);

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
          {navLinks.map((link) => (
            <NavLink key={link.label} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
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
            onClick={openMenu}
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

      {mobileVisible && (
        <div
          className={`fixed inset-0 z-40 transition duration-200 ease-out md:hidden ${
            mobileOpen ? 'bg-slate-900/40 backdrop-blur-sm' : 'bg-slate-900/0'
          }`}
          onClick={closeMenu}
        >
          <div
            className={`absolute inset-x-4 top-4 rounded-3xl bg-white p-6 shadow-2xl transition duration-200 ease-out ${
              mobileOpen ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-2 scale-[0.98] opacity-0'
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-xl text-ink">Menu</span>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 p-2 text-slate-600 transition hover:border-brand-200 hover:text-brand-700"
                onClick={closeMenu}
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
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? 'border-brand-200 bg-brand-500/15 text-brand-700'
                        : 'border-slate-100 text-ink hover:border-brand-200 hover:text-brand-700'
                    }`
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <a
                  href="tel:+14234701429"
                  className="inline-flex items-center justify-center rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-100"
                >
                  Call now
                </a>
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center rounded-2xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
                  onClick={() => setMobileOpen(false)}
                >
                  Book now
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
