export const PublicFooter = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__panel">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <div>
              <p className="site-footer__brand-title">Dust Bunnies Don&apos;t Have A Prayer</p>
              <a href="/book" className="site-footer__brand-cta">
                Request a Cleaning
              </a>
            </div>
          </div>

          <div className="site-footer__grid">
            <div className="site-footer__column">
              <p className="site-footer__label">Services</p>
              <a href="/services/standard-clean" className="site-footer__link">Standard Clean</a>
              <a href="/services/deep-clean" className="site-footer__link">Deep Clean</a>
              <a href="/services/move-in-out" className="site-footer__link">Move In/Out</a>
              <a href="/services/office-refresh" className="site-footer__link">Office Refresh</a>
            </div>

            <div className="site-footer__column">
              <p className="site-footer__label">Explore</p>
              <a href="/" className="site-footer__link">Home</a>
              <a href="/services" className="site-footer__link">Services</a>
              <a href="/gallery" className="site-footer__link">Gallery</a>
              <a href="/faq" className="site-footer__link">FAQ</a>
              <a href="/service-area" className="site-footer__link">Service Area</a>
            </div>

            <div className="site-footer__column">
              <p className="site-footer__label">Contact</p>
              <a href="tel:+14234701429" className="site-footer__link">(423) 470-1429</a>
              <a href="mailto:hello@riseandshinetn.com" className="site-footer__link site-footer__link--email">hello@riseandshinetn.com</a>
              <p className="site-footer__meta">Monday-Friday, 8:00 AM-5:00 PM</p>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom home-shell">
          <p>© {new Date().getFullYear()} Rise & Shine Housekeeping. All rights reserved.</p>
          <div className="site-footer__socials">
            <a
              href="https://www.facebook.com/profile.php?id=61586205366259"
              className="site-footer__social-link"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <img src="/Website Icons/icons8-facebook-96.png" alt="" />
            </a>
            <a
              href="https://clean-sweep-alpha.vercel.app/faq#"
              className="site-footer__social-link"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <img src="/Website Icons/icons8-instagram-96.png" alt="" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
