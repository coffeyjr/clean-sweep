import { Link, NavLink } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `site-header__nav-link ${isActive ? 'site-header__nav-link--active' : ''}`;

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
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
      setMobileVisible(true);
      setMobileServicesOpen(false);
    } else if (mobileVisible) {
      closeTimeoutRef.current = window.setTimeout(() => setMobileVisible(false), 220);
    }

    return () => {
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    };
  }, [mobileOpen, mobileVisible]);

  useEffect(() => {
    if (!mobileOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [mobileOpen]);

  const closeMenu = () => {
    setMobileOpen(false);
    setMobileServicesOpen(false);
  };

  return (
    <header className="site-header">
      <div className="site-header__main">
        <div className="site-header__inner">
          <Link to="/" className="site-header__brand">
            <img
              src="/rise-and-shine-logo-512.png"
              alt="Rise & Shine Housekeeping logo"
              className="site-header__brand-mark"
            />
            <span className="site-header__brand-text">
              <strong>Rise & Shine Housekeeping</strong>
              <span>Residential cleaning with care and consistency</span>
            </span>
          </Link>

          <nav className="site-header__nav" aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <div className="site-header__nav-dropdown">
              <NavLink
                to="/services"
                className={({ isActive }) => `${navLinkClass({ isActive })} site-header__nav-link--dropdown`}
              >
                Services
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M6 9L12 15L18 9"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </NavLink>
              <div className="site-header__dropdown-menu">
                <NavLink to="/services" end className="site-header__dropdown-item">
                  All Services
                </NavLink>
                {serviceLinks.map((service) => (
                  <NavLink key={service.label} to={service.to} className="site-header__dropdown-item">
                    {service.label}
                  </NavLink>
                ))}
              </div>
            </div>
            {navLinks.map((link) => (
              <NavLink key={link.label} to={link.to} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-header__actions">
            <a href="tel:+14234701429" className="site-header__call">
              <span className="site-header__call-icon" aria-hidden="true">
                <img src="/Website Icons/icons8-call-96.png" alt="" />
              </span>
              (423) 470-1429
            </a>
            <Link to="/book" className="site-header__cta button">
              Request a Cleaning
            </Link>
            <button
              type="button"
              className="site-header__menu-button md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileVisible &&
        createPortal(
          <div
            className={`site-header__mobile-overlay ${mobileOpen ? 'site-header__mobile-overlay--open' : ''}`}
            onClick={closeMenu}
          >
            <div
              className={`site-header__mobile-panel ${mobileOpen ? 'site-header__mobile-panel--open' : ''}`}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="site-header__mobile-head">
                <span className="site-header__mobile-title">Menu</span>
                <button type="button" className="site-header__mobile-close" onClick={closeMenu} aria-label="Close menu">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="site-header__mobile-links">
                <NavLink to="/" end className="site-header__mobile-link" onClick={closeMenu}>
                  Home
                </NavLink>
                <div className="site-header__mobile-group">
                  <button
                    type="button"
                    className="site-header__mobile-link site-header__mobile-link--button"
                    onClick={() => setMobileServicesOpen((prev) => !prev)}
                    aria-expanded={mobileServicesOpen}
                  >
                    <span>Services</span>
                    <span>{mobileServicesOpen ? '−' : '+'}</span>
                  </button>
                  {mobileServicesOpen ? (
                    <div className="site-header__mobile-submenu">
                      <NavLink to="/services" end className="site-header__mobile-subitem" onClick={closeMenu}>
                        All Services
                      </NavLink>
                      {serviceLinks.map((service) => (
                        <NavLink key={service.label} to={service.to} className="site-header__mobile-subitem" onClick={closeMenu}>
                          {service.label}
                        </NavLink>
                      ))}
                    </div>
                  ) : null}
                </div>
                {navLinks.map((link) => (
                  <NavLink key={link.label} to={link.to} className="site-header__mobile-link" onClick={closeMenu}>
                    {link.label}
                  </NavLink>
                ))}
              </div>

              <div className="site-header__mobile-actions">
                <a href="tel:+14234701429" className="button-outline">
                  Call now
                </a>
                <Link to="/book" className="button" onClick={closeMenu}>
                  Request a Cleaning
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};
