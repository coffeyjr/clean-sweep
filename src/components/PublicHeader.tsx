import { Link, NavLink } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-500/20 text-brand-700'
        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
    }`;

  const navLinks = [
    { label: 'Gallery', to: '/gallery' },
    { label: 'FAQ', to: '/faq' },
    { label: 'Service Area', to: '/service-area' }
  ];

  const serviceLinks = [
    { label: 'Standard Clean', to: '/services/standard-clean' },
    { label: 'Deep Clean', to: '/services/deep-clean' },
    { label: 'Move In/Out', to: '/services/move-in-out' },
    { label: 'Office Refresh', to: '/services/office-refresh' }
  ];

  useEffect(() => {
    if (mobileOpen) {
      if (closeTimeoutRef.current) {
        window.clearTimeout(closeTimeoutRef.current);
      }
      setMobileVisible(true);
      setMobileServicesOpen(false);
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

  useEffect(() => {
    if (!mobileOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousHtmlOverscrollBehavior = html.style.overscrollBehavior;
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overscrollBehavior = 'none';

    const preventScroll = (event: Event) => {
      event.preventDefault();
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });

    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      html.style.overscrollBehavior = previousHtmlOverscrollBehavior;
      body.style.overscrollBehavior = previousBodyOverscrollBehavior;
    };
  }, [mobileOpen]);

  const openMenu = () => setMobileOpen(true);
  const closeMenu = () => {
    setMobileOpen(false);
    setMobileServicesOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_1fr_auto] items-center px-4 py-4 sm:px-6 sm:py-5">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img
            src="/rise-and-shine-logo-512.png"
            alt="Rise & Shine Housekeeping logo"
            className="h-10 w-10 rounded-full object-contain"
          />
          <span className="max-w-[160px] truncate font-display text-lg leading-none text-ink sm:max-w-none sm:text-[1.4rem]">
            Rise & Shine Housekeeping
          </span>
        </Link>
        <nav className="hidden items-center justify-center gap-1 text-sm font-semibold tracking-[0.02em] md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <div className="group relative flex items-center">
            <NavLink
              to="/services"
              className={({ isActive }) => `${navLinkClass({ isActive })} inline-flex items-center gap-1`}
            >
              Services
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="transition group-hover:rotate-180"
              >
                <path
                  d="M6 9L12 15L18 9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </NavLink>
            <div className="invisible absolute left-1/2 top-full mt-3 w-56 -translate-x-1/2 translate-y-2 rounded-2xl border border-slate-100 bg-white p-3 text-sm text-slate-700 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {serviceLinks.map((service) => (
                <NavLink
                  key={service.label}
                  to={service.to}
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
                >
                  {service.label}
                </NavLink>
              ))}
            </div>
            <span className="absolute -left-3 -right-3 top-full h-3" />
          </div>
          {navLinks.map((link) => (
            <NavLink key={link.label} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <Link
            to="/book"
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-brand-700 px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-brand-600 sm:px-4 sm:text-xs md:px-5 md:text-sm"
          >
            Request now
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

      {mobileVisible &&
        createPortal(
          <div
            className={`fixed inset-0 z-[80] transition duration-200 ease-out md:hidden ${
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
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? 'border-brand-200 bg-brand-500/15 text-brand-700'
                        : 'border-slate-100 text-ink hover:border-brand-200 hover:text-brand-700'
                    }`
                  }
                  onClick={closeMenu}
                >
                  Home
                </NavLink>
                <div className="rounded-2xl border border-slate-100">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-4 py-3 text-left"
                    onClick={() => setMobileServicesOpen((prev) => !prev)}
                    aria-expanded={mobileServicesOpen}
                    aria-controls="mobile-services-accordion"
                  >
                    <span className="text-sm font-semibold text-ink">Services</span>
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        mobileServicesOpen
                          ? 'border-brand-300 bg-brand-50 text-brand-700'
                          : 'border-slate-200 text-slate-600 hover:border-brand-200 hover:text-brand-700'
                      }`}
                    >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="origin-center transition-all duration-300 ease-out"
                      style={{
                        transform: mobileServicesOpen ? 'rotate(180deg) scale(1.12)' : 'rotate(0deg) scale(1)'
                      }}
                    >
                        <path
                          d="M6 9L12 15L18 9"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                  {mobileServicesOpen && (
                    <div id="mobile-services-accordion" className="grid gap-2 border-t border-slate-100 px-4 py-3">
                      <NavLink
                        to="/services"
                        end
                        className={({ isActive }) =>
                          `rounded-xl px-3 py-2 text-sm font-semibold transition ${
                            isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                          }`
                        }
                        onClick={closeMenu}
                      >
                        All Services
                      </NavLink>
                      {serviceLinks.map((service) => (
                        <NavLink
                          key={service.label}
                          to={service.to}
                          className={({ isActive }) =>
                            `rounded-xl px-3 py-2 text-sm font-semibold transition ${
                              isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                            }`
                          }
                          onClick={closeMenu}
                        >
                          {service.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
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
                    onClick={closeMenu}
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
                    onClick={closeMenu}
                  >
                    Request now
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};
