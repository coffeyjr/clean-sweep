import { Link, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const [activeHash, setActiveHash] = useState<string>('#top');
  const closeTimeoutRef = useRef<number | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const location = useLocation();
  const currentHash = location.hash;
  const isOnHome = location.pathname === '/';

  const sectionIds = useMemo(() => ['top', 'services', 'gallery', 'testimonials', 'faq'], []);

  const isActiveHash = (hash?: string) => {
    if (!hash) {
      return false;
    }
    if (!isOnHome) {
      return currentHash === hash;
    }
    if (hash === '#top') {
      return activeHash === '#top';
    }
    return activeHash === hash;
  };

  const getLinkClass = (hash?: string) => {
    const isActive = isActiveHash(hash);
    return `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-500/20 text-brand-700'
        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
    }`;
  };

  const sectionLinks = [
    { label: 'Home', href: '/#top', hash: '#top', isHome: true },
    { label: 'Services', href: '/#services', hash: '#services' },
    { label: 'Gallery', href: '/#gallery', hash: '#gallery' },
    { label: 'Reviews', href: '/#testimonials', hash: '#testimonials' },
    { label: 'FAQ', href: '/#faq', hash: '#faq' }
  ];

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isOnHome) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveHash('#top');
    }
  };

  useEffect(() => {
    if (!isOnHome) {
      return;
    }
    if (currentHash) {
      setActiveHash(currentHash);
    } else {
      setActiveHash('#top');
    }
  }, [currentHash, isOnHome]);

  useEffect(() => {
    if (!isOnHome) {
      return;
    }
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) {
      return;
    }

    const ratios = new Map<string, number>();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = '';
        let bestRatio = 0;

        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestId) {
          const nextHash = `#${bestId}`;
          setActiveHash(nextHash);
        }
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1]
      }
    );

    elements.forEach((element) => observerRef.current?.observe(element));

    return () => observerRef.current?.disconnect();
  }, [isOnHome, sectionIds]);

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
        <Link to="/#top" className="flex items-center gap-3" onClick={handleHomeClick}>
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
              onClick={link.isHome ? handleHomeClick : undefined}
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
                  {...(link.isHome ? { onClick: (event) => { handleHomeClick(event); setMobileOpen(false); } } : {})}
                >
                  {link.label}
                </Link>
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
