import { Link } from 'react-router-dom';

export const PublicFooter = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__panel">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <div>
              <p className="site-footer__brand-title">Dust bunnies don&apos;t have a prayer</p>
              <Link to="/book" className="site-footer__brand-cta">
                Request a cleaning
              </Link>
            </div>
          </div>

          <div className="site-footer__grid">
            <nav aria-label="Services pages">
              <h2 className="site-footer__label">Services</h2>
              <Link to="/services/standard-clean" className="site-footer__link">Standard Clean</Link>
              <Link to="/services/deep-clean" className="site-footer__link">Deep Clean</Link>
              <Link to="/services/move-in-out" className="site-footer__link">Move In/Out</Link>
              <Link to="/services/office-refresh" className="site-footer__link">Office Refresh</Link>
            </nav>

            <nav aria-label="Site pages">
              <h2 className="site-footer__label">Explore</h2>
              <Link to="/" className="site-footer__link">Home</Link>
              <Link to="/services" className="site-footer__link">Services</Link>
              <Link to="/gallery" className="site-footer__link">Gallery</Link>
              <Link to="/faq" className="site-footer__link">FAQ</Link>
              <Link to="/service-area" className="site-footer__link">Service Area</Link>
            </nav>

            <div>
              <h2 className="site-footer__label">Contact</h2>
              <a href="tel:+14234701429" className="site-footer__link">(423) 470-1429</a>
              <a href="mailto:hello@riseandshinetn.com" className="site-footer__link site-footer__link--email">hello@riseandshinetn.com</a>
              <p className="site-footer__meta">Greeneville, TN</p>
              <p className="site-footer__meta">Monday–Friday, 8:00 AM–5:00 PM</p>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom home-shell">
          <p>© {new Date().getFullYear()} Rise &amp; Shine Housekeeping. All rights reserved.</p>
          <div className="site-footer__socials">
            <a
              href="https://www.facebook.com/profile.php?id=61586205366259"
              className="site-footer__social-link"
              target="_blank"
              rel="noreferrer"
              aria-label="Rise & Shine Housekeeping on Facebook"
            >
              <img src="/Website Icons/icons8-facebook-96.png" alt="" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
