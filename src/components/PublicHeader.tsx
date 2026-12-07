import { Link, NavLink } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `py-2 text-[15px] font-medium transition ${
      isActive ? 'text-navy' : 'text-muted hover:text-navy'
    }`;

  const navLinks = [
    { label: 'Our work', to: '/gallery' },
    { label: 'Service area', to: '/service-area' },
    { label: 'FAQ', to: '/faq' }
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
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-3 sm:px-7 md:py-4">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img
            src="/rise-and-shine-logo-512.png"
            alt="Rise & Shine Housekeeping logo"
            className="h-11 w-11 object-contain md:h-12 md:w-12"
          />
          <span className="flex flex-col leading-none">
            <span className="whitespace-nowrap font-display text-lg text-navy sm:text-[22px]">Rise &amp; Shine</span>
            <span className="mt-1 hidden whitespace-nowrap text-xs font-medium text-muted sm:block">Housekeeping · Greeneville, TN</span>
          </span>
        </Link>
        <nav className="hidden items-center justify-center gap-7 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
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
            <div className="invisible absolute left-1/2 top-full mt-3 w-56 -translate-x-1/2 translate-y-2 rounded-xl border border-line bg-paper p-2 text-sm opacity-0 shadow-lg transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {serviceLinks.map((service) => (
                <NavLink
                  key={service.label}
                  to={service.to}
                  className="block rounded-lg px-3 py-2 text-[15px] font-medium text-muted transition hover:bg-cream hover:text-navy"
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
        <div className="flex items-center justify-end gap-2 sm:gap-5">
          <a href="tel:+14234701429" className="hidden font-semibold text-navy transition hover:text-sage-dark xl:inline">
            (423) 470-1429
          </a>
          <Link
            to="/book"
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-navy px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-dark md:px-5 md:py-3 md:text-[15px]"
          >
            Book<span className="hidden min-[400px]:inline">&nbsp;a cleaning</span>
          </Link>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-paper p-2 text-navy transition hover:border-navy lg:hidden"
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
            className={`fixed inset-0 z-[80] transition duration-200 ease-out lg:hidden ${
              mobileOpen ? 'bg-slate-900/40 backdrop-blur-sm' : 'bg-slate-900/0'
            }`}
            onClick={closeMenu}
          >
            <div
              className={`absolute inset-x-4 top-4 rounded-xl bg-paper p-6 shadow-2xl transition duration-200 ease-out ${
                mobileOpen ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-2 scale-[0.98] opacity-0'
              }`}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xl text-navy">Menu</span>
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-lg border border-line p-2 text-navy transition hover:border-navy"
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
                    `rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? 'border-navy/30 bg-cream text-navy'
                        : 'border-line text-ink hover:border-navy/40 hover:text-navy'
                    }`
                  }
                  onClick={closeMenu}
                >
                  Home
                </NavLink>
                <div className="rounded-lg border border-line">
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
                          ? 'border-navy/40 bg-cream text-navy'
                          : 'border-line text-muted hover:border-navy/40 hover:text-navy'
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
                    <div id="mobile-services-accordion" className="grid gap-2 border-t border-line px-4 py-3">
                      <NavLink
                        to="/services"
                        end
                        className={({ isActive }) =>
                          `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            isActive ? 'bg-cream text-navy' : 'text-muted hover:bg-cream hover:text-navy'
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
                            `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                              isActive ? 'bg-cream text-navy' : 'text-muted hover:bg-cream hover:text-navy'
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
                      `rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                        isActive
                          ? 'border-navy/30 bg-cream text-navy'
                          : 'border-line text-ink hover:border-navy/40 hover:text-navy'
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
                    className="inline-flex items-center justify-center rounded-lg border-[1.5px] border-navy px-4 py-3 text-sm font-semibold text-navy transition hover:bg-navy hover:text-white"
                  >
                    Call (423) 470-1429
                  </a>
                  <Link
                    to="/book"
                    className="inline-flex items-center justify-center rounded-lg bg-navy px-4 py-3 text-sm font-semibold text-white transition hover:bg-navy-dark"
                    onClick={closeMenu}
                  >
                    Book a cleaning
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
